from django.db.models import Q
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from core.permissions import IsGuestOrReception, IsReceptionRole
from users.models import User

from . import services
from .models import Booking
from .serializers import (
    AvailabilityQuerySerializer,
    BookingCreateSerializer,
    BookingSerializer,
    GuestSerializer,
)
from django.utils import timezone

from rest_framework.permissions import AllowAny
from rest_framework.throttling import ScopedRateThrottle
from rooms.serializers import PublicRoomSerializer


def _error_response(exc):
    code = (
        status.HTTP_409_CONFLICT
        if isinstance(exc, services.BookingConflict)
        else status.HTTP_400_BAD_REQUEST
    )
    return Response({"detail": str(exc)}, status=code)


class BookingViewSet(
    mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet
):
    permission_classes = [IsGuestOrReception]
    serializer_class = BookingSerializer

    def get_queryset(self):
        qs = Booking.objects.select_related("guest", "room")
        user = self.request.user
        if user.role == User.Role.GUEST:
            qs = qs.filter(guest=user)  # სტუმარი მხოლოდ საკუთარს ხედავს

        params = self.request.query_params
        if params.get("status"):
            qs = qs.filter(status=params["status"])
        room = params.get("room")
        if room and room.isdigit():
            qs = qs.filter(room_id=int(room))
        today = timezone.localdate()
        if params.get("arriving") == "today":
            qs = qs.filter(check_in_date=today, status=Booking.Status.CONFIRMED)
        if params.get("departing") == "today":
            # ისინიც, ვისაც გასვლის დრო უკვე გაუვიდა და ჯერ გაფორმებული არ არის
            qs = qs.filter(check_out_date__lte=today, status=Booking.Status.CHECKED_IN)
        return qs

    def create(self, request, *args, **kwargs):
        serializer = BookingCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        if request.user.role == User.Role.GUEST:
            guest = request.user
        else:
            guest = data.get("guest")
            if guest is None:
                return Response(
                    {"guest": ["This field is required."]},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        try:
            booking = services.create_booking(
                guest=guest,
                room=data["room"],
                check_in_date=data["check_in_date"],
                check_out_date=data["check_out_date"],
                guests_count=data["guests_count"],
                created_by=request.user,
                notes=data.get("notes", ""),
            )
        except services.BookingError as exc:
            return _error_response(exc)

        return Response(BookingSerializer(booking).data, status=status.HTTP_201_CREATED)

    def _run(self, func):
        booking = self.get_object()
        try:
            booking = func(booking)
        except services.BookingError as exc:
            return _error_response(exc)
        return Response(BookingSerializer(booking).data)

    @action(
        detail=True,
        methods=["post"],
        url_path="check-in",
        permission_classes=[IsReceptionRole],
    )
    def check_in(self, request, pk=None):
        return self._run(services.check_in)

    @action(
        detail=True,
        methods=["post"],
        url_path="check-out",
        permission_classes=[IsReceptionRole],
    )
    def check_out(self, request, pk=None):
        return self._run(services.check_out)

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        return self._run(services.cancel)


class GuestViewSet(
    mixins.ListModelMixin, mixins.CreateModelMixin, viewsets.GenericViewSet
):
    permission_classes = [IsReceptionRole]
    serializer_class = GuestSerializer

    def get_queryset(self):
        qs = User.objects.filter(role=User.Role.GUEST).order_by("-date_joined")
        search = self.request.query_params.get("search")
        if search:
            qs = qs.filter(
                Q(email__icontains=search)
                | Q(first_name__icontains=search)
                | Q(last_name__icontains=search)
                | Q(phone__icontains=search)
            )
        return qs


class AvailableRoomsView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "availability"

    def get(self, request):
        query = AvailabilityQuerySerializer(data=request.query_params)
        query.is_valid(raise_exception=True)
        d = query.validated_data
        rooms = services.available_rooms(d["check_in"], d["check_out"], d["guests"])
        return Response(PublicRoomSerializer(rooms, many=True).data)
