import logging

logger = logging.getLogger('apps')


class AuditLogMiddleware:
    """Middleware to log admin write actions."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)

        # Log admin write actions
        if (
            request.path.startswith('/api/admin/') and
            request.method in ['POST', 'PUT', 'PATCH', 'DELETE'] and
            hasattr(request, 'user') and
            request.user.is_authenticated
        ):
            logger.info(
                f"ADMIN_ACTION user={request.user.username} "
                f"method={request.method} path={request.path} "
                f"status={response.status_code} ip={self._get_ip(request)}"
            )

        return response

    @staticmethod
    def _get_ip(request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            return x_forwarded_for.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR', '')
