from decimal import Decimal
from django.db.models import Count, Sum, Q
from django.utils import timezone
from apps.orders.models import Order


class DashboardService:
    """Service class for dashboard statistics."""

    @staticmethod
    def get_stats():
        """Get comprehensive dashboard statistics."""
        today = timezone.now().date()

        # Status counts
        status_counts = Order.objects.aggregate(
            total=Count('id'),
            pending=Count('id', filter=Q(status='pending')),
            confirmed=Count('id', filter=Q(status='confirmed')),
            shipped=Count('id', filter=Q(status='shipped')),
            delivered=Count('id', filter=Q(status='delivered')),
            cancelled=Count('id', filter=Q(status='cancelled')),
        )

        # Total revenue (delivered orders only)
        total_revenue = Order.objects.filter(status='delivered').aggregate(
            total=Sum('grand_total')
        )['total'] or Decimal('0.00')

        # Today's stats
        today_orders = Order.objects.filter(created_at__date=today).count()
        today_revenue = Order.objects.filter(
            status='delivered',
            updated_at__date=today
        ).aggregate(total=Sum('grand_total'))['total'] or Decimal('0.00')

        # Recent orders
        recent_orders_qs = Order.objects.all().order_by('-created_at')[:5]
        recent_orders = [
            {
                'id': order.id,
                'order_number': order.order_number,
                'customer_name': order.customer_name,
                'grand_total': str(order.grand_total),
                'status': order.status,
                'status_display': order.get_status_display(),
                'created_at': order.created_at.isoformat(),
            }
            for order in recent_orders_qs
        ]

        return {
            'total_orders': status_counts['total'],
            'pending_orders': status_counts['pending'],
            'confirmed_orders': status_counts['confirmed'],
            'shipped_orders': status_counts['shipped'],
            'delivered_orders': status_counts['delivered'],
            'cancelled_orders': status_counts['cancelled'],
            'total_revenue': str(total_revenue),
            'today_orders': today_orders,
            'today_revenue': str(today_revenue),
            'recent_orders': recent_orders,
        }
