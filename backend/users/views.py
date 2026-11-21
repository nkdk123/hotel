import hmac
import os
from rest_framework.throttling import ScopedRateThrottle
from django.db import transaction
from rest_framework import status
from rest_framework.generics import ListCreateAPIView, RetrieveUpdateDestroyAPIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import User
from core.permissions import IsAdminRole
from .serializers import (
    AdminSetupSerializer,
    StaffCreateSerializer,
    UserSerializer,
    StaffUpdateSerializer,
    GuestRegisterSerializer,
)
from rest_framework_simplejwt.views import TokenObtainPairView

from .throttles import LoginAccountThrottle, LoginIPThrottle


def admin_exists():
    return User.objects.filter(role=User.Role.ADMIN).exists()


class SetupStatusView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        return Response({"needs_setup": not admin_exists()})


class SetupView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    @transaction.atomic
    def post(self, request):
        if admin_exists():
            return Response(
                {"detail": "Setup already completed."}, status=status.HTTP_403_FORBIDDEN
            )

        required_key = os.environ.get("HOTEL_SETUP_KEY")
        if required_key:
            given = request.headers.get("X-Setup-Key", "")
            if not hmac.compare_digest(given, required_key):
                return Response(
                    {"detail": "Invalid setup key."}, status=status.HTTP_403_FORBIDDEN
                )

        serializer = AdminSetupSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


class MeView(APIView):
    def get(self, request):
        return Response(UserSerializer(request.user).data)


class UserListCreateView(ListCreateAPIView):
    permission_classes = [IsAdminRole]
    queryset = User.objects.all().order_by("-date_joined")

    def get_serializer_class(self):
        return (
            StaffCreateSerializer if self.request.method == "POST" else UserSerializer
        )

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


class UserDetailView(RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminRole]
    queryset = User.objects.all()
    http_method_names = ["get", "patch", "delete", "head", "options"]

    def get_serializer_class(self):
        if self.request.method == "PATCH":
            return StaffUpdateSerializer
        return UserSerializer

    def update(self, request, *args, **kwargs):
        target = self.get_object()
        serializer = self.get_serializer(target, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)

        if target.pk == request.user.pk:
            data = serializer.validated_data
            changes_role = "role" in data and data["role"] != target.role
            deactivates = data.get("is_active") is False
            if changes_role or deactivates:
                return Response(
                    {
                        "detail": "You cannot change your own role or deactivate yourself."
                    },
                    status=status.HTTP_403_FORBIDDEN,
                )

        user = serializer.save()
        return Response(UserSerializer(user).data)

    def destroy(self, request, *args, **kwargs):
        target = self.get_object()
        if target.pk == request.user.pk:
            return Response(
                {"detail": "You cannot delete yourself."},
                status=status.HTTP_403_FORBIDDEN,
            )
        if target.is_active:
            return Response(
                {"detail": "Deactivate the user before deleting."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        target.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class GuestRegisterView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "register"

    def post(self, request):
        serializer = GuestRegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


class LoginView(TokenObtainPairView):
    throttle_classes = [LoginIPThrottle, LoginAccountThrottle]
