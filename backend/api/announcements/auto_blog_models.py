"""
Modèle AutoBlogPost pour la publication automatique des statistiques BurundiFoodPrice
sur le blog de QuickSales.
"""
from django.db import models
from django.utils.text import slugify


class AutoBlogPost(models.Model):
    title = models.CharField(max_length=255, verbose_name="Titre")
    slug = models.SlugField(max_length=255, unique=True, blank=True, verbose_name="Slug")
    category = models.CharField(max_length=100, default='statistiques', verbose_name="Catégorie")
    summary = models.TextField(verbose_name="Résumé")
    content = models.TextField(blank=True, default="", verbose_name="Contenu")
    stats_url = models.URLField(
        default='https://burundi-food-price.vercel.app/statistiques',
        verbose_name="URL des statistiques"
    )
    collecte_date = models.DateField(verbose_name="Date de collecte")
    collecte_count = models.IntegerField(default=0, verbose_name="Nombre de relevés")
    is_published = models.BooleanField(default=True, verbose_name="Publié")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Date de création")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Dernière mise à jour")

    class Meta:
        db_table = 'auto_blog_posts'
        ordering = ['-collecte_date', '-created_at']
        verbose_name = "Article de blog automatique"
        verbose_name_plural = "Articles de blog automatiques"

    def __str__(self):
        return f"{self.title} ({self.collecte_date})"

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.title) or f"statistiques-{self.collecte_date}"
            candidate_slug = base_slug
            counter = 1
            while AutoBlogPost.objects.filter(slug=candidate_slug).exclude(pk=self.pk).exists():
                candidate_slug = f"{base_slug}-{counter}"
                counter += 1
            self.slug = candidate_slug
        super().save(*args, **kwargs)
