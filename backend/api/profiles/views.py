from rest_framework import parsers, permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import CandidateProfile, ProfileCV, ProfileSkill, TrainingCertification
from .serializers import (
    CandidateProfileSerializer,
    ProfileCVSerializer,
    ProfileSkillSerializer,
    TrainingCertificationSerializer,
)


def get_or_create_candidate_profile(user):
    """Récupère ou crée le profil candidat préchargé pour l'utilisateur connecté."""
    profile, _ = CandidateProfile.objects.get_or_create(user=user)
    return (
        CandidateProfile.objects.select_related(
            'user',
            'primary_category',
            'education_level',
        )
        .prefetch_related(
            'secondary_categories__subcategories',
            'primary_category__subcategories',
            'subcategories',
            'profile_skills__skill__category',
            'trainings__category',
            'trainings__skills',
            'cvs',
        )
        .get(pk=profile.pk)
    )


class CandidateProfileMeView(APIView):
    """
    GET /api/profile/me/ : Récupère le profil enrichi du candidat connecté.
    PATCH /api/profile/me/ : Met à jour partiellement le profil candidat.
    """

    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [parsers.JSONParser, parsers.FormParser, parsers.MultiPartParser]

    def get(self, request):
        profile = get_or_create_candidate_profile(request.user)
        serializer = CandidateProfileSerializer(profile, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    def patch(self, request):
        profile = get_or_create_candidate_profile(request.user)
        serializer = CandidateProfileSerializer(
            profile,
            data=request.data,
            partial=True,
            context={'request': request},
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        refreshed = get_or_create_candidate_profile(request.user)
        return Response(
            CandidateProfileSerializer(refreshed, context={'request': request}).data,
            status=status.HTTP_200_OK,
        )


class ProfileScopedModelViewSet(viewsets.ModelViewSet):
    """Base ViewSet restreinte aux éléments appartenant au profil du user connecté."""

    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None

    def get_profile(self):
        profile, _ = CandidateProfile.objects.get_or_create(user=self.request.user)
        return profile

    def perform_create(self, serializer):
        serializer.save(profile=self.get_profile())


class ProfileSkillViewSet(ProfileScopedModelViewSet):
    serializer_class = ProfileSkillSerializer

    def get_queryset(self):
        return ProfileSkill.objects.filter(profile=self.get_profile()).select_related(
            'skill', 'skill__category'
        )


class TrainingCertificationViewSet(ProfileScopedModelViewSet):
    serializer_class = TrainingCertificationSerializer
    parser_classes = [parsers.JSONParser, parsers.MultiPartParser, parsers.FormParser]

    def get_queryset(self):
        return (
            TrainingCertification.objects.filter(profile=self.get_profile())
            .select_related('category')
            .prefetch_related('skills')
        )


class ProfileCVViewSet(ProfileScopedModelViewSet):
    serializer_class = ProfileCVSerializer
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]

    def get_queryset(self):
        return ProfileCV.objects.filter(profile=self.get_profile())
