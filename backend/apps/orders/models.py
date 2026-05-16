from django.db import models
from django.contrib.auth.models import User
from django.core.validators import RegexValidator, MinLengthValidator
from decimal import Decimal


PHONE_REGEX = RegexValidator(
    regex=r'^01[3-9]\d{8}$',
    message='Phone number must start with 01 and be exactly 11 digits.'
)


class Order(models.Model):
    """Order model storing customer orders."""

    WEIGHT_CHOICES = [
        (5, '5 kg'),
        (10, '10 kg'),
        (20, '20 kg'),
    ]

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('shipped', 'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ]

    # Order identification
    order_number = models.CharField(max_length=20, unique=True, db_index=True, blank=True)

    # Customer information
    customer_name = models.CharField(
        max_length=100,
        validators=[MinLengthValidator(2)]
    )
    customer_phone = models.CharField(
        max_length=15,
        validators=[PHONE_REGEX],
        db_index=True
    )
    delivery_address = models.TextField(
        max_length=500,
        validators=[MinLengthValidator(10)]
    )

    # Order details
    weight_kg = models.IntegerField(choices=WEIGHT_CHOICES)
    product_price = models.DecimalField(max_digits=10, decimal_places=2)
    delivery_charge = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal('150.00')
    )
    grand_total = models.DecimalField(max_digits=10, decimal_places=2)

    # Payment details
    sender_number = models.CharField(
        max_length=15,
        validators=[PHONE_REGEX]
    )
    payment_verified = models.BooleanField(default=False)
    payment_verified_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='verified_payments'
    )
    payment_verified_at = models.DateTimeField(null=True, blank=True)

    # Status & notes
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending',
        db_index=True
    )
    admin_notes = models.TextField(max_length=500, blank=True)

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status', 'created_at']),
            models.Index(fields=['order_number']),
            models.Index(fields=['customer_phone']),
        ]
        verbose_name = 'Order'
        verbose_name_plural = 'Orders'

    def __str__(self):
        return f"{self.order_number} - {self.customer_name}"

    def calculate_total(self):
        """Calculate grand total."""
        return self.product_price + self.delivery_charge


class AuditLog(models.Model):
    """Audit log for tracking admin actions."""

    ACTION_CHOICES = [
        ('order_created', 'Order Created'),
        ('status_change', 'Status Changed'),
        ('payment_verified', 'Payment Verified'),
        ('order_deleted', 'Order Deleted'),
        ('order_edited', 'Order Edited'),
        ('login_success', 'Login Success'),
        ('login_failed', 'Login Failed'),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='audit_logs'
    )
    action = models.CharField(max_length=50, choices=ACTION_CHOICES)
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='audit_logs'
    )
    old_value = models.CharField(max_length=255, null=True, blank=True)
    new_value = models.CharField(max_length=255, null=True, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    notes = models.TextField(blank=True)
    timestamp = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['timestamp']),
            models.Index(fields=['action']),
        ]
        verbose_name = 'Audit Log'
        verbose_name_plural = 'Audit Logs'

    def __str__(self):
        return f"{self.action} by {self.user} at {self.timestamp}"
