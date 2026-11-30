import os
import sys
import django

# Setup Django environnement
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'quicksales.settings')
django.setup()

from api.settings.models import SiteSettings
from api.pages.models import TimelineEvent, TeamMember, DiocesePresentation, VisionValue
from api.announcements.auto_blog_models import AutoBlogPost
from django.utils.text import slugify

print(">>> Initialisation du peuplement des donnees QuickSales...")

# 1. Configuration SiteSettings
settings, _ = SiteSettings.objects.get_or_create(pk=1)
settings.site_name = "Quick Sales"
settings.description = "Entreprise leader en Collecte de Données, Études de Marché, Marketing & Distribution au Burundi."
settings.contact_email = "info@quicksales.bi"
settings.contact_phone = "+257 22 23 45 67"
settings.contact_address = "Bujumbura, Burundi"

settings.hero_title_fr = "Avec nous, un autre pas"
settings.hero_subtitle_fr = "DATA • MARKETING • DISTRIBUTION • ÉTUDES DE MARCHÉ"
settings.about_title_fr = "Qui sommes-nous ?"
settings.about_content_fr = (
    "Quick Sales est une entreprise spécialisée dans la collecte, l'analyse et la gestion "
    "de données pour divers partenaires, allant des petites entreprises locales aux grandes multinationales. "
    "Nous transformons les données brutes en informations précieuses qui renforcent la prise de décision "
    "et stimulent une croissance durable."
)

# Chiffres clés
settings.stat_years = "2019"
settings.stat_years_label_fr = "Année de fondation"
settings.stat_emissions = "111+"
settings.stat_emissions_label_fr = "Agents formés & mobilisés"
settings.stat_audience = "9 586+"
settings.stat_audience_label_fr = "Points de vente audités"
settings.stat_languages = "9+"
settings.stat_languages_label_fr = "Projets majeurs réalisés"

settings.save()
print("✅ SiteSettings mis a jour avec succes.")

# 2. Timeline / Chronologie
TimelineEvent.objects.all().delete()
events_data = [
    {
        "year": "2019",
        "title_fr": "Création & Premiers Partenariats",
        "description_fr": "Fondation officielle de Quick Sales. Premiers déploiements d'enquêtes terrain et signatures de partenariats majeurs avec BESTA FOOD et PSI Burundi.",
        "order": 1
    },
    {
        "year": "2020",
        "title_fr": "Expansion Multisectorielle",
        "description_fr": "Diversification dans l'agro-alimentaire et l'industrie avec SCHECPOM, MOLAPLUS, ECOSI et AKEZAMUTIMA. Renforcement des capacités logistiques et digitales.",
        "order": 2
    },
    {
        "year": "2021",
        "title_fr": "Structuration Technologique",
        "description_fr": "Modernisation des processus de collecte mobile en temps réel et automatisation du contrôle qualité des audits de points de vente.",
        "order": 3
    },
    {
        "year": "2023",
        "title_fr": "Partenariat d'Envergure DKT International",
        "description_fr": "Déploiement national d'enquêtes de distribution, cartographie d'officines et sensibilisation à travers les différentes provinces du Burundi.",
        "order": 4
    },
    {
        "year": "2024",
        "title_fr": "Partenariats Stratégiques PepsiCo & CRDB Bank",
        "description_fr": "Campagnes d'activation nationales (Mirinda/PepsiCo), audits bancaires et couverture record dépassant 9 586 points de vente et 111 agents de terrain.",
        "order": 5
    }
]

for ev in events_data:
    TimelineEvent.objects.create(**ev)
print(f"✅ {len(events_data)} Jalons chronologiques crees.")

# 3. Equipe QuickSales
TeamMember.objects.all().delete()
team_data = [
    {
        "name": "SINZINKAYO Fleury Martin",
        "role_fr": "Co-fondateur & Directeur Général",
        "description_fr": "Supervise la vision stratégique et les relations institutionnelles. A dirigé avec succès la campagne nationale de lancement Mirinda/PepsiCo.",
        "order": 1
    },
    {
        "name": "ISHIMWE Benitha",
        "role_fr": "Directrice Générale / Administrative",
        "description_fr": "Gère le pilotage organisationnel, la gouvernance opérationnelle et le grand compte CRDB Bank.",
        "order": 2
    },
    {
        "name": "GATURAGI Jean Claude",
        "role_fr": "Responsable Financier",
        "description_fr": "Expert en gestion budgétaire et conformité. Responsable de la gestion financière des contrats DKT Burundi et Modern Dairy.",
        "order": 3
    },
    {
        "name": "KANDEKE Donald",
        "role_fr": "Ingénieur des Données / Directeur Technique",
        "description_fr": "Conçoit l'architecture d'analyse quantitative, les pipelines de traitement et les modèles décisionnels de nos partenaires.",
        "order": 4
    },
    {
        "name": "NDAYISENGA Arnaud",
        "role_fr": "Responsable des Opérations",
        "description_fr": "Coordination logistique de plus de 100 agents de collecte. Pilote des campagnes d'envergure nationale pour PSI Burundi.",
        "order": 5
    },
    {
        "name": "MUTASHA Juste",
        "role_fr": "Community Manager & Activation",
        "description_fr": "Stratégie de communication digitale, activation terrain et notoriété de marque sur les réseaux sociaux.",
        "order": 6
    }
]

