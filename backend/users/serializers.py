from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from .models import User


class UserSerializer(serializers.ModelSerializer):
    """მხოლოდ წასაკითხად: რას აბრუნებს API."""

    class Meta:
        model = User
        fields = (
            "id",
            "email",
            "first_name",
            "last_name",
            "phone",
            "role",
            "is_active",
            "date_joined",
        )
        read_only_fields = fields


class _PasswordValidationMixin:
    def validate(self, attrs):
        candidate = User(**{k: v for k, v in attrs.items() if k != "password"})
        try:
            validate_password(attrs["password"], user=candidate)
        except DjangoValidationError as e:
            raise serializers.ValidationError({"password": list(e.messages)})
        return attrs


class AdminSetupSerializer(_PasswordValidationMixin, serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, style={"input_type": "password"})

    class Meta:
        model = User
        fields = ("email", "password", "first_name", "last_name", "phone")

    def create(self, validated_data):
        return User.objects.create_superuser(**validated_data)


class StaffCreateSerializer(_PasswordValidationMixin, serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, style={"input_type": "password"})

    class Meta:
        model = User
        fields = ("email", "password", "first_name", "last_name", "phone", "role")

    def validate_role(self, value):
        if value == User.Role.GUEST:
            raise serializers.ValidationError("Use the guest registration for guests.")
        return value

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class StaffUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("first_name", "last_name", "phone", "role", "is_active")

    def validate_role(self, value):
        if value == User.Role.GUEST:
            raise serializers.ValidationError("Staff cannot be changed to guest.")
        return value


class GuestRegisterSerializer(_PasswordValidationMixin, serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, style={"input_type": "password"})

    class Meta:
        model = User
        fields = ("email", "password", "first_name", "last_name", "phone")
        extra_kwargs = {
            "first_name": {"required": True, "allow_blank": False},
            "last_name": {"required": True, "allow_blank": False},
        }

    def create(self, validated_data):
        return User.objects.create_user(role=User.Role.GUEST, **validated_data)
