from django.urls import path
from .views import (
    OrderListView,
    OrderDetailView,
    OrderStatusUpdateView,
    PaymentVerifyView,
)

app_name = 'orders_admin'

urlpatterns = [
    path('', OrderListView.as_view(), name='admin-order-list'),
    path('<int:id>/', OrderDetailView.as_view(), name='admin-order-detail'),
    path('<int:id>/status/', OrderStatusUpdateView.as_view(), name='admin-order-status'),
    path('<int:id>/verify-payment/', PaymentVerifyView.as_view(), name='admin-verify-payment'),
]
