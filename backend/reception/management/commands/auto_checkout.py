from django.core.management.base import BaseCommand

from reception.services import auto_checkout


class Command(BaseCommand):
    help = "Marks overdue checked-in bookings as checked out."

    def handle(self, *args, **options):
        count = auto_checkout()
        self.stdout.write(f"Checked out {count} booking(s).")
