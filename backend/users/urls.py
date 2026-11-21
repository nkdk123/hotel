from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    GuestRegisterView,
    LoginView,
    MeView,
    SetupStatusView,
    SetupView,
    UserDetailView,
    UserListCreateView,
)

urlpatterns = [
    path("auth/setup-status/", SetupStatusView.as_view()),
    path("auth/setup/", SetupView.as_view()),
    path("auth/refresh/", TokenRefreshView.as_view()),
    path("auth/me/", MeView.as_view()),
    path("users/", UserListCreateView.as_view()),
    path("users/", UserListCreateView.as_view()),
    path("users/<int:pk>/", UserDetailView.as_view()),
    path("auth/register/", GuestRegisterView.as_view()),
    path("auth/login/", LoginView.as_view()),
]
