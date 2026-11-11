import hmac
import os

from django.db import transaction
from rest_framework import status
from rest_framework.generics import ListCreateAPIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import User
from .permissions import IsAdminRole
from .serializers import AdminSetupSerializer, StaffCreateSerializer, UserSerializer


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
