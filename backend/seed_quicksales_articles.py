import os
import sys
import django
from datetime import date, timedelta

# Setup Django environnement
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'quicksales.settings')
django.setup()

from api.settings.models import SiteSettings
from api.pages.models import TimelineEvent, TeamMember, DiocesePresentation, VisionValue
from api.announcements.models import Announcement
from api.announcements.auto_blog_models import AutoBlogPost

print(">>> Initialisation du peuplement des 30 articles QuickSales...")

articles_data = [
    # Pilier 1: Data Intelligence & Études de Marché
    ("L'importance cruciale de la collecte de données terrain au Burundi", "Comprendre comment des données fiables permettent aux entreprises d'anticiper la demande et d'optimiser leur approvisionnement sur le marché burundais.", "nouvelle"),
    ("Méthodologies d'échantillonnage pour les études quantitatives à Bujumbura", "Guide complet sur la représentativité statistique et la sélection des points de vente dans les provinces du Burundi.", "nouvelle"),
    ("Comment transformer la donnée brute en levier de croissance commerciale", "Les étapes de transformation de relevés d'enquêtes en tableaux de bord stratégiques directement actionnables par les directions générales.", "communique"),
    ("L'impact du digital dans le suivi en temps réel des agents de collecte", "Découvrez nos protocoles de géolocalisation et de synchronisation instantanée pour garantir la véracité des audits terrain.", "nouvelle"),
    ("Baromètre de la consommation des ménages à Bujumbura en 2024", "Analyse sectorielle des priorités d'achat des consommateurs urbains face aux fluctuations de prix des denrées courantes.", "communique"),
    ("Étude de marché sectorielle : les opportunités méconnues de l'agro-alimentaire", "Pourquoi la transformation locale représente un gisement de rentabilité majeur pour les PME burundaises.", "nouvelle"),
    ("La cartographie des prix au Burundi : un outil indispensable pour les marques", "Comment notre veille permanente sur les marchés hebdomadaires permet aux industriels d'ajuster leur positionnement tarifaire.", "communique"),
    ("Audit de satisfaction client : les clés d'une enquête réussie", "Structurer un questionnaire impartial et engager les consommateurs pour identifier les points de friction dans l'expérience produit.", "nouvelle"),

    # Pilier 2: Distribution & Vente Directe
    ("Optimiser sa distribution numérique dans les provinces burundaises", "Stratégies d'acheminement, gestion des grossistes et maillage fin des demi-grossistes à Gitega, Ngozi et Rumonge.", "nouvelle"),
    ("Les secrets d'un réseau de plus de 9 586 points de vente audités", "Retour d'expérience sur la couverture exhaustive des boutiques de quartier et kiosques informels par QuickSales.", "communique"),
    ("Gestion des ruptures de stock en point de vente : solutions pratiques", "Mettre en place des alertes prédictives pour ne plus jamais manquer une vente face à une demande soutenue.", "nouvelle"),
    ("Vente directe (Direct-to-Consumer) : avantages et pièges au Burundi", "Comment contourner les intermédiaires tout en maintenant une logistique agile et des marges préservées.", "nouvelle"),
    ("Animation commerciale et merchandising : attirer le regard en boutique", "L'agencement des rayons, la mise en avant des packagings et les techniques pour maximiser le panier moyen.", "nouvelle"),
    ("Comment bâtir une force de vente motivée et axée sur les objectifs", "Recrutement, formation terrain et systèmes de primes motivants pour les agents commerciaux à fort potentiel.", "nouvelle"),
    ("Distribution des produits de santé : le modèle éprouvé avec DKT Burundi", "Les spécificités de la conformité, de l'information médicale et du respect des canaux officiels d'officine.", "communique"),
    ("La gestion des invendus et retours de marchandises en zone rurale", "Protocoles opérationnels pour limiter les pertes sèches et préserver la rentabilité globale du cycle de distribution.", "nouvelle"),

    # Pilier 3: Marketing & Activation de Marque
    ("Lancement de produit au Burundi : la méthode QuickSales étape par étape", "De l'étude de faisabilité préalable à l'activation terrain massive : la feuille de route du succès commercial.", "nouvelle"),
    ("Cas pratique : L'activation nationale de la marque Mirinda par QuickSales", "Analyse détaillée de la campagne d'envergure menée pour PepsiCo : visibilité, dégustations et essor des parts de marché.", "communique"),
    ("Community Management local : engager la jeunesse burundaise sur les réseaux", "Quels formats, tons et canaux privilégier entre Facebook, TikTok et WhatsApp pour fidéliser sa communauté ?", "nouvelle"),
    ("L'art de l'événementiel d'entreprise : marquer les esprits durablement", "Organiser un séminaire, un salon industriel ou une foire commerciale qui génère des leads qualifiés concrets.", "nouvelle"),
    ("Branding et identité visuelle : adapter son image aux valeurs locales", "Pourquoi une communication trop occidentale échoue et comment ancrer votre marque dans le cœur des Burundais.", "nouvelle"),
    ("Marketing d'influence et micro-influenceurs à Bujumbura", "Collaborer efficacement avec les figures locales sans surpayer vos campagnes de notoriété digitale.", "nouvelle"),
    ("Le packaging, premier vendeur silencieux de votre produit", "Conseils ergonomiques et psychologiques pour concevoir des emballages séduisants et résistants au climat tropical.", "nouvelle"),

    # Pilier 4: Stratégie d'Entreprise, Finance & Cas Pratiques
    ("Partenariat bancaire stratégique : l'accompagnement de la CRDB Bank", "Comment nos données d'inclusion financière ont guidé l'implantation de nouveaux services bancaires de proximité.", "communique"),
    ("Modern Dairy et la valorisation de la filière laitière locale", "Audit d'approvisionnement et structuration de la chaîne de distribution des produits laitiers au Burundi.", "communique"),
    ("Le rôle des ONG dans le renforcement des compétences locales", "Notre collaboration avec PSI Burundi pour la sensibilisation communautaire et le recueil d'impact social.", "communique"),
    ("Comment structurer la trésorerie d'une PME en phase de forte croissance", "Conseils de notre direction financière pour anticiper le besoin en fonds de roulement et sécuriser les investissements.", "nouvelle"),
    ("Éviter les erreurs classiques lors de la création d'entreprise au Burundi", "Guide pratique pour les jeunes entrepreneurs : formalisation, fiscalité, recrutement et choix de ses premiers partenaires.", "nouvelle"),
    ("L'impact de l'intelligence artificielle sur l'analyse de données d'entreprises", "Comment QuickSales intègre les modèles d'IA modernes pour générer des prévisions commerciales ultra-précises.", "nouvelle"),
    ("Perspectives économiques du Burundi : vers une digitalisation accélérée", "Bilan prospectif sur l'essor du mobile money (Lumicash, EcoCash) et son rôle d'accélérateur pour le commerce de détail.", "communique")
]

