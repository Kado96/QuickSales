from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    CandidateProfileMeView,
    ProfileCVViewSet,
    ProfileSkillViewSet,
    TrainingCertificationViewSet,
)

router = DefaultRouter()
router.register(r'me/skills', ProfileSkillViewSet, basename='profile-me-skills')
router.register(r'me/trainings', TrainingCertificationViewSet, basename='profile-me-trainings')
router.register(r'me/cvs', ProfileCVViewSet, basename='profile-me-cvs')

urlpatterns = [
    path('me/', CandidateProfileMeView.as_view(), name='profile-me'),
    path('', include(router.urls)),
]
