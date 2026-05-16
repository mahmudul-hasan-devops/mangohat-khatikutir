from rest_framework.views import APIView
from rest_framework.response import Response
from django.views.decorators.cache import cache_page
from django.utils.decorators import method_decorator

from apps.orders.permissions import IsAdminUser
from .services import DashboardService


class DashboardStatsView(APIView):
    """Endpoint to get dashboard statistics."""

    permission_classes = [IsAdminUser]

    @method_decorator(cache_page(60 * 5))  # 5 min cache
    def get(self, request):
        stats = DashboardService.get_stats()
        return Response(stats)
