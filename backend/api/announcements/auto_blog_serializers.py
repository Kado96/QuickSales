from rest_framework import serializers
from .auto_blog_models import AutoBlogPost


class AutoBlogPostSerializer(serializers.ModelSerializer):
    class Meta:
        model = AutoBlogPost
        fields = [
            'id',
            'title',
            'slug',
            'category',
            'summary',
            'content',
            'stats_url',
            'collecte_date',
            'collecte_count',
            'is_published',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def create(self, validated_data):
        # Si le slug n'est pas fourni, le modèle se charge de l'auto-générer
        return super().create(validated_data)
