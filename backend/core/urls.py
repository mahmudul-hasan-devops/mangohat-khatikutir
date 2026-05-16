"""
Core URL Configuration for Mango Hat.
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse
from django.db import connection
from datetime import datetime


def health_check(request):
    """Health check endpoint for monitoring."""
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            cursor.fetchone()
        db_status = "connected"
        status_code = 200
        overall_status = "healthy"
    except Exception as e:
        db_status = f"disconnected: {str(e)}"
        status_code = 503
        overall_status = "unhealthy"

    return JsonResponse({
        'status': overall_status,
        'database': db_status,
        'timestamp': datetime.utcnow().isoformat() + 'Z',
    }, status=status_code)


urlpatterns = [
    path('admin/', admin.site.urls),
    path('health/', health_check, name='health-check'),
    path('api/auth/', include('apps.accounts.urls')),
    path('api/products/', include('apps.products.urls')),
    path('api/orders/', include('apps.orders.urls_public')),
    path('api/admin/orders/', include('apps.orders.urls_admin')),
    path('api/dashboard/', include('apps.dashboard.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)


# Admin Site Customization
admin.site.site_header = "Mango Hat Administration"
admin.site.site_title = "Mango Hat Admin Portal"
admin.site.index_title = "Welcome to Mango Hat Admin"
