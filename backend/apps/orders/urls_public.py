from django.urls import path
from .views import OrderCreateView, PaymentInfoView

app_name = 'orders_public'

urlpatterns = [
    path('', OrderCreateView.as_view(), name='order-create'),
    path('payment-info/', PaymentInfoView.as_view(), name='payment-info'),
]
