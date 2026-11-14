from django.urls import path
from rest_framework.routers import SimpleRouter

from .views import AvailableRoomsView, BookingViewSet, GuestViewSet

router = SimpleRouter()
router.register("bookings", BookingViewSet, basename="booking")
router.register("guests", GuestViewSet, basename="guest")

urlpatterns = router.urls + [
    path("availability/", AvailableRoomsView.as_view()),
]
