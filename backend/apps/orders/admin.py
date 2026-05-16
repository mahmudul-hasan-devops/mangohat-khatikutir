from django.contrib import admin
from .models import Order, AuditLog


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = [
        'order_number', 'customer_name', 'customer_phone',
        'weight_kg', 'grand_total', 'status',
        'payment_verified', 'created_at'
    ]
    list_filter = ['status', 'payment_verified', 'weight_kg', 'created_at']
    search_fields = ['order_number', 'customer_name', 'customer_phone', 'sender_number']
    date_hierarchy = 'created_at'
    readonly_fields = [
        'order_number', 'product_price', 'delivery_charge',
        'grand_total', 'created_at', 'updated_at',
        'payment_verified_at', 'payment_verified_by'
    ]
    list_editable = ['status']
    list_per_page = 25
    fieldsets = (
        ('Order Information', {
            'fields': ('order_number', 'status', 'created_at', 'updated_at')
        }),
        ('Customer Information', {
            'fields': ('customer_name', 'customer_phone', 'delivery_address')
        }),
        ('Order Details', {
            'fields': ('weight_kg', 'product_price', 'delivery_charge', 'grand_total')
        }),
        ('Payment Information', {
            'fields': (
                'sender_number', 'payment_verified',
                'payment_verified_by', 'payment_verified_at'
            )
        }),
        ('Admin Notes', {
            'fields': ('admin_notes',)
        }),
    )

    actions = ['mark_as_confirmed', 'mark_as_shipped']

    def mark_as_confirmed(self, request, queryset):
        updated = queryset.filter(status='pending').update(status='confirmed')
        self.message_user(request, f"{updated} order(s) marked as confirmed.")
    mark_as_confirmed.short_description = "Mark selected as confirmed"

    def mark_as_shipped(self, request, queryset):
        updated = queryset.filter(status='confirmed').update(status='shipped')
        self.message_user(request, f"{updated} order(s) marked as shipped.")
    mark_as_shipped.short_description = "Mark selected as shipped"


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ['action', 'user', 'order', 'old_value', 'new_value', 'timestamp']
    list_filter = ['action', 'timestamp']
    search_fields = ['order__order_number', 'user__username']
    readonly_fields = [
        'user', 'action', 'order', 'old_value',
        'new_value', 'ip_address', 'notes', 'timestamp'
    ]
    date_hierarchy = 'timestamp'

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False
