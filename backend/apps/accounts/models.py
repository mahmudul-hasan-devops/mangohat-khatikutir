from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone


class LoginAttempt(models.Model):
    """Track login attempts for account lockout."""

    username = models.CharField(max_length=150, db_index=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    success = models.BooleanField(default=False)
    timestamp = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['username', 'timestamp']),
        ]

    def __str__(self):
        return f"{self.username} - {'success' if self.success else 'failed'} - {self.timestamp}"


class AccountLockout(models.Model):
    """Track locked accounts."""

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='lockout')
    locked_until = models.DateTimeField()
    failed_count = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def is_locked(self):
        return timezone.now() < self.locked_until

    def __str__(self):
        return f"{self.user.username} - locked until {self.locked_until}"
