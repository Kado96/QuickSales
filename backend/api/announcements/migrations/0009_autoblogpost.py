# Generated manually for AutoBlogPost

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("announcements", "0008_alter_announcement_options_alter_comment_options_and_more"),
    ]

    operations = [
        migrations.CreateModel(
            name="AutoBlogPost",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("title", models.CharField(max_length=255, verbose_name="Titre")),
                ("slug", models.SlugField(blank=True, max_length=255, unique=True, verbose_name="Slug")),
                ("category", models.CharField(default="statistiques", max_length=100, verbose_name="Catégorie")),
                ("summary", models.TextField(verbose_name="Résumé")),
                ("content", models.TextField(blank=True, default="", verbose_name="Contenu")),
                (
                    "stats_url",
                    models.URLField(
                        default="https://burundi-food-price.vercel.app/statistiques",
                        verbose_name="URL des statistiques",
                    ),
                ),
                ("collecte_date", models.DateField(verbose_name="Date de collecte")),
                ("collecte_count", models.IntegerField(default=0, verbose_name="Nombre de relevés")),
                ("is_published", models.BooleanField(default=True, verbose_name="Publié")),
                ("created_at", models.DateTimeField(auto_now_add=True, verbose_name="Date de création")),
                ("updated_at", models.DateTimeField(auto_now=True, verbose_name="Dernière mise à jour")),
            ],
            options={
                "verbose_name": "Article de blog automatique",
                "verbose_name_plural": "Articles de blog automatiques",
                "db_table": "auto_blog_posts",
                "ordering": ["-collecte_date", "-created_at"],
            },
        ),
    ]
