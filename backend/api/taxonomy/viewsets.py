from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, permissions, viewsets

from api.accounts.viewsets.dependencies import IsAdminOrSuperUser
from .models import Category, EducationLevel, Skill, SubCategory
from .serializers import (
    CategorySerializer,
    EducationLevelSerializer,
    SkillSerializer,
    SubCategorySerializer,
)


class TaxonomyPermissionMixin:
    """Lecture publique (GET), écriture réservée aux administrateurs."""

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [IsAdminOrSuperUser()]


class CategoryViewSet(TaxonomyPermissionMixin, viewsets.ModelViewSet):
    queryset = Category.objects.filter(is_active=True).prefetch_related('subcategories')
    serializer_class = CategorySerializer
    pagination_class = None
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'name_en', 'description']
    ordering_fields = ['display_order', 'name']

    def get_queryset(self):
        if self.request.user.is_authenticated and (
            self.request.user.is_staff or self.request.user.is_superuser
        ):
            return Category.objects.all().prefetch_related('subcategories')
        return super().get_queryset()


class SubCategoryViewSet(TaxonomyPermissionMixin, viewsets.ModelViewSet):
    queryset = SubCategory.objects.filter(is_active=True).select_related('category')
    serializer_class = SubCategorySerializer
    pagination_class = None
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'category__slug']
    search_fields = ['name', 'name_en']


class EducationLevelViewSet(TaxonomyPermissionMixin, viewsets.ModelViewSet):
    queryset = EducationLevel.objects.filter(is_active=True).order_by('rank')
    serializer_class = EducationLevelSerializer
    pagination_class = None


class SkillViewSet(TaxonomyPermissionMixin, viewsets.ModelViewSet):
    queryset = Skill.objects.filter(is_active=True).select_related('category')
    serializer_class = SkillSerializer
    pagination_class = None
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'category__slug']
    search_fields = ['name', 'name_en', 'description']
    ordering_fields = ['name']

    def get_queryset(self):
        if self.request.user.is_authenticated and (
            self.request.user.is_staff or self.request.user.is_superuser
        ):
            return Skill.objects.all().select_related('category')
        return super().get_queryset()
