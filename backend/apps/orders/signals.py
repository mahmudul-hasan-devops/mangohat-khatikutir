from django.db.models.signals import pre_save, post_save
from django.dispatch import receiver
from django.utils import timezone
from .models import Order, AuditLog
from .utils import generate_order_number


@receiver(pre_save, sender=Order)
def generate_order_number_signal(sender, instance, **kwargs):
    """Auto-generate order number before saving new order."""
    if not instance.order_number:
        instance.order_number = generate_order_number()


@receiver(pre_save, sender=Order)
def track_status_change(sender, instance, **kwargs):
    """Track status changes for audit logging."""
    if instance.pk:
        try:
            old = Order.objects.get(pk=instance.pk)
            instance._old_status = old.status
            instance._old_payment_verified = old.payment_verified
        except Order.DoesNotExist:
            instance._old_status = None
            instance._old_payment_verified = None
    else:
        instance._old_status = None
        instance._old_payment_verified = None


@receiver(post_save, sender=Order)
def log_order_events(sender, instance, created, **kwargs):
    """Create audit log entries for order events."""
    if created:
        AuditLog.objects.create(
            user=None,
            action='order_created',
            order=instance,
            new_value=instance.status,
            notes=f"Order created by customer: {instance.customer_name}"
        )
    else:
        old_status = getattr(instance, '_old_status', None)
        if old_status and old_status != instance.status:
            AuditLog.objects.create(
                user=instance.payment_verified_by,
                action='status_change',
                order=instance,
                old_value=old_status,
                new_value=instance.status,
            )

        old_payment = getattr(instance, '_old_payment_verified', None)
        if not old_payment and instance.payment_verified:
            AuditLog.objects.create(
                user=instance.payment_verified_by,
                action='payment_verified',
                order=instance,
                old_value='False',
                new_value='True',
                notes=instance.admin_notes,
            )
