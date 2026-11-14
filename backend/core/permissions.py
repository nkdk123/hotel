from rest_framework.permissions import SAFE_METHODS, BasePermission

from users.models import User


def has_role(*roles):
    """ქმნის უფლების კლასს, რომელიც ამოწმებს, რომ მომხმარებელს ერთ-ერთი ეს როლი აქვს."""

    class _HasRole(BasePermission):
        def has_permission(self, request, view):
            user = request.user
            return bool(user and user.is_authenticated and user.role in roles)

    return _HasRole


IsAdminRole = has_role(User.Role.ADMIN)
IsReceptionRole = has_role(User.Role.ADMIN, User.Role.RECEPTIONIST)
IsStaffRole = has_role(User.Role.ADMIN, User.Role.RECEPTIONIST, User.Role.HOUSEKEEPING)
IsGuestOrReception = has_role(User.Role.GUEST, User.Role.ADMIN, User.Role.RECEPTIONIST)


class IsAdminOrReadOnly(BasePermission):
    """შესულ მომხმარებელს შეუძლია წაკითხვა, ცვლილება მხოლოდ ადმინს."""

    def has_permission(self, request, view):
        user = request.user
        if not (user and user.is_authenticated):
            return False
        if request.method in SAFE_METHODS:
            return True
        return user.role == User.Role.ADMIN
