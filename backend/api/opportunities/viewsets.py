from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from api.accounts.viewsets.dependencies import IsAdminOrSuperUser
from api.profiles.models import CandidateProfile
from .filters import OpportunityFilter
from .models import Opportunity
from .serializers import OpportunitySerializer
from .services.feed import build_opportunities_feed
from .services.matching import build_candidate_context


def _get_prefetched_profile(user):
    if not user or not user.is_authenticated:
        return None
    return (
        CandidateProfile.objects.filter(user=user)
        .select_related('education_level', 'primary_category')
        .prefetch_related(
            'secondary_categories',
            'subcategories',
            'profile_skills__skill',
            'trainings__skills',
        )
        .first()
    )


class OpportunityViewSet(viewsets.ModelViewSet):
    """
    Endpoints Opportunités :
    - GET /api/opportunities/ : Catalogue complet paginé avec filtres et recherche
    - GET /api/opportunities/feed/ : Feed partitionné (recommended, similar, catalog)
    - GET /api/opportunities/{id}/ : Détail d'une opportunité
    - POST/PATCH/DELETE : Réservés aux administrateurs
    """

    serializer_class = OpportunitySerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = OpportunityFilter
    search_fields = ['title', 'company_name', 'summary', 'description', 'location']
    ordering_fields = ['created_at', 'salary_max', 'deadline', 'is_featured']
    ordering = ['-is_featured', '-created_at']

    def get_permissions(self):
        if self.action in ['list', 'retrieve', 'feed']:
            return [permissions.AllowAny()]
        return [IsAdminOrSuperUser()]

    def get_queryset(self):
        base_qs = (
            Opportunity.objects.select_related(
                'category', 'subcategory', 'min_education_level'
            )
            .prefetch_related('opportunity_skills__skill')
            .distinct()
        )
        user = self.request.user
        if user.is_authenticated and (user.is_staff or user.is_superuser):
            return base_qs
        return base_qs.filter(status='published')

    def get_serializer_context(self):
        context = super().get_serializer_context()
        profile = _get_prefetched_profile(self.request.user)
        if profile is not None:
            context['candidate_context'] = build_candidate_context(profile)
        return context

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=False, methods=['get'], url_path='feed')
    def feed(self, request):
        """
        Retourne le feed personnalisé partitionné en 3 sections :
        - recommended (score >= 60%)
        - similar (même catégorie / sous-catégories proches / score 35-59% sans doublon)
        - catalog (aperçu catalogue complet pour le ruban "Afficher tout")
        """
        profile = _get_prefetched_profile(request.user)

        def _parse_limit(param_name, default):
            raw = request.query_params.get(param_name)
            if raw is None:
                return default
            try:
                val = int(raw)
                return max(1, min(val, 100))
            except (TypeError, ValueError):
                return default

        recommended_limit = _parse_limit('recommended_limit', 12)
        similar_limit = _parse_limit('similar_limit', 12)
        catalog_limit = _parse_limit('catalog_limit', 24)

        qs = self.filter_queryset(self.get_queryset())
        feed_data = build_opportunities_feed(
            profile=profile,
            queryset=qs,
            recommended_limit=recommended_limit,
            similar_limit=similar_limit,
            catalog_limit=catalog_limit,
        )

        # Pré-remplir les scores calculés pour éviter tout recalcul dans le serializer
        precomputed_matches = {}
        for section in ('recommended', 'similar', 'catalog'):
            for entry in feed_data[section]:
                if entry['match'] is not None:
                    precomputed_matches[entry['opportunity'].id] = entry['match']

        serializer_ctx = {
            'request': request,
            'precomputed_matches': precomputed_matches,
        }

        return Response(
            {
                'has_profile': feed_data['has_profile'],
                'profile_completion': (
                    profile.completion_percentage() if profile is not None else 0
                ),
                'counts': feed_data['counts'],
                'recommended': OpportunitySerializer(
                    [e['opportunity'] for e in feed_data['recommended']],
                    many=True,
                    context=serializer_ctx,
                ).data,
                'similar': OpportunitySerializer(
                    [e['opportunity'] for e in feed_data['similar']],
                    many=True,
                    context=serializer_ctx,
                ).data,
                'catalog': OpportunitySerializer(
                    [e['opportunity'] for e in feed_data['catalog']],
                    many=True,
                    context=serializer_ctx,
                ).data,
            },
            status=status.HTTP_200_OK,
        )
