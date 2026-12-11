from django.urls import path

from .views import (LoginView, LogoutView, MeView, OrderCreateView, RegisterView,
                    SweetDetailView, SweetListView)

urlpatterns = [
    path('sweets', SweetListView.as_view(), name='sweet-list'),
    path('sweets/<slug:sweet_id>', SweetDetailView.as_view(), name='sweet-detail'),
    path('auth/register', RegisterView.as_view(), name='register'),
    path('auth/login', LoginView.as_view(), name='login'),
    path('auth/me', MeView.as_view(), name='me'),
    path('auth/logout', LogoutView.as_view(), name='logout'),
    path('orders', OrderCreateView.as_view(), name='order-create'),
]
