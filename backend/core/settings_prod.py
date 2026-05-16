from .settings import *  # noqa
from decouple import config, Csv

DEBUG = False

ALLOWED_HOSTS = config(
    'ALLOWED_HOSTS',
    default='api.mangohaat.com,www.mangohaat.com,mangohaat.com',
    cast=Csv()
)

CORS_ALLOWED_ORIGINS = config(
    'CORS_ALLOWED_ORIGINS',
    default='https://www.mangohaat.com,https://mangohaat.com',
    cast=Csv()
)

SECURE_SSL_REDIRECT = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = 'same-origin'
X_FRAME_OPTIONS = 'DENY'
