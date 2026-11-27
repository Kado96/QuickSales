from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from api.announcements.auto_blog_models import AutoBlogPost


class AutoBlogApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.valid_key = 'default-dev-secret-key-bfp-2026'
        self.invalid_key = 'wrong-secret-key'

        # Création de quelques articles de test
        self.post1 = AutoBlogPost.objects.create(
            title="Statistiques Marché Bujumbura - 26 Novembre 2026",
            slug="statistiques-marche-bujumbura-26-novembre-2026",
            category="statistiques",
            summary="Synthèse hebdomadaire des prix des denrées alimentaires à Bujumbura.",
            content="Détail complet des prix relevés dans les marchés principaux.",
            stats_url="https://burundi-food-price.vercel.app/statistiques",
            collecte_date="2026-11-26",
            collecte_count=42,
            is_published=True
        )

        self.draft_post = AutoBlogPost.objects.create(
            title="Brouillon non publié",
            slug="brouillon-non-publie",
            category="statistiques",
            summary="Brouillon.",
            content="En cours de rédaction.",
            stats_url="https://burundi-food-price.vercel.app/statistiques",
            collecte_date="2026-11-25",
            collecte_count=10,
            is_published=False
        )

    def test_get_auto_blog_list_public(self):
        """GET /api/auto-blog/ doit renvoyer uniquement les articles publiés"""
        response = self.client.get('/api/auto-blog/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # DRF peut renvoyer une pagination {results: [...]} ou une liste directe [...]
        results = response.data.get('results') if isinstance(response.data, dict) and 'results' in response.data else response.data
        self.assertTrue(len(results) >= 1)
        # Vérifier que le brouillon n'est pas dans la liste publique
        slugs = [item['slug'] for item in results]
        self.assertIn(self.post1.slug, slugs)
        self.assertNotIn(self.draft_post.slug, slugs)

    def test_get_auto_blog_detail_by_slug(self):
        """GET /api/auto-blog/<slug>/ doit renvoyer l'article correspondant"""
        response = self.client.get(f'/api/auto-blog/{self.post1.slug}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['title'], self.post1.title)

    def test_get_auto_blog_detail_by_id(self):
        """GET /api/auto-blog/<id>/ doit aussi fonctionner si l'ID est fourni"""
        response = self.client.get(f'/api/auto-blog/{self.post1.id}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['slug'], self.post1.slug)

    def test_post_auto_blog_without_key_forbidden(self):
        """POST sans la clé doit retourner 401 Unauthorized ou 403 Forbidden"""
        payload = {
            "title": "Nouveau Relevé des Prix",
            "summary": "Résumé automatique",
            "content": "Contenu complet",
            "collecte_date": "2026-11-27",
            "collecte_count": 55,
            "is_published": True
        }
        response = self.client.post('/api/auto-blog/', data=payload, format='json')
        self.assertIn(response.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])

    def test_post_auto_blog_with_invalid_key_forbidden(self):
        """POST avec une clé invalide doit retourner 401 Unauthorized ou 403 Forbidden"""
        payload = {
            "title": "Nouveau Relevé des Prix",
            "summary": "Résumé automatique",
            "content": "Contenu complet",
            "collecte_date": "2026-11-27",
            "collecte_count": 55,
            "is_published": True
        }
        response = self.client.post(
            '/api/auto-blog/',
            data=payload,
            format='json',
            HTTP_X_AUTO_BLOG_KEY=self.invalid_key
        )
        self.assertIn(response.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])

    def test_post_auto_blog_with_valid_key_created(self):
        """POST avec la clé valide doit créer l'article et générer un slug automatique"""
        payload = {
            "title": "Statistiques Quotidiennes - 27 Novembre 2026",
            "summary": "Relevé quotidien des denrées fraîches.",
            "content": "Description complète générée par IA ou script d'agrégation.",
            "stats_url": "https://burundi-food-price.vercel.app/statistiques",
            "collecte_date": "2026-11-27",
            "collecte_count": 88,
            "is_published": True
        }
        response = self.client.post(
            '/api/auto-blog/',
            data=payload,
            format='json',
            HTTP_X_AUTO_BLOG_KEY=self.valid_key
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['title'], payload['title'])
        self.assertTrue(len(response.data['slug']) > 0)
        self.assertEqual(response.data['collecte_count'], 88)

        # Vérifier en BDD
        created = AutoBlogPost.objects.filter(collecte_date="2026-11-27").first()
        self.assertIsNotNone(created)
        self.assertEqual(created.slug, response.data['slug'])
