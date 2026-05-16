import re
from rest_framework import serializers


def validate_bd_phone(value):
    """Validate Bangladesh mobile number format."""
    pattern = r'^01[3-9]\d{8}$'
    if not re.match(pattern, value):
        raise serializers.ValidationError(
            "Phone number must start with 01 and be exactly 11 digits."
        )
    return value


def validate_customer_name(value):
    """Validate customer name (Bengali/English letters and spaces)."""
    value = value.strip()
    if len(value) < 2 or len(value) > 50:
        raise serializers.ValidationError(
            "Name must be between 2 and 50 characters."
        )
    # Allow Bengali, English letters, and spaces
    if not re.match(r'^[\u0980-\u09FFa-zA-Z\s\.]+$', value):
        raise serializers.ValidationError(
            "Name can only contain letters and spaces."
        )
    return value


def validate_address(value):
    """Validate delivery address."""
    value = value.strip()
    if len(value) < 10 or len(value) > 500:
        raise serializers.ValidationError(
            "Address must be between 10 and 500 characters."
        )
    return value


def validate_weight(value):
    """Validate weight is one of the allowed choices."""
    if value not in [5, 10, 20]:
        raise serializers.ValidationError(
            "Weight must be 5, 10, or 20 kg."
        )
    return value
