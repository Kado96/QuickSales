from rest_framework import viewsets, filters
from django_filters.rest_framework import DjangoFilterBackend
from .auto_blog_models import AutoBlogPost
from .auto_blog_serializers import AutoBlogPostSerializer
from .auto_blog_permissions import HasAutoBlogApiKey


class AutoBlogPostViewSet(viewsets.ModelViewSet):
    """
    API ViewSet pour les articles de blog automatique (BurundiFoodPrice -> QuickSales).
    - GET /api/auto-blog/ : Liste des articles publiés (ou tous si staff/clé)
    - POST /api/auto-blog/ : Création (protégé par X-Auto-Blog-Key)
    - GET /api/auto-blog/<slug_or_id>/ : Détail d'un article
    """
    serializer_class = AutoBlogPostSerializer
    permission_classes = [HasAutoBlogApiKey]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'collecte_date', 'is_published']
    search_fields = ['title', 'summary', 'content']
    ordering_fields = ['collecte_date', 'created_at', 'collecte_count']
    ordering = ['-collecte_date', '-created_at']
    lookup_field = 'slug'

    def get_queryset(self):
        # Si lecture publique (pas de clé admin/auto-blog fournie) : seulement les publiés
        provided_key = self.request.headers.get('X-Auto-Blog-Key') or self.request.META.get('HTTP_X_AUTO_BLOG_KEY')
        from django.conf import settings
        expected_key = getattr(settings, 'AUTO_BLOG_KEY', None)

        if (provided_key and provided_key == expected_key) or self.request.user.is_staff:
            return AutoBlogPost.objects.all()
        return AutoBlogPost.objects.filter(is_published=True)

    def get_object(self):
        """
        Permet le lookup par 'slug' OU par 'id' (si c'est un entier).
        """
        queryset = self.filter_queryset(self.get_queryset())
        lookup_url_kwarg = self.lookup_url_kwarg or self.lookup_field
        lookup_val = self.kwargs.get(lookup_url_kwarg)

        # Si le lookup est un entier positif, on cherche d'abord par pk
        if lookup_val and lookup_val.isdigit():
            obj = queryset.filter(pk=lookup_val).first()
            if obj:
                self.check_object_permissions(self.request, obj)
                return obj

        # Sinon (ou si non trouvé par id), on utilise le slug
        filter_kwargs = {self.lookup_field: lookup_val}
        obj = queryset.filter(**filter_kwargs).first()
        if not obj:
            from django.http import Http404
            raise Http404(f"No AutoBlogPost matches the given query ({lookup_val}).")

        self.check_object_permissions(self.request, obj)
        return obj
