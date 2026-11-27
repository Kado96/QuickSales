import shutil
import tempfile

from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.test import TestCase, override_settings
from rest_framework import status
from rest_framework.test import APIClient

from api.profiles.models import CandidateProfile, ProfileCV
from api.taxonomy.models import Category, EducationLevel, Skill


class CandidateProfileApiTests(TestCase):
    def setUp(self):
        self.temp_media = tempfile.mkdtemp()
        call_command('seed_taxonomy')
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='candidat@quicksales.bi',
            email='candidat@quicksales.bi',
            password='Password123!',
        )
        self.category = Category.objects.get(name='Commerce & Vente')
        self.education = EducationLevel.objects.get(rank=5)
        self.skill = Skill.objects.filter(category=self.category).first()

    def tearDown(self):
        shutil.rmtree(self.temp_media, ignore_errors=True)

    def test_profile_me_requires_authentication(self):
        res = self.client.get('/api/profile/me/')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_profile_me_get_and_patch(self):
        self.client.force_authenticate(user=self.user)

        get_res = self.client.get('/api/profile/me/')
        self.assertEqual(get_res.status_code, status.HTTP_200_OK)
        self.assertTrue(CandidateProfile.objects.filter(user=self.user).exists())

        sub_ids = list(self.category.subcategories.values_list('id', flat=True)[:1])
        patch_payload = {
            'first_name': 'Jean',
            'last_name': 'Ndayishimiye',
            'headline': 'Commercial Senior B2B',
            'location': 'Bujumbura',
            'primary_category_id': self.category.id,
            'subcategory_ids': sub_ids,
            'education_level_id': self.education.id,
            'years_of_experience': 4,
            'skills': [
                {'skill_id': self.skill.id, 'proficiency': 4, 'years_experience': 3}
            ],
            'trainings': [
                {
                    'title': 'Certification Vente B2B',
                    'institution': 'QuickSales Academy',
                    'category_id': self.category.id,
                    'skill_ids': [self.skill.id],
                }
            ],
        }
        patch_res = self.client.patch('/api/profile/me/', patch_payload, format='json')
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data['headline'], 'Commercial Senior B2B')
        self.assertEqual(patch_res.data['user']['first_name'], 'Jean')
        self.assertEqual(patch_res.data['primary_category'], self.category.id)
        self.assertEqual(patch_res.data['education_level_detail']['rank'], 5)
        self.assertEqual(len(patch_res.data['skills']), 1)
        self.assertEqual(len(patch_res.data['trainings']), 1)

    def test_cv_upload_primary_uniqueness(self):
        with override_settings(MEDIA_ROOT=self.temp_media):
            self.client.force_authenticate(user=self.user)
            cv1 = SimpleUploadedFile('cv1.pdf', b'%PDF-1.4 content 1', content_type='application/pdf')
            cv2 = SimpleUploadedFile('cv2.pdf', b'%PDF-1.4 content 2', content_type='application/pdf')

            res1 = self.client.post(
                '/api/profile/me/cvs/',
                {'title': 'CV Vente', 'file': cv1, 'is_primary': True},
                format='multipart',
            )
            self.assertEqual(res1.status_code, status.HTTP_201_CREATED)

            res2 = self.client.post(
                '/api/profile/me/cvs/',
                {'title': 'CV Data', 'file': cv2, 'is_primary': True},
                format='multipart',
            )
            self.assertEqual(res2.status_code, status.HTTP_201_CREATED)

            primary_cvs = ProfileCV.objects.filter(profile__user=self.user, is_primary=True)
            self.assertEqual(primary_cvs.count(), 1)
            self.assertEqual(primary_cvs.first().title, 'CV Data')
