import django_filters

from .models import Opportunity


class OpportunityFilter(django_filters.FilterSet):
    """Filtres complets pour le catalogue d'opportunités."""

    category_slug = django_filters.CharFilter(field_name='category__slug', lookup_expr='exact')
    subcategory_slug = django_filters.CharFilter(
        field_name='subcategory__slug', lookup_expr='exact'
    )
    skill = django_filters.NumberFilter(field_name='opportunity_skills__skill_id')
    skill_slug = django_filters.CharFilter(field_name='opportunity_skills__skill__slug')
    location = django_filters.CharFilter(field_name='location', lookup_expr='icontains')
    max_education_rank = django_filters.NumberFilter(
        field_name='min_education_level__rank', lookup_expr='lte'
    )

    class Meta:
        model = Opportunity
        fields = [
            'category',
            'category_slug',
            'subcategory',
            'subcategory_slug',
            'opportunity_type',
            'contract_type',
            'work_mode',
            'min_education_level',
            'max_education_rank',
            'skill',
            'skill_slug',
            'location',
            'is_featured',
            'status',
        ]
