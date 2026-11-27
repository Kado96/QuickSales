from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models

from api.taxonomy.models import (
    Category,
    EducationLevel,
    Skill,
    SubCategory,
    generate_unique_slug,
)


class Opportunity(models.Model):
    """Opportunité (emploi, mission, stage, freelance) éligible au matching."""

    OPPORTUNITY_TYPE_CHOICES = [
        ('job', 'Emploi'),
        ('internship', 'Stage'),
        ('freelance', 'Freelance / Prestation'),
        ('mission', 'Mission terrain'),
        ('training', 'Formation / Programme'),
    ]

    CONTRACT_TYPE_CHOICES = [
        ('cdi', 'CDI'),
        ('cdd', 'CDD'),
        ('stage', 'Stage'),
        ('freelance', 'Freelance'),
        ('prestation', 'Prestation'),
        ('temps_partiel', 'Temps partiel'),
    ]

    WORK_MODE_CHOICES = [
        ('onsite', 'Présentiel'),
        ('remote', 'Télétravail'),
        ('hybrid', 'Hybride'),
    ]

    STATUS_CHOICES = [
        ('draft', 'Brouillon'),
        ('published', 'Publiée'),
        ('closed', 'Clôturée'),
        ('archived', 'Archivée'),
    ]

    title = models.CharField(max_length=220, verbose_name='Titre')
    slug = models.SlugField(max_length=240, unique=True, blank=True)
    company_name = models.CharField(
        max_length=160,
        blank=True,
        default='',
        verbose_name='Entreprise / Organisation',
    )
    summary = models.TextField(blank=True, default='', verbose_name='Résumé')
    description = models.TextField(verbose_name='Description détaillée')

    opportunity_type = models.CharField(
        max_length=30,
        choices=OPPORTUNITY_TYPE_CHOICES,
        default='job',
    )
    contract_type = models.CharField(
        max_length=30,
        choices=CONTRACT_TYPE_CHOICES,
        default='cdi',
    )
    work_mode = models.CharField(
        max_length=20,
        choices=WORK_MODE_CHOICES,
        default='onsite',
    )
    location = models.CharField(max_length=120, blank=True, default='')

    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name='opportunities',
        verbose_name='Catégorie',
    )
    subcategory = models.ForeignKey(
        SubCategory,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='opportunities',
        verbose_name='Sous-catégorie',
    )
    min_education_level = models.ForeignKey(
        EducationLevel,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='opportunities',
        verbose_name="Niveau d'études minimum",
    )
    min_experience_years = models.PositiveSmallIntegerField(default=0)

    salary_min = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    salary_max = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    currency = models.CharField(max_length=10, default='BIF')

    requires_training_certification = models.BooleanField(default=False)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='published')
    is_featured = models.BooleanField(default=False)
    deadline = models.DateField(null=True, blank=True)

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='created_opportunities',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-is_featured', '-created_at']
        verbose_name = 'Opportunité'
        verbose_name_plural = 'Opportunités'

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, self.title, max_length=240)
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.title} ({self.category.name})'


class OpportunitySkill(models.Model):
    """Compétence associée à une opportunité (obligatoire ou souhaitée)."""

    REQUIREMENT_CHOICES = [
        ('required', 'Obligatoire'),
        ('preferred', 'Souhaitée'),
    ]

    opportunity = models.ForeignKey(
        Opportunity,
        on_delete=models.CASCADE,
        related_name='opportunity_skills',
    )
    skill = models.ForeignKey(
        Skill,
        on_delete=models.CASCADE,
        related_name='opportunity_skills',
    )
    requirement_type = models.CharField(
        max_length=15,
        choices=REQUIREMENT_CHOICES,
        default='required',
    )
    weight = models.PositiveSmallIntegerField(
        default=1,
        validators=[MinValueValidator(1), MaxValueValidator(5)],
    )

    class Meta:
        unique_together = ('opportunity', 'skill')
        ordering = ['requirement_type', '-weight', 'skill__name']
        verbose_name = "Compétence d'opportunité"
        verbose_name_plural = "Compétences d'opportunités"

    def __str__(self):
        return f'{self.opportunity.title} - {self.skill.name} ({self.requirement_type})'
