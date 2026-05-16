from datetime import datetime
from django.db import transaction
from django.utils import timezone
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status as http_status
from .models import Order


def generate_order_number():
    """Generate unique order number in format MH-YYYYMMDD-XXXX."""
    today = timezone.now()
    date_str = today.strftime('%Y%m%d')
    prefix = f'MH-{date_str}-'

    with transaction.atomic():
        last_order = Order.objects.select_for_update().filter(
            order_number__startswith=prefix
        ).order_by('-order_number').first()

        if last_order:
            try:
                last_seq = int(last_order.order_number.split('-')[-1])
                new_seq = last_seq + 1
            except (ValueError, IndexError):
                new_seq = 1
        else:
            new_seq = 1

        return f'{prefix}{new_seq:04d}'


def get_client_ip(request):
    """Get client IP address from request."""
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0].strip()
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip


def custom_exception_handler(exc, context):
    """Custom exception handler returning consistent error format."""
    response = exception_handler(exc, context)

    if response is not None:
        error_code = 'VAL_001'
        if response.status_code == 401:
            error_code = 'AUTH_002'
        elif response.status_code == 403:
            error_code = 'AUTH_003'
        elif response.status_code == 404:
            error_code = 'VAL_002'
        elif response.status_code == 429:
            error_code = 'RATE_001'
        elif response.status_code >= 500:
            error_code = 'SVR_001'

        custom_response_data = {
            'success': False,
            'error': {
                'code': error_code,
                'message': _get_error_message(response.data),
                'details': response.data,
            },
            'timestamp': datetime.utcnow().isoformat() + 'Z'
        }
        response.data = custom_response_data

    return response


def _get_error_message(data):
    """Extract a human readable error message."""
    if isinstance(data, dict):
        if 'detail' in data:
            return str(data['detail'])
        for key, value in data.items():
            if isinstance(value, list) and value:
                return f"{key}: {value[0]}"
            return f"{key}: {value}"
    elif isinstance(data, list) and data:
        return str(data[0])
    return "An error occurred"


# Status Transition Rules
ALLOWED_TRANSITIONS = {
    'pending': ['confirmed', 'cancelled'],
    'confirmed': ['shipped', 'cancelled'],
    'shipped': ['delivered'],
    'delivered': [],
    'cancelled': [],
}


def is_valid_transition(current_status, new_status):
    """Check if status transition is allowed."""
    if current_status == new_status:
        return True
    return new_status in ALLOWED_TRANSITIONS.get(current_status, [])
