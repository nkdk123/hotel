from django.urls import path
from rest_framework.routers import SimpleRouter

from .views import PublicRoomDetailView, RoomViewSet

router = SimpleRouter()
router.register("rooms", RoomViewSet, basename="room")

urlpatterns = router.urls + [
    path("public/rooms/<int:pk>/", PublicRoomDetailView.as_view()),
]
