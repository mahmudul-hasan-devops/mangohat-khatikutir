from django.utils import timezone
from django.conf import settings
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import generics, status, filters
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.pagination import PageNumberPagination

from .models import Order, AuditLog
from .serializers import (
    OrderCreateSerializer,
    OrderAdminSerializer,
    OrderStatusUpdateSerializer,
    PaymentVerifySerializer,
)
from .permissions import IsAdminUser
from .utils import is_valid_transition, get_client_ip


class OrderPagination(PageNumberPagination):
    """Custom pagination class for orders."""
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100

    def get_paginated_response(self, data):
        return Response({
            'count': self.page.paginator.count,
            'total_pages': self.page.paginator.num_pages,
            'current_page': self.page.number,
            'next': self.get_next_link(),
            'previous': self.get_previous_link(),
            'results': data,
        })


# ================== PUBLIC ENDPOINTS ==================

class OrderCreateView(generics.CreateAPIView):
    """Public endpoint for customers to create orders."""

    serializer_class = OrderCreateSerializer
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'order_create'

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['payment_numbers'] = {
            'bkash': settings.BKASH_NUMBER,
            'nagad': settings.NAGAD_NUMBER,
        }
        return context


class PaymentInfoView(APIView):
    """Public endpoint returning configured payment numbers."""

    permission_classes = [AllowAny]

    def get(self, request):
        return Response({
            'bkash': settings.BKASH_NUMBER,
            'nagad': settings.NAGAD_NUMBER,
            'delivery_charge': '150.00',
        })


# ================== ADMIN ENDPOINTS ==================

class OrderListView(generics.ListAPIView):
    """Admin endpoint to list orders with filters and search."""

    serializer_class = OrderAdminSerializer
    permission_classes = [IsAdminUser]
    pagination_class = OrderPagination
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'payment_verified']
    search_fields = ['order_number', 'customer_name', 'customer_phone']
    ordering_fields = ['created_at', 'status', 'grand_total']
    ordering = ['-created_at']

    def get_queryset(self):
        queryset = Order.objects.all().select_related('payment_verified_by')

        from_date = self.request.query_params.get('from_date')
        to_date = self.request.query_params.get('to_date')

        if from_date:
            queryset = queryset.filter(created_at__date__gte=from_date)
        if to_date:
            queryset = queryset.filter(created_at__date__lte=to_date)

        return queryset


class OrderDetailView(generics.RetrieveAPIView):
    """Admin endpoint to retrieve single order."""

    queryset = Order.objects.all().select_related('payment_verified_by')
    serializer_class = OrderAdminSerializer
    permission_classes = [IsAdminUser]
    lookup_field = 'id'


class OrderStatusUpdateView(APIView):
    """Admin endpoint to update order status."""

    permission_classes = [IsAdminUser]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'admin_write'

    def patch(self, request, id):
        try:
            order = Order.objects.get(pk=id)
        except Order.DoesNotExist:
            return Response(
                {'detail': 'Order not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = OrderStatusUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        new_status = serializer.validated_data['status']
        admin_notes = serializer.validated_data.get('admin_notes', '')

        if not is_valid_transition(order.status, new_status):
            return Response(
                {
                    'detail': f"Invalid status transition from '{order.status}' to '{new_status}'."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Set the verifier as the current admin (for signal tracking)
        order.payment_verified_by = order.payment_verified_by or request.user
        order.status = new_status
        if admin_notes:
            order.admin_notes = admin_notes
        order.save()

        # Override the audit log user
        latest_log = AuditLog.objects.filter(
            order=order, action='status_change'
        ).order_by('-timestamp').first()
        if latest_log and not latest_log.user:
            latest_log.user = request.user
            latest_log.ip_address = get_client_ip(request)
            latest_log.save()

        return Response(
            OrderAdminSerializer(order).data,
            status=status.HTTP_200_OK
        )


class PaymentVerifyView(APIView):
    """Admin endpoint to verify payment."""

    permission_classes = [IsAdminUser]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'admin_write'

    def post(self, request, id):
        try:
            order = Order.objects.get(pk=id)
        except Order.DoesNotExist:
            return Response(
                {'detail': 'Order not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        if order.payment_verified:
            return Response(
                {'detail': 'Payment is already verified.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = PaymentVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        admin_notes = serializer.validated_data.get('admin_notes', '')

        # Update payment fields
        order.payment_verified = True
        order.payment_verified_by = request.user
        order.payment_verified_at = timezone.now()
        if admin_notes:
            order.admin_notes = admin_notes

        # Auto-confirm if pending
        if order.status == 'pending':
            order.status = 'confirmed'

        order.save()

        # Update audit log IP
        latest_log = AuditLog.objects.filter(
            order=order, action='payment_verified'
        ).order_by('-timestamp').first()
        if latest_log:
            latest_log.ip_address = get_client_ip(request)
            latest_log.save()

        return Response(
            OrderAdminSerializer(order).data,
            status=status.HTTP_200_OK
        )
