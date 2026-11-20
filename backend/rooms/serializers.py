from rest_framework import serializers

from .models import Room


class RoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Room
        fields = (
            "id",
            "number",
            "floor",
            "block",
            "room_type",
            "capacity",
            "price_per_night",
            "is_active",
            "description",
        )


class PublicRoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Room
        fields = (
            "id",
            "number",
            "floor",
            "block",
            "room_type",
            "capacity",
            "price_per_night",
            "description",
        )
