from django.contrib import admin
from .models import LoginAttempt, AccountLockout


@admin.register(LoginAttempt)
class LoginAttemptAdmin(admin.ModelAdmin):
    list_display = ['username', 'ip_address', 'success', 'timestamp']
    list_filter = ['success', 'timestamp']
    search_fields = ['username', 'ip_address']
    readonly_fields = ['username', 'ip_address', 'success', 'timestamp']
    date_hierarchy = 'timestamp'

    def has_add_permission(self, request):
        return False


@admin.register(AccountLockout)
class AccountLockoutAdmin(admin.ModelAdmin):
    list_display = ['user', 'failed_count', 'locked_until', 'updated_at']
    list_filter = ['locked_until']
    search_fields = ['user__username']
    readonly_fields = ['created_at', 'updated_at']
    actions = ['unlock_accounts']

    def unlock_accounts(self, request, queryset):
        from django.utils import timezone
        queryset.update(failed_count=0, locked_until=timezone.now())
        self.message_user(request, f"{queryset.count()} account(s) unlocked.")
    unlock_accounts.short_description = "Unlock selected accounts"
