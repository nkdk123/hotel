from django.core.validators import MinValueValidator
from django.db import models
from django.db.models.functions import Length


class Room(models.Model):
    class RoomType(models.TextChoices):
        SINGLE = "single", "Single"
        DOUBLE = "double", "Double"
        TWIN = "twin", "Twin"
        FAMILY = "family", "Family"
        SUITE = "suite", "Suite"

    number = models.CharField(max_length=10, unique=True)
    floor = models.SmallIntegerField(default=1)
    block = models.CharField(max_length=20, blank=True)
    room_type = models.CharField(max_length=20, choices=RoomType.choices)
    capacity = models.PositiveSmallIntegerField(validators=[MinValueValidator(1)])
    price_per_night = models.DecimalField(
        max_digits=8, decimal_places=2, validators=[MinValueValidator(0)]
    )
    is_active = models.BooleanField(default=True)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["block", "floor", Length("number"), "number"]

    def __str__(self):
        return f"Room {self.number} ({self.room_type})"
