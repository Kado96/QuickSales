from django.db import transaction
from django.http import QueryDict
from rest_framework import serializers

from api.taxonomy.models import Category, EducationLevel, Skill, SubCategory
from api.taxonomy.serializers import (
    CategorySerializer,
    EducationLevelSerializer,
    SkillSerializer,
    SubCategorySerializer,
)
from .models import CandidateProfile, ProfileCV, ProfileSkill, TrainingCertification

MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024  # 5 Mo


def _validate_file_size(value):
    if value and getattr(value, 'size', 0) > MAX_UPLOAD_SIZE_BYTES:
        raise serializers.ValidationError('La taille maximale autorisée du fichier est de 5 Mo.')
    return value


class ProfileSkillSerializer(serializers.ModelSerializer):
    skill_detail = SkillSerializer(source='skill', read_only=True)
    skill_name = serializers.CharField(source='skill.name', read_only=True)
    proficiency_label = serializers.CharField(source='get_proficiency_display', read_only=True)

    class Meta:
        model = ProfileSkill
        fields = [
            'id',
            'skill',
            'skill_name',
            'skill_detail',
            'proficiency',
            'proficiency_label',
            'years_experience',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']


class TrainingCertificationSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True, default=None)
    skills_detail = SkillSerializer(source='skills', many=True, read_only=True)
    certificate_file_url = serializers.SerializerMethodField()

    class Meta:
        model = TrainingCertification
        fields = [
            'id',
            'title',
            'institution',
            'category',
            'category_name',
            'skills',
            'skills_detail',
            'obtained_date',
            'expiration_date',
            'credential_id',
            'credential_url',
            'certificate_file',
            'certificate_file_url',
            'is_verified',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'is_verified', 'created_at', 'updated_at']

    def validate_certificate_file(self, value):
        return _validate_file_size(value)

    def get_certificate_file_url(self, obj):
        if not obj.certificate_file:
            return None
        request = self.context.get('request')
        if request:
            return request.build_absolute_uri(obj.certificate_file.url)
        return obj.certificate_file.url


class ProfileCVSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = ProfileCV
        fields = ['id', 'title', 'file', 'file_url', 'is_primary', 'uploaded_at']
        read_only_fields = ['id', 'uploaded_at']

    def validate_file(self, value):
        return _validate_file_size(value)

    def get_file_url(self, obj):
        if not obj.file:
            return None
        request = self.context.get('request')
        if request:
            return request.build_absolute_uri(obj.file.url)
        return obj.file.url


class ProfileSkillInputSerializer(serializers.Serializer):
    skill = serializers.PrimaryKeyRelatedField(queryset=Skill.objects.filter(is_active=True))
    proficiency = serializers.IntegerField(min_value=1, max_value=4, default=2)
    years_experience = serializers.IntegerField(min_value=0, max_value=60, default=0)


class TrainingInputSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=200)
    institution = serializers.CharField(max_length=200, required=False, allow_blank=True, default='')
    category = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.filter(is_active=True),
        required=False,
        allow_null=True,
        default=None,
    )
    skills = serializers.PrimaryKeyRelatedField(
        queryset=Skill.objects.filter(is_active=True),
        many=True,
        required=False,
        default=list,
    )
    obtained_date = serializers.DateField(required=False, allow_null=True, default=None)
    expiration_date = serializers.DateField(required=False, allow_null=True, default=None)
    credential_id = serializers.CharField(max_length=120, required=False, allow_blank=True, default='')
    credential_url = serializers.URLField(required=False, allow_blank=True, default='')


