"""
URL configuration for route_optimizer app.
"""

from django.urls import path
from . import views

urlpatterns = [
    path('optimize/', views.optimize_route, name='optimize_route'),
    path('health/', views.health_check, name='health_check'),
    path('info/', views.algorithm_info, name='algorithm_info'),
]