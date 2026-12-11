from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve

# The frontend folder sits next to the backend folder.
FRONTEND_DIR = settings.BASE_DIR.parent / 'frontend'

admin.site.site_header = 'Dolce Sweet Shop admin'
admin.site.site_title = 'Dolce admin'

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('shop.urls')),
    path('', serve, {'document_root': FRONTEND_DIR, 'path': 'index.html'}, name='home'),
    re_path(r'^(?P<path>(?:styles\.css|script\.js|config\.js))$', serve, {'document_root': FRONTEND_DIR}),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
