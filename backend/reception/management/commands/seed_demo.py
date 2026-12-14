from datetime import timedelta

from django.core.management import call_command
from django.core.management.base import BaseCommand
from django.conf import settings
from django.utils import timezone

from reception.models import Booking
from reception.services import create_booking
from rooms.models import Room
from users.models import User

DEMO_PASSWORD = "demo12345"

DEMO_STAFF = [
    ("admin@demo.com", "Demo", "Admin", User.Role.ADMIN),
    ("reception@demo.com", "Demo", "Receptionist", User.Role.RECEPTIONIST),
    ("housekeeping@demo.com", "Demo", "Housekeeper", User.Role.HOUSEKEEPING),
]

DEMO_GUESTS = [
    ("nino@demo.com", "Nino", "Beridze"),
    ("giorgi@demo.com", "Giorgi", "Kapanadze"),
    ("anna@demo.com", "Anna", "Smith"),
]


class Command(BaseCommand):
    help = "Loads demo rooms, demo accounts and a few sample bookings (safe to run repeatedly)."

    def handle(self, *args, **options):
        if not Room.objects.exists():
            call_command("import_rooms", str(settings.BASE_DIR / "data" / "rooms.csv"))

        for email, first, last, role in DEMO_STAFF:
            user, created = User.objects.get_or_create(
                email=email,
                defaults={"first_name": first, "last_name": last, "role": role},
            )
            if created:
                user.is_staff = role == User.Role.ADMIN
                user.is_superuser = role == User.Role.ADMIN
                user.set_password(DEMO_PASSWORD)
                user.save()

        guests = []
        for email, first, last in DEMO_GUESTS:
            guest, created = User.objects.get_or_create(
                email=email,
                defaults={"first_name": first, "last_name": last, "role": User.Role.GUEST},
            )
            if created:
                guest.set_password(DEMO_PASSWORD)
                guest.save()
            guests.append(guest)

        if not Booking.objects.exists():
            admin = User.objects.get(email="reception@demo.com")
            rooms = list(Room.objects.filter(is_active=True)[:6])
            today = timezone.localdate()
            plan = [(0, 1, 3), (1, 2, 4), (2, 5, 8), (0, 10, 12)]
            for i, (g, start, end) in enumerate(plan):
                create_booking(
                    guest=guests[g % len(guests)],
                    room=rooms[i % len(rooms)],
                    check_in_date=today + timedelta(days=start),
                    check_out_date=today + timedelta(days=end),
                    guests_count=1,
                    created_by=admin,
                )

        self.stdout.write(self.style.SUCCESS(f"Demo data ready. Password: {DEMO_PASSWORD}"))
