import hashlib

from rest_framework.throttling import SimpleRateThrottle


class LoginIPThrottle(SimpleRateThrottle):
    """შესვლის მცდელობები ერთი IP-დან (ბევრი სხვადასხვა ანგარიშის გადარჩევისგან)."""

    scope = "login_ip"

    def get_cache_key(self, request, view):
        return self.cache_format % {
            "scope": self.scope,
            "ident": self.get_ident(request),
        }


class LoginAccountThrottle(SimpleRateThrottle):
    """შესვლის მცდელობები ერთი IP-დან ერთ კონკრეტულ ანგარიშზე (პაროლის გამოცნობისგან)."""

    scope = "login_account"

    def get_cache_key(self, request, view):
        data = request.data
        email = data.get("email", "") if hasattr(data, "get") else ""
        email = str(email).strip().lower()
        if not email:
            return None  # email არ არის: მხოლოდ IP-ის ლიმიტი იმუშავებს

        digest = hashlib.sha256(email.encode()).hexdigest()
        ident = f"{self.get_ident(request)}:{digest}"
        return self.cache_format % {"scope": self.scope, "ident": ident}