for tm in team_data:
    TeamMember.objects.create(**tm)
print(f"✅ {len(team_data)} Membres de l'equipe dirigeants crees.")

# 4. Valeurs d'entreprise
VisionValue.objects.all().delete()
values_data = [
    {
        "icon": "Sparkles",
        "title_fr": "Créativité",
        "description_fr": "Concevoir des approches innovantes de collecte et de modélisation pour révéler les opportunités cachées du marché.",
        "order": 1
    },
    {
        "icon": "Target",
        "title_fr": "Engagement",
        "description_fr": "Une rigueur absolue sur le terrain pour garantir la fiabilité et l'intégrité de chaque indicateur collecté.",
        "order": 2
    },
    {
        "icon": "ShieldCheck",
        "title_fr": "Confiance",
        "description_fr": "Une relation transparente et pérenne avec nos partenaires locaux, PME et multinationales.",
        "order": 3
    },
    {
        "icon": "Heart",
        "title_fr": "Passion",
        "description_fr": "Une énergie inaltérable déployée par nos équipes pour propulser l'activité de nos clients.",
        "order": 4
    }
]

for val in values_data:
    VisionValue.objects.create(**val)
print(f"✅ {len(values_data)} Valeurs fondamentales enregistrees.")

# 5. Injection de 30 Articles de Blog Professionnels SEO
articles_data = [
    # Pilier 1: Data Intelligence & Études de Marché
    ("L'importance cruciale de la collecte de données terrain au Burundi", "Comprendre comment des données fiables permettent aux entreprises d'anticiper la demande et d'optimiser leur approvisionnement sur le marché burundais."),
    ("Méthodologies d'échantillonnage pour les études quantitatives à Bujumbura", "Guide complet sur la représentativité statistique et la sélection des points de vente dans les provinces du Burundi."),
    ("Comment transformer la donnée brute en levier de croissance commerciale", "Les étapes de transformation de relevés d'enquêtes en tableaux de bord stratégiques directement actionnables par les directions générales."),
    ("L'impact du digital dans le suivi en temps réel des agents de collecte", "Découvrez nos protocoles de géolocalisation et de synchronisation instantanée pour garantir la véracité des audits terrain."),
    ("Baromètre de la consommation des ménages à Bujumbura en 2024", "Analyse sectorielle des priorités d'achat des consommateurs urbains face aux fluctuations de prix des denrées courantes."),
    ("Étude de marché sectorielle : les opportunités méconnues de l'agro-alimentaire", "Pourquoi la transformation locale représente un gisement de rentabilité majeur pour les PME burundaises."),
    ("La cartographie des prix au Burundi : un outil indispensable pour les marques", "Comment notre veille permanente sur les marchés hebdomadaires permet aux industriels d'ajuster leur positionnement tarifaire."),
    ("Audit de satisfaction client : les clés d'une enquête réussie", "Structurer un questionnaire impartial et engager les consommateurs pour identifier les points de friction dans l'expérience produit."),

    # Pilier 2: Distribution & Vente Directe
    ("Optimiser sa distribution numérique dans les provinces burundaises", "Stratégies d'acheminement, gestion des grossistes et maillage fin des demi-grossistes à Gitega, Ngozi et Rumonge."),
    ("Les secrets d'un réseau de plus de 9 586 points de vente audités", "Retour d'expérience sur la couverture exhaustive des boutiques de quartier et kiosques informels par QuickSales."),
    ("Gestion des ruptures de stock en point de vente : solutions pratiques", "Mettre en place des alertes prédictives pour ne plus jamais manquer une vente face à une demande soutenue."),
    ("Vente directe (Direct-to-Consumer) : avantages et pièges au Burundi", "Comment contourner les intermédiaires tout en maintenant une logistique agile et des marges préservées."),
    ("Animation commerciale et merchandising : attirer le regard en boutique", "L'agencement des rayons, la mise en avant des packagings et les techniques pour maximiser le panier moyen."),
    ("Comment bâtir une force de vente motivée et axée sur les objectifs", "Recrutement, formation terrain et systèmes de primes motivants pour les agents commerciaux à fort potentiel."),
    ("Distribution des produits de santé : le modèle éprouvé avec DKT Burundi", "Les spécificités de la conformité, de l'information médicale et du respect des canaux officiels d'officine."),
    ("La gestion des invendus et retours de marchandises en zone rurale", "Protocoles opérationnels pour limiter les pertes sèches et préserver la rentabilité globale du cycle de distribution."),

    # Pilier 3: Marketing & Activation de Marque
    ("Lancement de produit au Burundi : la méthode QuickSales étape par étape", "De l'étude de faisabilité préalable à l'activation terrain massive : la feuille de route du succès commercial."),
    ("Cas pratique : L'activation nationale de la marque Mirinda par QuickSales", "Analyse détaillée de la campagne d'envergure menée pour PepsiCo : visibilité, dégustations et essor des parts de marché."),
    ("Community Management local : engager la jeunesse burundaise sur les réseaux", "Quels formats, tons et canaux privilégier entre Facebook, TikTok et WhatsApp pour fidéliser sa communauté ?"),
    ("L'art de l'événementiel d'entreprise : marquer les esprits durablement", "Organiser un séminaire, un salon industriel ou une foire commerciale qui génère des leads qualifiés concrets."),
    ("Branding et identité visuelle : adapter son image aux valeurs locales", "Pourquoi une communication trop occidentale échoue et comment ancrer votre marque dans le cœur des Burundais."),
    ("Marketing d'influence et micro-influenceurs à Bujumbura", "Collaborer efficacement avec les figures locales sans surpayer vos campagnes de notoriété digitale."),
    ("Le packaging, premier vendeur silencieux de votre produit", "Conseils ergonomiques et psychologiques pour concevoir des emballages séduisants et résistants au climat tropical."),

    # Pilier 4: Stratégie d'Entreprise, Finance & Cas Pratiques
    ("Partenariat bancaire stratégique : l'accompagnement de la CRDB Bank", "Comment nos données d'inclusion financière ont guidé l'implantation de nouveaux services bancaires de proximité."),
    ("Modern Dairy et la valorisation de la filière laitière locale", "Audit d'approvisionnement et structuration de la chaîne de distribution des produits laitiers au Burundi."),
    ("Le rôle des ONG dans le renforcement des compétences locales", "Notre collaboration avec PSI Burundi pour la sensibilisation communautaire et le recueil d'impact social."),
    ("Comment structurer la trésorerie d'une PME en phase de forte croissance", "Conseils de notre direction financière pour anticiper le besoin en fonds de roulement et sécuriser les investissements."),
    ("Éviter les erreurs classiques lors de la création d'entreprise au Burundi", "Guide pratique pour les jeunes entrepreneurs : formalisation, fiscalité, recrutement et choix de ses premiers partenaires."),
    ("L'impact de l'intelligence artificielle sur l'analyse de données d'entreprises", "Comment QuickSales intègre les modèles d'IA modernes pour générer des prévisions commerciales ultra-précises."),
    ("Perspectives économiques du Burundi : vers une digitalisation accélérée", "Bilan prospectif sur l'essor du mobile money (Lumicash, EcoCash) et son rôle d'accélérateur pour le commerce de détail.")
]

