from django.contrib import admin

from .models import CandidateProfile, ProfileCV, ProfileSkill, TrainingCertification


class ProfileSkillInline(admin.TabularInline):
    model = ProfileSkill
    extra = 0


class TrainingCertificationInline(admin.TabularInline):
    model = TrainingCertification
    extra = 0


class ProfileCVInline(admin.TabularInline):
    model = ProfileCV
    extra = 0


@admin.register(CandidateProfile)
class CandidateProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'headline', 'primary_category', 'education_level', 'availability')
    list_filter = ('primary_category', 'education_level', 'availability')
    search_fields = ('user__username', 'user__email', 'headline', 'location')
    inlines = [ProfileSkillInline, TrainingCertificationInline, ProfileCVInline]
