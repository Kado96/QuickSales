from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .viewsets import (
    CategoryViewSet,
    EducationLevelViewSet,
    SkillViewSet,
    SubCategoryViewSet,
)

router = DefaultRouter()
router.register(r'categories', CategoryViewSet, basename='taxonomy-category')
router.register(r'subcategories', SubCategoryViewSet, basename='taxonomy-subcategory')
router.register(r'education-levels', EducationLevelViewSet, basename='taxonomy-education-level')
router.register(r'skills', SkillViewSet, basename='taxonomy-skill')

urlpatterns = [
    path('', include(router.urls)),
]
