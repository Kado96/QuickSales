from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils.text import slugify


def generate_unique_slug(instance, source_value, slug_field='slug', max_length=140):
    """Génère un slug unique pour le modèle donné à partir de source_value."""
    base_slug = slugify(source_value or 'item')[: max_length - 10] or 'item'
    slug = base_slug
    model_cls = instance.__class__
    counter = 1
    while model_cls.objects.filter(**{slug_field: slug}).exclude(pk=instance.pk).exists():
        suffix = f'-{counter}'
        slug = f"{base_slug[: max_length - len(suffix)]}{suffix}"
        counter += 1
    return slug


class Category(models.Model):
    """Catégorie principale de métier / secteur d'opportunité."""

    name = models.CharField(max_length=120, unique=True, verbose_name='Nom (FR)')
    name_en = models.CharField(max_length=120, blank=True, default='', verbose_name='Nom (EN)')
    slug = models.SlugField(max_length=140, unique=True, blank=True)
    description = models.TextField(blank=True, default='')
    icon = models.CharField(max_length=50, blank=True, default='')
    is_active = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['display_order', 'name']
        verbose_name = 'Catégorie'
        verbose_name_plural = 'Catégories'

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class SubCategory(models.Model):
    """Sous-catégorie rattachée à une catégorie principale."""

    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name='subcategories',
        verbose_name='Catégorie',
    )
    name = models.CharField(max_length=120, verbose_name='Nom (FR)')
    name_en = models.CharField(max_length=120, blank=True, default='', verbose_name='Nom (EN)')
    slug = models.SlugField(max_length=140, unique=True, blank=True)
    description = models.TextField(blank=True, default='')
    is_active = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['display_order', 'name']
        unique_together = ('category', 'name')
        verbose_name = 'Sous-catégorie'
        verbose_name_plural = 'Sous-catégories'

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, f'{self.category.name}-{self.name}')
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.category.name} > {self.name}'


class EducationLevel(models.Model):
    """Niveau d'études hiérarchisé (rank 0 à 6) pour comparaison ordinale."""

    name = models.CharField(max_length=120, unique=True, verbose_name='Libellé (FR)')
    name_en = models.CharField(max_length=120, blank=True, default='', verbose_name='Libellé (EN)')
    code = models.SlugField(max_length=50, unique=True)
    rank = models.PositiveSmallIntegerField(
        unique=True,
        validators=[MinValueValidator(0), MaxValueValidator(6)],
        help_text='Rang ordinal de 0 (Aucun) à 6 (Master/Doctorat)',
    )
    description = models.TextField(blank=True, default='')
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['rank']
        verbose_name = "Niveau d'études"
        verbose_name_plural = "Niveaux d'études"

    def save(self, *args, **kwargs):
        if not self.code:
            self.code = generate_unique_slug(self, self.name, slug_field='code', max_length=50)
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.rank} - {self.name}'


class Skill(models.Model):
    """Compétence normalisée utilisable sur les profils et opportunités."""

    name = models.CharField(max_length=120, unique=True, verbose_name='Nom (FR)')
    name_en = models.CharField(max_length=120, blank=True, default='', verbose_name='Nom (EN)')
    slug = models.SlugField(max_length=140, unique=True, blank=True)
    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='skills',
        verbose_name='Catégorie associée',
    )
    description = models.TextField(blank=True, default='')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']
        verbose_name = 'Compétence'
        verbose_name_plural = 'Compétences'

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name
