import csv
from decimal import Decimal, InvalidOperation

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from rooms.models import Room


class Command(BaseCommand):
    help = "Imports rooms from a CSV file (new rooms are created, existing ones are updated by number)."

    def add_arguments(self, parser):
        parser.add_argument("path", help="Path to the CSV file")

    @transaction.atomic
    def handle(self, *args, **options):
        created = updated = 0
        errors = []

        with open(options["path"], newline="", encoding="utf-8-sig") as f:
            for line_no, row in enumerate(csv.DictReader(f), start=2):
                try:
                    number = row["number"].strip()
                    room_type = row["room_type"].strip()
                    if not number:
                        raise ValueError("number is empty")
                    if room_type not in Room.RoomType.values:
                        raise ValueError(f"unknown room_type '{room_type}'")

                    defaults = {
                        "block": row["block"].strip(),
                        "floor": int(row["floor"]),
                        "room_type": room_type,
                        "capacity": int(row["capacity"]),
                        "price_per_night": Decimal(row["price_per_night"]),
                        "description": (row.get("description") or "").strip(),
                    }
                    if defaults["capacity"] < 1:
                        raise ValueError("capacity must be at least 1")
                    if defaults["price_per_night"] < 0:
                        raise ValueError("price_per_night cannot be negative")
                except (KeyError, ValueError, InvalidOperation) as exc:
                    errors.append(f"line {line_no}: {exc!r}")
                    continue

                _, was_created = Room.objects.update_or_create(
                    number=number, defaults=defaults
                )
                if was_created:
                    created += 1
                else:
                    updated += 1

        if errors:
            # transaction.atomic: შეცდომის შემთხვევაში არაფერი ჩაიწერება
            raise CommandError("Nothing was imported:\n" + "\n".join(errors))

        self.stdout.write(
            self.style.SUCCESS(f"Created {created}, updated {updated} room(s).")
        )
