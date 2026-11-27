from django.core.management import call_command
from django.test import TestCase
from rest_framework import status
from rest_framework.test import APIClient

from api.taxonomy.models import Category, EducationLevel, Skill, SubCategory


class TaxonomySeedAndApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_seed_taxonomy_is_idempotent_and_populates_ranks(self):
        call_command('seed_taxonomy')
        first_counts = (
            EducationLevel.objects.count(),
            Category.objects.count(),
            SubCategory.objects.count(),
            Skill.objects.count(),
        )
        # Relancer une deuxième fois pour vérifier l'idempotence
        call_command('seed_taxonomy')
        second_counts = (
            EducationLevel.objects.count(),
            Category.objects.count(),
            SubCategory.objects.count(),
            Skill.objects.count(),
        )

        self.assertEqual(first_counts, second_counts)
        self.assertEqual(EducationLevel.objects.count(), 7)
        self.assertEqual(
            list(EducationLevel.objects.order_by('rank').values_list('rank', flat=True)),
            [0, 1, 2, 3, 4, 5, 6],
        )
        self.assertGreaterEqual(Category.objects.count(), 6)
        self.assertGreaterEqual(Skill.objects.count(), 20)

    def test_taxonomy_endpoints(self):
        call_command('seed_taxonomy')

        cat_res = self.client.get('/api/taxonomy/categories/')
        self.assertEqual(cat_res.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(cat_res.data), 6)
        self.assertIn('subcategories', cat_res.data[0])

        edu_res = self.client.get('/api/taxonomy/education-levels/')
        self.assertEqual(edu_res.status_code, status.HTTP_200_OK)
        self.assertEqual([item['rank'] for item in edu_res.data], [0, 1, 2, 3, 4, 5, 6])

        skill_res = self.client.get('/api/taxonomy/skills/', {'search': 'SQL'})
        self.assertEqual(skill_res.status_code, status.HTTP_200_OK)
        self.assertTrue(any(s['name'] == 'SQL' for s in skill_res.data))
