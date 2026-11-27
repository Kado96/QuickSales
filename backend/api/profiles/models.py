from django.conf import settings
from django.core.validators import FileExtensionValidator
from django.db import models

from api.taxonomy.models import Category, EducationLevel, Skill, SubCategory


class CandidateProfile(models.Model):
    """Profil enrichi d'un candidat utilisé pour le matching d'opportunités."""

    AVAILABILITY_CHOICES = [
        ('immediate', 'Immédiate'),
        ('1_month', 'Sous 1 mois'),
        ('3_months', 'Sous 3 mois'),
        ('freelance', 'Missions / Freelance'),
        ('unavailable', 'Indisponible'),
    ]

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='candidate_profile',
    )
    headline = models.CharField(
        max_length=200,
        blank=True,
        default='',
        verbose_name='Titre professionnel',
    )
    bio = models.TextField(blank=True, default='', verbose_name='Présentation')
    phone = models.CharField(max_length=30, blank=True, default='', verbose_name='Téléphone')
    location = models.CharField(max_length=120, blank=True, default='', verbose_name='Localisation')

    primary_category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='primary_candidates',
        verbose_name='Catégorie principale',
    )
    secondary_categories = models.ManyToManyField(
        Category,
        blank=True,
        related_name='secondary_candidates',
        verbose_name='Catégories secondaires',
    )
    subcategories = models.ManyToManyField(
        SubCategory,
        blank=True,
        related_name='candidates',
        verbose_name='Sous-catégories',
    )

    education_level = models.ForeignKey(
        EducationLevel,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='candidates',
        verbose_name="Niveau d'études",
    )
    field_of_study = models.CharField(
        max_length=150,
        blank=True,
        default='',
        verbose_name="Domaine d'études",
    )
    years_of_experience = models.PositiveSmallIntegerField(
        default=0,
        verbose_name="Années d'expérience",
    )
    availability = models.CharField(
        max_length=30,
        choices=AVAILABILITY_CHOICES,
        default='immediate',
        verbose_name='Disponibilité',
    )
    is_open_to_opportunities = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Profil Candidat'
        verbose_name_plural = 'Profils Candidats'

    def __str__(self):
        return f'Profil de {self.user.username}'

    def completion_percentage(self):
        """Calcule le taux de complétion du profil candidat (0 à 100)."""
        checks = [
            bool(self.headline),
            bool(self.bio),
            bool(self.location),
            bool(self.primary_category_id),
            bool(self.education_level_id),
            self.profile_skills.exists(),
            self.trainings.exists(),
            self.cvs.exists(),
        ]
        completed = sum(1 for item in checks if item)
        return round((completed / len(checks)) * 100)


class ProfileSkill(models.Model):
    """Compétence déclarée par un candidat avec niveau de maîtrise."""

    PROFICIENCY_CHOICES = [
        (1, 'Débutant'),
        (2, 'Intermédiaire'),
        (3, 'Avancé'),
        (4, 'Expert'),
    ]

    profile = models.ForeignKey(
        CandidateProfile,
        on_delete=models.CASCADE,
        related_name='profile_skills',
    )
    skill = models.ForeignKey(
        Skill,
        on_delete=models.CASCADE,
        related_name='candidate_skills',
    )
    proficiency = models.PositiveSmallIntegerField(
        choices=PROFICIENCY_CHOICES,
        default=2,
    )
    years_experience = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('profile', 'skill')
        ordering = ['-proficiency', 'skill__name']
        verbose_name = 'Compétence du profil'
        verbose_name_plural = 'Compétences du profil'

    def __str__(self):
        return f'{self.profile.user.username} - {self.skill.name} ({self.get_proficiency_display()})'


class TrainingCertification(models.Model):
    """Formation ou certification obtenue par un candidat."""

    profile = models.ForeignKey(
        CandidateProfile,
        on_delete=models.CASCADE,
        related_name='trainings',
    )
    title = models.CharField(max_length=200, verbose_name='Intitulé de la formation')
    institution = models.CharField(max_length=200, blank=True, default='', verbose_name='Organisme')
    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='trainings',
    )
    skills = models.ManyToManyField(
        Skill,
        blank=True,
        related_name='trainings',
        verbose_name='Compétences acquises',
    )
    obtained_date = models.DateField(null=True, blank=True)
    expiration_date = models.DateField(null=True, blank=True)
    credential_id = models.CharField(max_length=120, blank=True, default='')
    credential_url = models.URLField(blank=True, default='')
    certificate_file = models.FileField(
        upload_to='profiles/certificates/',
        null=True,
        blank=True,
        validators=[FileExtensionValidator(allowed_extensions=['pdf', 'jpg', 'jpeg', 'png'])],
    )
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-obtained_date', '-created_at']
        verbose_name = 'Formation / Certification'
        verbose_name_plural = 'Formations / Certifications'

    def __str__(self):
        return f'{self.title} ({self.profile.user.username})'


class ProfileCV(models.Model):
    """CV téléversé par un candidat."""

    profile = models.ForeignKey(
        CandidateProfile,
        on_delete=models.CASCADE,
        related_name='cvs',
    )
    title = models.CharField(max_length=150, default='Mon CV')
    file = models.FileField(
        upload_to='profiles/cvs/',
        validators=[FileExtensionValidator(allowed_extensions=['pdf', 'doc', 'docx'])],
    )
    is_primary = models.BooleanField(default=False)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-is_primary', '-uploaded_at']
        verbose_name = 'CV du profil'
        verbose_name_plural = 'CVs du profil'

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        if self.is_primary:
            ProfileCV.objects.filter(profile=self.profile).exclude(pk=self.pk).update(
                is_primary=False
            )

    def __str__(self):
        return f'{self.title} ({self.profile.user.username})'
