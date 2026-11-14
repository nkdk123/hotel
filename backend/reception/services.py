from django.conf import settings
from django.db import transaction
from django.db.models import Q
from django.utils import timezone

from rooms.models import Room
from users.models import User

from .models import Booking


class BookingError(Exception):
    """არასწორი მოთხოვნა (HTTP 400)."""


class BookingConflict(BookingError):
    """მოთხოვნა სწორია, მაგრამ მიმდინარე მდგომარეობას ეწინააღმდეგება (HTTP 409)."""


def _overlapping(start, end):
    """ერთადერთი ადგილი, სადაც განსაზღვრულია, რა ითვლება გადაფარვად."""
    return Booking.objects.filter(
        status__in=Booking.ACTIVE_STATUSES,
        check_in_date__lt=end,
        check_out_date__gt=start,
    )


def overlapping_bookings(room_id, start, end):
    """ერთი კონკრეტული ოთახის დამაბრკოლებელი ჯავშნები (ჯავშნის შექმნისას)."""
    return _overlapping(start, end).filter(room_id=room_id)


def available_rooms(start, end, guests=1):
    """თავისუფალი ოთახები ყველა ოთახს შორის (ძებნისას)."""
    busy = _overlapping(start, end).values("room_id")
    return Room.objects.filter(is_active=True, capacity__gte=guests).exclude(
        id__in=busy
    )


@transaction.atomic
def create_booking(
    *, guest, room, check_in_date, check_out_date, guests_count, created_by, notes=""
):
    if guest.role != User.Role.GUEST:
        raise BookingError("Bookings can only be made for guest accounts.")
    if check_out_date <= check_in_date:
        raise BookingError("Check-out must be after check-in.")
    if check_in_date < timezone.localdate():
        raise BookingError("Check-in date cannot be in the past.")

    # ოთახის სტრიქონს ვკეტავთ: ორი ერთდროული მოთხოვნა ერთსა და იმავე ოთახს ვერ დაჯავშნის
    # (SQLite-ზე ეს ავტომატურად იგნორირდება, PostgreSQL-ზე მუშაობს)
    room = Room.objects.select_for_update().get(pk=room.pk)

    if not room.is_active:
        raise BookingError("This room is not available for booking.")
    if guests_count > room.capacity:
        raise BookingError(f"This room fits at most {room.capacity} guest(s).")
    if overlapping_bookings(room.pk, check_in_date, check_out_date).exists():
        raise BookingConflict("The room is already booked for these dates.")

    nights = (check_out_date - check_in_date).days
    return Booking.objects.create(
        guest=guest,
        room=room,
        check_in_date=check_in_date,
        check_out_date=check_out_date,
        guests_count=guests_count,
        total_price=room.price_per_night * nights,
        created_by=created_by,
        notes=notes,
    )


def _lock(booking):
    return (
        Booking.objects.select_for_update()
        .select_related("guest", "room")
        .get(pk=booking.pk)
    )


@transaction.atomic
def check_in(booking):
    booking = _lock(booking)
    if booking.status != Booking.Status.CONFIRMED:
        raise BookingConflict(
            f"Cannot check in a booking with status '{booking.status}'."
        )

    today = timezone.localdate()
    if today < booking.check_in_date:
        raise BookingConflict("It is too early to check in.")
    if today >= booking.check_out_date:
        raise BookingConflict("The booking period has already ended.")

    still_occupied = (
        Booking.objects.filter(
            room_id=booking.room_id, status=Booking.Status.CHECKED_IN
        )
        .exclude(pk=booking.pk)
        .exists()
    )
    if still_occupied:
        raise BookingConflict("The room is still occupied by another guest.")

    booking.status = Booking.Status.CHECKED_IN
    booking.checked_in_at = timezone.now()
    booking.save(update_fields=["status", "checked_in_at"])
    return booking


@transaction.atomic
def check_out(booking):
    booking = _lock(booking)
    if booking.status != Booking.Status.CHECKED_IN:
        raise BookingConflict(
            f"Cannot check out a booking with status '{booking.status}'."
        )

    booking.status = Booking.Status.CHECKED_OUT
    booking.checked_out_at = timezone.now()
    booking.save(update_fields=["status", "checked_out_at"])
    return booking


@transaction.atomic
def cancel(booking):
    booking = _lock(booking)
    if booking.status != Booking.Status.CONFIRMED:
        raise BookingConflict(
            f"Cannot cancel a booking with status '{booking.status}'."
        )

    booking.status = Booking.Status.CANCELLED
    booking.save(update_fields=["status"])
    return booking


def auto_checkout(now=None):
    """ვადაგასულ, check-in-ის მქონე ჯავშნებს აქცევს check-out-ად. აბრუნებს რაოდენობას."""
    now = timezone.localtime(now or timezone.now())
    today = now.date()

    due = Q(check_out_date__lt=today)
    if now.time() >= settings.CHECKOUT_TIME:
        due |= Q(check_out_date=today)

    return (
        Booking.objects.filter(status=Booking.Status.CHECKED_IN)
        .filter(due)
        .update(status=Booking.Status.CHECKED_OUT, checked_out_at=now)
    )
