from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path, include
from django.views.generic import TemplateView

from .health import health

urlpatterns = [
    path("health/", health, name="health"),
    path('admin/', admin.site.urls),
    path('api/account/', include('accounts.urls')),
    path('', include('smartportApp.urls')),
    path('reset-password/', TemplateView.as_view(template_name="accounts/reset_password.html"), name="reset-password"),
    path("customs/", include("smartportApp.urls_customs")),
    path("employee/", include("smartportApp.urls_employee")),
]

if settings.DEBUG:
  urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)