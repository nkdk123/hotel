from core.permissions import IsAdminOrReadOnly

from rest_framework import viewsets

from users.models import User

from .models import Room
from rest_framework.generics import RetrieveAPIView
from rest_framework.permissions import AllowAny
from rest_framework.throttling import ScopedRateThrottle

from .serializers import PublicRoomSerializer, RoomSerializer


class RoomViewSet(viewsets.ModelViewSet):
    serializer_class = RoomSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        qs = Room.objects.all()

        if self.request.user.role == User.Role.GUEST:
            qs = qs.filter(is_active=True)
        return qs


class PublicRoomDetailView(RetrieveAPIView):
    """ერთი აქტიური ნომრის საჯარო დეტალები (შესვლის გარეშე)."""

    queryset = Room.objects.filter(is_active=True)
    serializer_class = PublicRoomSerializer
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "availability"
