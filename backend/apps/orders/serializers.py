from decimal import Decimal
from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Order, AuditLog
from .validators import (
    validate_bd_phone, validate_customer_name,
    validate_address, validate_weight
)
from apps.products.models import Product


class OrderCreateSerializer(serializers.ModelSerializer):
    """Serializer for customer order creation."""

    customer_name = serializers.CharField(validators=[validate_customer_name])
    customer_phone = serializers.CharField(validators=[validate_bd_phone])
    delivery_address = serializers.CharField(validators=[validate_address])
    weight_kg = serializers.IntegerField(validators=[validate_weight])
    sender_number = serializers.CharField(validators=[validate_bd_phone])

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'customer_name', 'customer_phone',
            'delivery_address', 'weight_kg', 'sender_number',
            'product_price', 'delivery_charge', 'grand_total',
            'status', 'created_at'
        ]
        read_only_fields = [
            'id', 'order_number', 'product_price',
            'delivery_charge', 'grand_total', 'status', 'created_at'
        ]

    def create(self, validated_data):
        """Calculate prices and create order."""
        weight = validated_data['weight_kg']

        # Get current active product (assumed single product, take first active)
        product = Product.objects.filter(is_active=True).first()
        if product:
            base_price = product.price_per_kg
        else:
            # Fallback default price
            base_price = Decimal('110.00')

        # লজিক: ৫ কেজিতে ১৫ টাকা বেশি, ২০ কেজিতে ১৫ টাকা কম
        if weight == 5:
            effective_price_per_kg = base_price + Decimal('15.00')
        elif weight == 20:
            effective_price_per_kg = base_price - Decimal('15.00')
        else:
            # ১০ কেজির ক্ষেত্রে বেস প্রাইস ঠিক থাকবে
            effective_price_per_kg = base_price

        product_price = effective_price_per_kg * Decimal(weight)
        delivery_charge = Decimal('150.00')
        grand_total = product_price + delivery_charge

        validated_data['product_price'] = product_price
        validated_data['delivery_charge'] = delivery_charge
        validated_data['grand_total'] = grand_total

        return super().create(validated_data)


class AdminUserSerializer(serializers.ModelSerializer):
    """Simple user serializer for nested representations."""

    class Meta:
        model = User
        fields = ['id', 'username', 'email']


class OrderAdminSerializer(serializers.ModelSerializer):
    """Serializer for admin order management."""

    payment_verified_by = AdminUserSerializer(read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    weight_display = serializers.CharField(source='get_weight_kg_display', read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'customer_name', 'customer_phone',
            'delivery_address', 'weight_kg', 'weight_display',
            'product_price', 'delivery_charge', 'grand_total',
            'sender_number', 'status', 'status_display',
            'payment_verified', 'payment_verified_by', 'payment_verified_at',
            'admin_notes', 'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'order_number', 'customer_name', 'customer_phone',
            'delivery_address', 'weight_kg', 'product_price',
            'delivery_charge', 'grand_total', 'sender_number',
            'payment_verified', 'payment_verified_by', 'payment_verified_at',
            'created_at', 'updated_at'
        ]


class OrderStatusUpdateSerializer(serializers.Serializer):
    """Serializer for updating order status only."""

    status = serializers.ChoiceField(choices=Order.STATUS_CHOICES)
    admin_notes = serializers.CharField(
        max_length=500,
        required=False,
        allow_blank=True
    )


class PaymentVerifySerializer(serializers.Serializer):
    """Serializer for payment verification."""

    admin_notes = serializers.CharField(
        max_length=500,
        required=False,
        allow_blank=True
    )


class AuditLogSerializer(serializers.ModelSerializer):
    """Serializer for audit logs."""

    user = AdminUserSerializer(read_only=True)
    order_number = serializers.CharField(source='order.order_number', read_only=True)
    action_display = serializers.CharField(source='get_action_display', read_only=True)

    class Meta:
        model = AuditLog
        fields = [
            'id', 'user', 'action', 'action_display', 'order', 'order_number',
            'old_value', 'new_value', 'ip_address', 'notes', 'timestamp'
        ]
        read_only_fields = fields