# Nettoyage des anciens articles
Announcement.objects.all().delete()
AutoBlogPost.objects.all().delete()

base_date = date(2024, 10, 1)

for idx, (title, summary, cat) in enumerate(articles_data, 1):
    event_date = base_date + timedelta(days=idx * 2)
    
    html_content = f"""
    <p class="lead">{summary}</p>
    <h3>1. Les Enjeux et Constats du Marché au Burundi</h3>
    <p>Dans un contexte d'expansion économique, les décisions doivent reposer sur des faits mesurables. QuickSales met à disposition de ses partenaires des audits fiables et exhaustifs.</p>
    
    <h3>2. La Méthodologie et l'Impact QuickSales</h3>
    <p>Grâce à nos superviseurs et à nos 111 agents déployés à travers les provinces, nous garantissons une remontée d'information sans biais et une exécution commerciale d'excellence.</p>
    
    <h3>3. Recommandations et Perspectives</h3>
    <p>Pour bénéficier d'un diagnostic personnalisé ou planifier une campagne d'activation terrain, contactez nos conseillers à info@quicksales.bi.</p>
    """
    
    # Création dans le modèle Announcement (affiché sur /actualites et l'accueil)
    Announcement.objects.create(
        title=title,
        title_fr=title,
        title_en=title,
        content=html_content,
        content_fr=html_content,
        content_en=html_content,
        category=cat,
        priority='normale' if idx > 3 else 'haute',
        event_date=event_date,
        is_active=True,
        language='fr'
    )
    
    # Création dans le modèle AutoBlogPost (affiché sur /blog)
    AutoBlogPost.objects.create(
        title=title,
        category="etudes-marche" if "marché" in title.lower() or "données" in title.lower() else "distribution",
        summary=summary,
        content=html_content,
        stats_url="https://burundi-food-price.vercel.app/statistiques",
        collecte_date=event_date,
        collecte_count=100 + (idx * 25),
        is_published=True
    )

print(f"✅ {len(articles_data)} Articles publiés avec succès dans Announcement ET AutoBlogPost !")
