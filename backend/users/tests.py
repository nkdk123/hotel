# Create your tests here.
from rest_framework.test import APITestCase
from django.core.cache import cache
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


class GuestRegistrationTests(APITestCase):
    def setUp(self):
        cache.clear()  # ლიმიტის მთვლელი ტესტებს შორის არ უნდა გადადიოდეს
        self.payload = {
            "email": "guest@mail.com",
            "password": "Str0ng#Pass2026",
            "first_name": "Gio",
            "last_name": "Beridze",
            "phone": "555123456",
        }

    def test_register_creates_guest_account(self):
        response = self.client.post("/api/auth/register/", self.payload, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertNotIn("password", response.data)
        self.assertEqual(User.objects.get(email="guest@mail.com").role, User.Role.GUEST)

    def test_cannot_choose_own_role(self):
        response = self.client.post(
            "/api/auth/register/", {**self.payload, "role": "admin"}, format="json"
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(User.objects.get(email="guest@mail.com").role, User.Role.GUEST)

    def test_weak_password_is_rejected(self):
        response = self.client.post(
            "/api/auth/register/",
            {**self.payload, "password": "12345678"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("password", response.data)

    def test_duplicate_email_is_rejected(self):
        self.client.post("/api/auth/register/", self.payload, format="json")
        response = self.client.post("/api/auth/register/", self.payload, format="json")
        self.assertEqual(response.status_code, 400)

    def test_registered_guest_can_log_in_but_has_no_admin_access(self):
        self.client.post("/api/auth/register/", self.payload, format="json")
        login = self.client.post(
            "/api/auth/login/",
            {"email": "guest@mail.com", "password": "Str0ng#Pass2026"},
            format="json",
        )
        self.assertEqual(login.status_code, 200)
        response = self.client.get(
            "/api/users/", HTTP_AUTHORIZATION=f"Bearer {login.data['access']}"
        )
        self.assertEqual(response.status_code, 403)


class LoginThrottleTests(APITestCase):
    def setUp(self):
        cache.clear()
        User.objects.create_user(
            email="admin@hotel.ge", password=PASSWORD, role=User.Role.ADMIN
        )

    def login(self, email, password):
        return self.client.post(
            "/api/auth/login/", {"email": email, "password": password}, format="json"
        )

    def test_repeated_wrong_passwords_get_throttled(self):
        for _ in range(5):
            self.assertEqual(
                self.login("admin@hotel.ge", "wrong-pass").status_code, 401
            )
        self.assertEqual(self.login("admin@hotel.ge", "wrong-pass").status_code, 429)

    def test_throttle_applies_even_with_correct_password(self):
        for _ in range(5):
            self.login("admin@hotel.ge", "wrong-pass")
        self.assertEqual(self.login("admin@hotel.ge", PASSWORD).status_code, 429)

    def test_other_accounts_are_not_blocked(self):
        for _ in range(5):
            self.login("admin@hotel.ge", "wrong-pass")
        self.assertEqual(self.login("other@hotel.ge", "wrong-pass").status_code, 401)
