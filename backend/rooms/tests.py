from django.test import TestCase

# Create your tests here.
from rest_framework.test import APITestCase

from users.models import User

from .models import Room

PASSWORD = "Str0ng#Pass2026"
PAYLOAD = {
    "number": "101",
    "room_type": "double",
    "capacity": 2,
    "price_per_night": "120.00",
}


class RoomPermissionTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            email="admin@hotel.ge", password=PASSWORD, role=User.Role.ADMIN
        )
        self.reception = User.objects.create_user(
            email="anna@hotel.ge", password=PASSWORD, role=User.Role.RECEPTIONIST
        )
        self.guest = User.objects.create_user(
            email="guest@mail.com", password=PASSWORD, role=User.Role.GUEST
        )

    def test_admin_can_create_room(self):
        self.client.force_authenticate(self.admin)
        response = self.client.post("/api/rooms/", PAYLOAD, format="json")
        self.assertEqual(response.status_code, 201)

    def test_receptionist_can_list_but_not_create(self):
        self.client.force_authenticate(self.reception)
        self.assertEqual(self.client.get("/api/rooms/").status_code, 200)
        response = self.client.post("/api/rooms/", PAYLOAD, format="json")
        self.assertEqual(response.status_code, 403)

    def test_duplicate_room_number_is_rejected(self):
        self.client.force_authenticate(self.admin)
        self.client.post("/api/rooms/", PAYLOAD, format="json")
        response = self.client.post("/api/rooms/", PAYLOAD, format="json")
        self.assertEqual(response.status_code, 400)

    def test_guest_sees_only_active_rooms(self):
        Room.objects.create(
            number="1",
            room_type="single",
            capacity=1,
            price_per_night="50.00",
            is_active=True,
        )
        Room.objects.create(
            number="2",
            room_type="single",
            capacity=1,
            price_per_night="50.00",
            is_active=False,
        )
        self.client.force_authenticate(self.guest)
        response = self.client.get("/api/rooms/")
        self.assertEqual(len(response.data), 1)


class PublicRoomDetailTests(APITestCase):
    def test_active_room_is_visible_without_login(self):
        room = Room.objects.create(
            number="A-1", room_type="double", capacity=2, price_per_night="100.00"
        )
        response = self.client.get(f"/api/public/rooms/{room.pk}/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["number"], "A-1")
        self.assertNotIn("is_active", response.data)

    def test_inactive_room_is_hidden(self):
        room = Room.objects.create(
            number="A-2",
            room_type="double",
            capacity=2,
            price_per_night="100.00",
            is_active=False,
        )
        self.assertEqual(
            self.client.get(f"/api/public/rooms/{room.pk}/").status_code, 404
        )