class CandidateProfileSerializer(serializers.ModelSerializer):
    user = serializers.SerializerMethodField()
    first_name = serializers.CharField(write_only=True, required=False, allow_blank=True)
    last_name = serializers.CharField(write_only=True, required=False, allow_blank=True)

    primary_category_detail = CategorySerializer(source='primary_category', read_only=True)
    secondary_categories_detail = CategorySerializer(
        source='secondary_categories', many=True, read_only=True
    )
    subcategories_detail = SubCategorySerializer(source='subcategories', many=True, read_only=True)
    education_level_detail = EducationLevelSerializer(source='education_level', read_only=True)

    skills = ProfileSkillSerializer(source='profile_skills', many=True, read_only=True)
    trainings = TrainingCertificationSerializer(many=True, read_only=True)
    cvs = ProfileCVSerializer(many=True, read_only=True)
    completion_percentage = serializers.SerializerMethodField()

    # Champs optionnels de mise à jour groupée
    skills_input = ProfileSkillInputSerializer(many=True, write_only=True, required=False)
    trainings_input = TrainingInputSerializer(many=True, write_only=True, required=False)

    class Meta:
        model = CandidateProfile
        fields = [
            'id',
            'user',
            'first_name',
            'last_name',
            'headline',
            'bio',
            'phone',
            'location',
            'primary_category',
            'primary_category_detail',
            'secondary_categories',
            'secondary_categories_detail',
            'subcategories',
            'subcategories_detail',
            'education_level',
            'education_level_detail',
            'field_of_study',
            'years_of_experience',
            'availability',
            'is_open_to_opportunities',
            'skills',
            'skills_input',
            'trainings',
            'trainings_input',
            'cvs',
            'completion_percentage',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def to_internal_value(self, data):
        """Accepte aussi les alias *_id / *_ids / skills / trainings en PATCH."""
        alias_map = {
            'primary_category_id': 'primary_category',
            'education_level_id': 'education_level',
            'secondary_category_ids': 'secondary_categories',
            'subcategory_ids': 'subcategories',
        }
        if isinstance(data, QueryDict):
            mutable = QueryDict('', mutable=True)
            for key in data.keys():
                target = alias_map.get(key, key)
                mutable.setlist(target, data.getlist(key))
        else:
            mutable = dict(data)
            for alias, target in alias_map.items():
                if alias in mutable and target not in mutable:
                    mutable[target] = mutable.pop(alias)

        if 'skills' in mutable and 'skills_input' not in mutable:
            raw_skills = mutable.pop('skills')
            if isinstance(raw_skills, list):
                normalized = []
                for item in raw_skills:
                    if isinstance(item, dict):
                        entry = dict(item)
                        if 'skill_id' in entry and 'skill' not in entry:
                            entry['skill'] = entry.pop('skill_id')
                        normalized.append(entry)
                    elif isinstance(item, int):
                        normalized.append({'skill': item})
                mutable['skills_input'] = normalized

        if 'trainings' in mutable and 'trainings_input' not in mutable:
            raw_trainings = mutable.pop('trainings')
            if isinstance(raw_trainings, list):
                normalized_tr = []
                for item in raw_trainings:
                    if isinstance(item, dict):
                        entry = dict(item)
                        if 'category_id' in entry and 'category' not in entry:
                            entry['category'] = entry.pop('category_id')
                        if 'skill_ids' in entry and 'skills' not in entry:
                            entry['skills'] = entry.pop('skill_ids')
                        normalized_tr.append(entry)
                mutable['trainings_input'] = normalized_tr

        return super().to_internal_value(mutable)

    def get_user(self, obj):
        return {
            'id': obj.user.id,
            'username': obj.user.username,
            'first_name': obj.user.first_name or '',
            'last_name': obj.user.last_name or '',
            'email': obj.user.email or '',
        }

    def get_completion_percentage(self, obj):
        return obj.completion_percentage()

    @transaction.atomic
    def update(self, instance, validated_data):
        first_name = validated_data.pop('first_name', None)
        last_name = validated_data.pop('last_name', None)
        skills_input = validated_data.pop('skills_input', None)
        trainings_input = validated_data.pop('trainings_input', None)
        secondary_categories = validated_data.pop('secondary_categories', None)
        subcategories = validated_data.pop('subcategories', None)

        if first_name is not None or last_name is not None:
            user = instance.user
            if first_name is not None:
                user.first_name = first_name
            if last_name is not None:
                user.last_name = last_name
            user.save(update_fields=['first_name', 'last_name'])

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if secondary_categories is not None:
            instance.secondary_categories.set(secondary_categories)

        if subcategories is not None:
            instance.subcategories.set(subcategories)

        if skills_input is not None:
            instance.profile_skills.all().delete()
            seen_skills = set()
            to_create = []
            for item in skills_input:
                skill_obj = item['skill']
                if skill_obj.id in seen_skills:
                    continue
                seen_skills.add(skill_obj.id)
                to_create.append(
                    ProfileSkill(
                        profile=instance,
                        skill=skill_obj,
                        proficiency=item.get('proficiency', 2),
                        years_experience=item.get('years_experience', 0),
                    )
                )
            if to_create:
                ProfileSkill.objects.bulk_create(to_create)

        if trainings_input is not None:
            instance.trainings.all().delete()
            for item in trainings_input:
                training_skills = item.pop('skills', [])
                training = TrainingCertification.objects.create(profile=instance, **item)
                if training_skills:
                    training.skills.set(training_skills)

        return instance
