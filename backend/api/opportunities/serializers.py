from django.db import transaction
from rest_framework import serializers

from api.taxonomy.models import Skill
from api.taxonomy.serializers import (
    CategorySerializer,
    EducationLevelSerializer,
    SubCategorySerializer,
)
from .models import Opportunity, OpportunitySkill
from .services.matching import build_opportunity_context, calculate_match_score


class OpportunitySkillSerializer(serializers.ModelSerializer):
    skill_name = serializers.CharField(source='skill.name', read_only=True)
    skill_slug = serializers.CharField(source='skill.slug', read_only=True)
    requirement_label = serializers.CharField(
        source='get_requirement_type_display', read_only=True
    )

    class Meta:
        model = OpportunitySkill
        fields = [
            'id',
            'skill',
            'skill_name',
            'skill_slug',
            'requirement_type',
            'requirement_label',
            'weight',
        ]


class OpportunitySkillWriteSerializer(serializers.Serializer):
    skill = serializers.PrimaryKeyRelatedField(queryset=Skill.objects.all())
    requirement_type = serializers.ChoiceField(
        choices=['required', 'preferred'], default='required'
    )
    weight = serializers.IntegerField(min_value=1, max_value=5, default=1)


class OpportunitySerializer(serializers.ModelSerializer):
    category_detail = CategorySerializer(source='category', read_only=True)
    subcategory_detail = SubCategorySerializer(source='subcategory', read_only=True)
    min_education_level_detail = EducationLevelSerializer(
        source='min_education_level', read_only=True
    )
    opportunity_type_label = serializers.CharField(
        source='get_opportunity_type_display', read_only=True
    )
    contract_type_label = serializers.CharField(
        source='get_contract_type_display', read_only=True
    )
    work_mode_label = serializers.CharField(source='get_work_mode_display', read_only=True)
    skills = OpportunitySkillSerializer(source='opportunity_skills', many=True, read_only=True)
    skills_input = OpportunitySkillWriteSerializer(many=True, write_only=True, required=False)

    match_score = serializers.SerializerMethodField()
    match_breakdown = serializers.SerializerMethodField()

    class Meta:
        model = Opportunity
        fields = [
            'id',
            'title',
            'slug',
            'company_name',
            'summary',
            'description',
            'opportunity_type',
            'opportunity_type_label',
            'contract_type',
            'contract_type_label',
            'work_mode',
            'work_mode_label',
            'location',
            'category',
            'category_detail',
            'subcategory',
            'subcategory_detail',
            'min_education_level',
            'min_education_level_detail',
            'min_experience_years',
            'salary_min',
            'salary_max',
            'currency',
            'requires_training_certification',
            'status',
            'is_featured',
            'deadline',
            'skills',
            'skills_input',
            'match_score',
            'match_breakdown',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'slug', 'created_at', 'updated_at']

    def _get_match_result(self, obj):
        precomputed = self.context.get('precomputed_matches')
        if precomputed is not None and obj.id in precomputed:
            return precomputed[obj.id]

        cand_ctx = self.context.get('candidate_context')
        if cand_ctx is None:
            return None

        cache_dict = self.context.setdefault('_match_cache', {})
        if obj.id not in cache_dict:
            cache_dict[obj.id] = calculate_match_score(
                cand_ctx, build_opportunity_context(obj)
            )
        return cache_dict[obj.id]

    def get_match_score(self, obj):
        match = self._get_match_result(obj)
        return match['score'] if match is not None else None

    def get_match_breakdown(self, obj):
        match = self._get_match_result(obj)
        return match['breakdown'] if match is not None else None

    @transaction.atomic
    def create(self, validated_data):
        skills_data = validated_data.pop('skills_input', [])
        opportunity = Opportunity.objects.create(**validated_data)
        self._sync_skills(opportunity, skills_data)
        return opportunity

    @transaction.atomic
    def update(self, instance, validated_data):
        skills_data = validated_data.pop('skills_input', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if skills_data is not None:
            instance.opportunity_skills.all().delete()
            self._sync_skills(instance, skills_data)
        return instance

    @staticmethod
    def _sync_skills(opportunity, skills_data):
        seen = set()
        rows = []
        for item in skills_data:
            skill_obj = item['skill']
            if skill_obj.id in seen:
                continue
            seen.add(skill_obj.id)
            rows.append(
                OpportunitySkill(
                    opportunity=opportunity,
                    skill=skill_obj,
                    requirement_type=item.get('requirement_type', 'required'),
                    weight=item.get('weight', 1),
                )
            )
        if rows:
            OpportunitySkill.objects.bulk_create(rows)
