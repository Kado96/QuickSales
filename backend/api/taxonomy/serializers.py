from rest_framework import serializers

from .models import Category, EducationLevel, Skill, SubCategory


class SubCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = SubCategory
        fields = [
            'id',
            'category',
            'name',
            'name_en',
            'slug',
            'description',
            'is_active',
            'display_order',
        ]


class CategorySerializer(serializers.ModelSerializer):
    subcategories = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = [
            'id',
            'name',
            'name_en',
            'slug',
            'description',
            'icon',
            'is_active',
            'display_order',
            'subcategories',
        ]

    def get_subcategories(self, obj):
        qs = obj.subcategories.filter(is_active=True).order_by('display_order', 'name')
        return SubCategorySerializer(qs, many=True).data


class EducationLevelSerializer(serializers.ModelSerializer):
    class Meta:
        model = EducationLevel
        fields = [
            'id',
            'name',
            'name_en',
            'code',
            'rank',
            'description',
            'is_active',
        ]


class SkillSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True, default=None)

    class Meta:
        model = Skill
        fields = [
            'id',
            'name',
            'name_en',
            'slug',
            'category',
            'category_name',
            'description',
            'is_active',
        ]
