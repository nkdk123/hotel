from rest_framework import serializers

from rooms.models import Room
from users.models import User

from .models import Booking


class GuestSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "email", "first_name", "last_name", "phone")
        read_only_fields = ("id",)

    def create(self, validated_data):
        # walk-in სტუმარი: პაროლის გარეშე (შესვლა არ შეუძლია, სანამ პაროლს არ დაუყენებენ)
        return User.objects.create_user(
            role=User.Role.GUEST, password=None, **validated_data
        )


class RoomBriefSerializer(serializers.ModelSerializer):
    class Meta:
        model = Room
        fields = ("id", "number", "room_type")


class BookingSerializer(serializers.ModelSerializer):
    """მხოლოდ პასუხისთვის (წასაკითხად)."""

    guest = GuestSerializer(read_only=True)
    room = RoomBriefSerializer(read_only=True)

    class Meta:
        model = Booking
        fields = (
            "id",
            "guest",
            "room",
            "check_in_date",
            "check_out_date",
            "guests_count",
            "status",
            "total_price",
            "checked_in_at",
            "checked_out_at",
            "notes",
            "created_at",
        )


class BookingCreateSerializer(serializers.Serializer):
    room = serializers.PrimaryKeyRelatedField(
        queryset=Room.objects.filter(is_active=True)
    )
    check_in_date = serializers.DateField()
    check_out_date = serializers.DateField()
    guests_count = serializers.IntegerField(min_value=1, default=1)
    notes = serializers.CharField(required=False, allow_blank=True, default="")
    # მხოლოდ რეცეფციისთვის: ვის სახელზეა ჯავშანი
    guest = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role=User.Role.GUEST), required=False
    )


class AvailabilityQuerySerializer(serializers.Serializer):
    check_in = serializers.DateField()
    check_out = serializers.DateField()
    guests = serializers.IntegerField(min_value=1, default=1)

    def validate(self, attrs):
        if attrs["check_out"] <= attrs["check_in"]:
            raise serializers.ValidationError("check_out must be after check_in.")
        return attrs
