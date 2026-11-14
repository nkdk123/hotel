from core.permissions import IsAdminOrReadOnly

from rest_framework import viewsets

from users.models import User

from .models import Room
from .serializers import RoomSerializer


class RoomViewSet(viewsets.ModelViewSet):
    serializer_class = RoomSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        qs = Room.objects.all()

        if self.request.user.role == User.Role.GUEST:
            qs = qs.filter(is_active=True)
        return qs