AutoBlogPost.objects.all().delete()

for idx, (title, excerpt) in enumerate(articles_data, 1):
    content = f"""
    <h2>Introduction</h2>
    <p>{excerpt}</p>
    <p>Dans un écosystème économique en pleine mutation, les entreprises opérant au Burundi doivent s'appuyer sur des méthodologies rigoureuses pour asseoir leur positionnement. QuickSales met son expertise et son infrastructure terrain au service de votre réussite.</p>
    
    <h2>1. Les Enjeux et Constats du Marché</h2>
    <p>La précision de l'information conditionne la pertinence des investissements. Sans visibilité claire sur les habitudes de consommation et les flux de distribution, les risques d'inefficacité commerciale augmentent considérablement.</p>
    
    <h2>2. L'Approche Opérationnelle QuickSales</h2>
    <p>Notre méthodologie repose sur une combinaison éprouvée :</p>
    <ul>
        <li><strong>Déploiement rigoureux :</strong> Des équipes formées et encadrées sur le terrain dans toutes les provinces.</li>
        <li><strong>Vérification technologique :</strong> Validation instantanée des informations recueillies par nos systèmes informatiques.</li>
        <li><strong>Restitution stratégique :</strong> Présentation de synthèses concrètes pour orienter les décisions managériales.</li>
    </ul>

    <h2>Conclusion et Perspectives</h2>
    <p>Pour en savoir plus sur la façon dont QuickSales peut accompagner le développement de vos projets au Burundi, contactez dès aujourd'hui notre équipe d'experts.</p>
    """
    
    AutoBlogPost.objects.create(
        title=title,
        slug=slugify(title[:50]) + f"-{idx}",
        excerpt=excerpt,
        content=content,
        author="QuickSales Intelligence",
        source="QuickSales Research & Field Team",
        status="published",
        views_count=15 + (idx * 7)
    )

print(f"✅ {len(articles_data)} Articles SEO complets publies avec succes.")
print(">>> Tous les modules ont ete enrichis avec succes !")
