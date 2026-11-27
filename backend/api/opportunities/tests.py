from django.contrib.auth.models import User
from django.core.management import call_command
from django.test import TestCase
from rest_framework import status
from rest_framework.test import APIClient

from api.opportunities.models import Opportunity, OpportunitySkill
from api.opportunities.services.feed import build_opportunities_feed
from api.opportunities.services.matching import (
    CandidateMatchContext,
    OpportunityMatchContext,
    OpportunitySkillSpec,
    calculate_match_score,
    score_opportunity,
)
from api.profiles.models import CandidateProfile, ProfileSkill, TrainingCertification
from api.taxonomy.models import Category, EducationLevel, Skill, SubCategory


class MatchingAlgorithmUnitTests(TestCase):
    def test_perfect_score_100(self):
        cand = CandidateMatchContext(
            primary_category_id=1,
            subcategory_ids={10},
            education_rank=5,
            skill_proficiencies={100: 4, 101: 3},
            training_category_ids={1},
            training_skill_ids={100},
            trainings_count=1,
        )
        opp = OpportunityMatchContext(
            opportunity_id=1,
            category_id=1,
            subcategory_id=10,
            min_education_rank=4,
            skills=[
                OpportunitySkillSpec(100, 'Prospection', 'required', 2),
                OpportunitySkillSpec(101, 'CRM', 'preferred', 1),
            ],
        )
        result = calculate_match_score(cand, opp)
        self.assertEqual(result['score'], 100)
        self.assertEqual(result['breakdown']['category']['score'], 35.0)
        self.assertEqual(result['breakdown']['education']['score'], 25.0)
        self.assertEqual(result['breakdown']['skills']['score'], 35.0)
        self.assertEqual(result['breakdown']['training']['score'], 5.0)

    def test_education_gap_partial_points(self):
        opp = OpportunityMatchContext(opportunity_id=2, category_id=99, min_education_rank=5)
        self.assertEqual(
            calculate_match_score(CandidateMatchContext(education_rank=4), opp)['breakdown']['education']['score'],
            15.0,
        )
        self.assertEqual(
            calculate_match_score(CandidateMatchContext(education_rank=3), opp)['breakdown']['education']['score'],
            7.0,
        )
        self.assertEqual(
            calculate_match_score(CandidateMatchContext(education_rank=2), opp)['breakdown']['education']['score'],
            0.0,
        )

    def test_required_skills_weighted_higher_than_preferred(self):
        opp = OpportunityMatchContext(
            opportunity_id=3,
            category_id=1,
            min_education_rank=0,
            skills=[
                OpportunitySkillSpec(1, 'RequiredSkill', 'required', 1),  # poids effectif = 2
                OpportunitySkillSpec(2, 'PreferredSkill', 'preferred', 1),  # poids effectif = 1
            ],
        )
        only_required = calculate_match_score(
            CandidateMatchContext(education_rank=0, skill_proficiencies={1: 3}), opp
        )
        only_preferred = calculate_match_score(
            CandidateMatchContext(education_rank=0, skill_proficiencies={2: 3}), opp
        )
        self.assertGreater(
            only_required['breakdown']['skills']['score'],
            only_preferred['breakdown']['skills']['score'],
        )


