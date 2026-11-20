from datetime import datetime, time, timedelta

from django.utils import timezone
from rest_framework.test import APITestCase

from rooms.models import Room
from users.models import User

from . import services
from .models import Booking

PASSWORD = "Str0ng#Pass2026"


class BookingTests(APITestCase):
    def setUp(self):
        self.today = timezone.localdate()
        self.reception = User.objects.create_user(
            email="anna@hotel.ge", password=PASSWORD, role=User.Role.RECEPTIONIST
        )
        self.guest1 = User.objects.create_user(
            email="g1@mail.com", password=PASSWORD, role=User.Role.GUEST
        )
        self.guest2 = User.objects.create_user(
            email="g2@mail.com", password=PASSWORD, role=User.Role.GUEST
        )
        self.room = Room.objects.create(
            number="101", room_type="double", capacity=2, price_per_night="100.00"
        )

    def day(self, n):
        return self.today + timedelta(days=n)

    def book_as(self, user, start, end, **extra):
        self.client.force_authenticate(user)
        payload = {
            "room": self.room.pk,
            "check_in_date": start.isoformat(),
            "check_out_date": end.isoformat(),
            **extra,
        }
        return self.client.post("/api/bookings/", payload, format="json")

    def make_booking(self, guest, start, end, status=Booking.Status.CONFIRMED):
        return Booking.objects.create(
            guest=guest,
            room=self.room,
            check_in_date=start,
            check_out_date=end,
            status=status,
            total_price="100.00",
            created_by=self.reception,
        )

    def test_price_is_nights_times_rate(self):
        response = self.book_as(self.guest1, self.day(1), self.day(3))
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["total_price"], "200.00")

    def test_overlapping_booking_is_rejected(self):
        self.assertEqual(
            self.book_as(self.guest1, self.day(1), self.day(4)).status_code, 201
        )
        self.assertEqual(
            self.book_as(self.guest2, self.day(2), self.day(5)).status_code, 409
        )

    def test_back_to_back_is_allowed(self):
        self.assertEqual(
            self.book_as(self.guest1, self.day(1), self.day(4)).status_code, 201
        )
        self.assertEqual(
            self.book_as(self.guest2, self.day(4), self.day(6)).status_code, 201
        )

    def test_guest_sees_only_own_bookings(self):
        self.make_booking(self.guest1, self.day(1), self.day(2))
        self.make_booking(self.guest2, self.day(5), self.day(6))
        self.client.force_authenticate(self.guest1)
        response = self.client.get("/api/bookings/")
        self.assertEqual(len(response.data), 1)

    def test_guest_cannot_check_in(self):
        booking = self.make_booking(self.guest1, self.today, self.day(1))
        self.client.force_authenticate(self.guest1)
        response = self.client.post(f"/api/bookings/{booking.pk}/check-in/")
        self.assertEqual(response.status_code, 403)

    def test_check_in_and_check_out_flow(self):
        booking = self.make_booking(self.guest1, self.today, self.day(1))
        self.client.force_authenticate(self.reception)
        r1 = self.client.post(f"/api/bookings/{booking.pk}/check-in/")
        self.assertEqual(r1.status_code, 200)
        self.assertEqual(r1.data["status"], "checked_in")
        r2 = self.client.post(f"/api/bookings/{booking.pk}/check-out/")
        self.assertEqual(r2.status_code, 200)
        self.assertEqual(r2.data["status"], "checked_out")

    def test_too_early_check_in_is_rejected(self):
        booking = self.make_booking(self.guest1, self.day(2), self.day(3))
        self.client.force_authenticate(self.reception)
        response = self.client.post(f"/api/bookings/{booking.pk}/check-in/")
        self.assertEqual(response.status_code, 409)

    def test_reception_creates_walk_in_guest_and_books(self):
        self.client.force_authenticate(self.reception)
        created = self.client.post(
            "/api/guests/",
            {"email": "walkin@mail.com", "first_name": "Gio", "phone": "555"},
            format="json",
        )
        self.assertEqual(created.status_code, 201)
        response = self.book_as(
            self.reception, self.today, self.day(1), guest=created.data["id"]
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["guest"]["email"], "walkin@mail.com")

    def test_auto_checkout(self):
        old = self.make_booking(
            self.guest1, self.day(-3), self.day(-1), Booking.Status.CHECKED_IN
        )
        ends_today = self.make_booking(
            self.guest2, self.day(-1), self.day(0), Booking.Status.CHECKED_IN
        )

        def at(hour):
            return timezone.make_aware(datetime.combine(self.today, time(hour, 0)))

        self.assertEqual(services.auto_checkout(now=at(11)), 1)  # მხოლოდ გუშინდელი
        ends_today.refresh_from_db()
        self.assertEqual(ends_today.status, Booking.Status.CHECKED_IN)

        self.assertEqual(
            services.auto_checkout(now=at(13)), 1
        )  # 12:00-ის შემდეგ დღევანდელიც
        ends_today.refresh_from_db()
        self.assertEqual(ends_today.status, Booking.Status.CHECKED_OUT)

        def test_arriving_and_departing_today_filters(self):
            arriving = self.make_booking(self.guest1, self.today, self.day(2))
            self.make_booking(
                self.guest2, self.day(3), self.day(5)
            )  # მოგვიანებით, არ უნდა ჩანდეს
            leaving = self.make_booking(
                self.guest2, self.day(-2), self.today, Booking.Status.CHECKED_IN
            )
            self.client.force_authenticate(self.reception)

            response = self.client.get("/api/bookings/?arriving=today")
            self.assertEqual([b["id"] for b in response.data], [arriving.pk])

            response = self.client.get("/api/bookings/?departing=today")
            self.assertEqual([b["id"] for b in response.data], [leaving.pk])

    def test_availability_is_public_and_excludes_booked_rooms(self):
        Room.objects.create(
            number="102", room_type="single", capacity=1, price_per_night="60.00"
        )
        self.make_booking(
            self.guest1, self.day(1), self.day(3)
        )  # ოთახი 101 დაკავებულია

        query = f"check_in={self.day(2).isoformat()}&check_out={self.day(4).isoformat()}&guests=1"
        response = self.client.get(f"/api/availability/?{query}")  # შესვლის გარეშე

        self.assertEqual(response.status_code, 200)
        self.assertEqual([r["number"] for r in response.data], ["102"])

    def test_availability_rejects_reversed_dates(self):
        query = (
            f"check_in={self.day(3).isoformat()}&check_out={self.day(1).isoformat()}"
        )
        response = self.client.get(f"/api/availability/?{query}")
        self.assertEqual(response.status_code, 400)
