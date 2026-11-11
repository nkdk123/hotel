# Create your tests here.
from rest_framework.test import APITestCase

from .models import User

PASSWORD = "Str0ng#Pass2026"


class UserPermissionTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            email="admin@hotel.ge", password=PASSWORD, role=User.Role.ADMIN
        )
        self.reception = User.objects.create_user(
            email="anna@hotel.ge", password=PASSWORD, role=User.Role.RECEPTIONIST
        )

    def test_anonymous_gets_401(self):
        self.assertEqual(self.client.get("/api/users/").status_code, 401)

    def test_admin_can_list_users(self):
        self.client.force_authenticate(self.admin)
        self.assertEqual(self.client.get("/api/users/").status_code, 200)

    def test_receptionist_cannot_list_users(self):
        self.client.force_authenticate(self.reception)
        self.assertEqual(self.client.get("/api/users/").status_code, 403)

    def test_setup_is_closed_when_admin_exists(self):
        response = self.client.post(
            "/api/auth/setup/",
            {"email": "x@hotel.ge", "password": PASSWORD},
            format="json",
        )
        self.assertEqual(response.status_code, 403)
