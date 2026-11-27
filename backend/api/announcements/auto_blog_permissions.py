from rest_framework import permissions
from django.conf import settings


class HasAutoBlogApiKey(permissions.BasePermission):
    """
    Permission vérifiant le header X-Auto-Blog-Key pour les requêtes d'écriture (POST, PUT, DELETE).
    Permet la lecture publique (GET, HEAD, OPTIONS).
    """

    def has_permission(self, request, view):
        # Lectures publiques
        if request.method in permissions.SAFE_METHODS:
            return True

        # Pour les méthodes d'écriture : valider la clé
        provided_key = request.headers.get('X-Auto-Blog-Key') or request.META.get('HTTP_X_AUTO_BLOG_KEY')
        expected_key = getattr(settings, 'AUTO_BLOG_KEY', None)

        if not expected_key:
            return False

        return provided_key == expected_key
