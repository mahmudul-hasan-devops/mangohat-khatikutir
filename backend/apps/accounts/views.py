from datetime import timedelta
from django.utils import timezone
from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.throttling import ScopedRateThrottle
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError

from .serializers import LoginSerializer, UserSerializer
from .models import LoginAttempt, AccountLockout
from apps.orders.utils import get_client_ip
from apps.orders.models import AuditLog


LOCKOUT_THRESHOLDS = [
    (5, 15),   # 5 failures = 15 minutes
    (10, 60),  # 10 failures = 1 hour
    (20, 60 * 24 * 365),  # 20 failures = effectively locked until admin unlocks
]


class AdminLoginView(APIView):
    """Admin login endpoint returning JWT tokens."""

    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'login'

    def post(self, request):
        username = request.data.get('username', '')
        ip = get_client_ip(request)

        # Check if account is locked
        try:
            user = User.objects.get(username=username)
            if hasattr(user, 'lockout') and user.lockout.is_locked():
                return Response(
                    {
                        'detail': f"Account locked until {user.lockout.locked_until}. Too many failed attempts.",
                    },
                    status=status.HTTP_403_FORBIDDEN
                )
        except User.DoesNotExist:
            user = None

        serializer = LoginSerializer(data=request.data)

        if serializer.is_valid():
            # Successful login
            LoginAttempt.objects.create(
                username=username,
                ip_address=ip,
                success=True
            )

            # Reset lockout
            if user and hasattr(user, 'lockout'):
                user.lockout.failed_count = 0
                user.lockout.locked_until = timezone.now()
                user.lockout.save()

            AuditLog.objects.create(
                user=user,
                action='login_success',
                ip_address=ip,
            )

            return Response(serializer.validated_data, status=status.HTTP_200_OK)

        # Failed login
        LoginAttempt.objects.create(
            username=username,
            ip_address=ip,
            success=False
        )

        if user:
            # Update lockout
            lockout, _ = AccountLockout.objects.get_or_create(
                user=user,
                defaults={
                    'locked_until': timezone.now(),
                    'failed_count': 0
                }
            )
            lockout.failed_count += 1

            for threshold, minutes in LOCKOUT_THRESHOLDS:
                if lockout.failed_count >= threshold:
                    lockout.locked_until = timezone.now() + timedelta(minutes=minutes)

            lockout.save()

            AuditLog.objects.create(
                user=user,
                action='login_failed',
                ip_address=ip,
                notes=f"Failed login attempt #{lockout.failed_count}"
            )

        return Response(
            serializer.errors,
            status=status.HTTP_401_UNAUTHORIZED
        )


class AdminLogoutView(APIView):
    """Logout endpoint that blacklists refresh token."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        refresh_token = request.data.get('refresh')
        if not refresh_token:
            return Response(
                {'detail': 'Refresh token is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response(status=status.HTTP_205_RESET_CONTENT)
        except TokenError:
            return Response(
                {'detail': 'Invalid or expired token.'},
                status=status.HTTP_400_BAD_REQUEST
            )


class CurrentUserView(APIView):
    """Get current authenticated user info."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)