class OpportunitiesFeedAndApiTests(TestCase):
    def setUp(self):
        call_command('seed_taxonomy')
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='matchuser@quicksales.bi',
            email='matchuser@quicksales.bi',
            password='Password123!',
        )

        self.sales_cat = Category.objects.get(name='Commerce & Vente')
        self.sales_sub = self.sales_cat.subcategories.first()
        self.sales_sub_other = self.sales_cat.subcategories.last()
        self.tech_cat = Category.objects.get(name='Tech & Développement')
        self.finance_cat = Category.objects.get(name='Finance & Administration')

        self.edu_bac3 = EducationLevel.objects.get(rank=5)
        self.edu_bac5 = EducationLevel.objects.get(rank=6)

        self.sales_skills = list(Skill.objects.filter(category=self.sales_cat)[:3])
        self.tech_skill = Skill.objects.filter(category=self.tech_cat).first()

        # Profil candidat : Commerce & Vente, Bac+3, 2 compétences vente, 1 formation vente
        self.profile = CandidateProfile.objects.create(
            user=self.user,
            headline='Commercial Terrain',
            primary_category=self.sales_cat,
            education_level=self.edu_bac3,
        )
        self.profile.subcategories.add(self.sales_sub)
        for sk in self.sales_skills[:2]:
            ProfileSkill.objects.create(profile=self.profile, skill=sk, proficiency=3)
        TrainingCertification.objects.create(
            profile=self.profile,
            title='Bootcamp Vente',
            category=self.sales_cat,
        )

        # Opp 1 : Match parfait -> Recommended (>= 60%)
        self.opp_recommended = Opportunity.objects.create(
            title='Chef de Secteur Commercial',
            description='Pilotage vente terrain',
            category=self.sales_cat,
            subcategory=self.sales_sub,
            min_education_level=self.edu_bac3,
            status='published',
        )
        OpportunitySkill.objects.create(
            opportunity=self.opp_recommended,
            skill=self.sales_skills[0],
            requirement_type='required',
            weight=2,
        )

        # Opp 2 : Même catégorie mais Bac+5 & compétence manquante -> Similar (35-59% / même catégorie)
        self.opp_similar = Opportunity.objects.create(
            title='Directeur Commercial Export',
            description='Gestion comptes stratégiques',
            category=self.sales_cat,
            subcategory=self.sales_sub_other,
            min_education_level=self.edu_bac5,
            status='published',
        )
        OpportunitySkill.objects.create(
            opportunity=self.opp_similar,
            skill=self.sales_skills[2],
            requirement_type='required',
            weight=3,
        )
        OpportunitySkill.objects.create(
            opportunity=self.opp_similar,
            skill=self.tech_skill,
            requirement_type='required',
            weight=3,
        )

        # Opp 3 : Hors domaine complet -> Catalogue uniquement (pas recommended ni similar)
        self.opp_unrelated = Opportunity.objects.create(
            title='Auditeur Financier Senior',
            description='Audit interne et contrôle',
            category=self.finance_cat,
            min_education_level=self.edu_bac5,
            status='published',
        )
        OpportunitySkill.objects.create(
            opportunity=self.opp_unrelated,
            skill=self.tech_skill,
            requirement_type='required',
            weight=3,
        )

    def test_feed_partitioning_without_duplicates(self):
        # Vérification score individuel
        rec_score = score_opportunity(self.profile, self.opp_recommended)['score']
        sim_score = score_opportunity(self.profile, self.opp_similar)['score']
        unr_score = score_opportunity(self.profile, self.opp_unrelated)['score']

        self.assertGreaterEqual(rec_score, 60)
        self.assertLess(sim_score, 60)
        self.assertLess(unr_score, 35)

        feed = build_opportunities_feed(profile=self.profile)
        rec_ids = {e['opportunity'].id for e in feed['recommended']}
        sim_ids = {e['opportunity'].id for e in feed['similar']}
        cat_ids = {e['opportunity'].id for e in feed['catalog']}

        self.assertIn(self.opp_recommended.id, rec_ids)
        self.assertIn(self.opp_similar.id, sim_ids)
        self.assertNotIn(self.opp_unrelated.id, rec_ids)
        self.assertNotIn(self.opp_unrelated.id, sim_ids)
        # Aucun doublon entre recommended et similar
        self.assertEqual(rec_ids & sim_ids, set())
        # Le catalogue contient tout
        self.assertEqual(cat_ids, {self.opp_recommended.id, self.opp_similar.id, self.opp_unrelated.id})

    def test_feed_api_authenticated_and_anonymous(self):
        # Anonyme
        anon_res = self.client.get('/api/opportunities/feed/')
        self.assertEqual(anon_res.status_code, status.HTTP_200_OK)
        self.assertFalse(anon_res.data['has_profile'])
        self.assertEqual(len(anon_res.data['recommended']), 0)
        self.assertEqual(len(anon_res.data['catalog']), 3)

        # Authentifié
        self.client.force_authenticate(user=self.user)
        auth_res = self.client.get('/api/opportunities/feed/')
        self.assertEqual(auth_res.status_code, status.HTTP_200_OK)
        self.assertTrue(auth_res.data['has_profile'])
        self.assertEqual(len(auth_res.data['recommended']), 1)
        self.assertEqual(auth_res.data['recommended'][0]['id'], self.opp_recommended.id)
        self.assertGreaterEqual(auth_res.data['recommended'][0]['match_score'], 60)
        self.assertEqual(len(auth_res.data['similar']), 1)
        self.assertEqual(auth_res.data['similar'][0]['id'], self.opp_similar.id)

    def test_opportunities_catalog_pagination_and_filters(self):
        self.client.force_authenticate(user=self.user)
        res = self.client.get(
            '/api/opportunities/',
            {'category': self.sales_cat.id, 'search': 'Secteur'},
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn('results', res.data)
        self.assertEqual(res.data['count'], 1)
        self.assertEqual(res.data['results'][0]['id'], self.opp_recommended.id)
        self.assertIsNotNone(res.data['results'][0]['match_score'])
