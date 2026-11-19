from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .views import (
    MeView,
    SetupStatusView,
    SetupView,
    UserListCreateView,
    UserDetailView,
    GuestRegisterView,
)

urlpatterns = [
    path("auth/setup-status/", SetupStatusView.as_view()),
    path("auth/setup/", SetupView.as_view()),
    path("auth/login/", TokenObtainPairView.as_view()),
    path("auth/refresh/", TokenRefreshView.as_view()),
    path("auth/me/", MeView.as_view()),
    path("users/", UserListCreateView.as_view()),
    path("users/", UserListCreateView.as_view()),
    path("users/<int:pk>/", UserDetailView.as_view()),
    path("auth/register/", GuestRegisterView.as_view()),
]
