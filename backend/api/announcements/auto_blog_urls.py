from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .auto_blog_views import AutoBlogPostViewSet

router = DefaultRouter()
router.register(r'', AutoBlogPostViewSet, basename='auto-blog')

urlpatterns = [
    path('', include(router.urls)),
]
