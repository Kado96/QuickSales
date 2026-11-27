from django.core.management.base import BaseCommand
from django.db import transaction

from api.taxonomy.models import Category, EducationLevel, Skill, SubCategory

STANDARD_EDUCATION_LEVELS = [
    {
        'rank': 0,
        'code': 'aucun',
        'name': 'Sans diplôme / Autodidacte',
        'name_en': 'No diploma / Self-taught',
        'description': 'Parcours pratique sans diplôme académique formel requis.',
    },
    {
        'rank': 1,
        'code': 'primaire',
        'name': "Certificat d'Études Primaires",
        'name_en': 'Primary School Certificate',
        'description': 'Cycle primaire complet.',
    },
    {
        'rank': 2,
        'code': 'college',
        'name': 'Brevet / Secondaire inférieur',
        'name_en': 'Middle School / Junior Secondary',
        'description': 'Fin du premier cycle secondaire.',
    },
    {
        'rank': 3,
        'code': 'bac',
        'name': "Baccalauréat / Diplôme d'État",
        'name_en': 'High School Diploma / A-Level',
        'description': 'Fin des études secondaires générales ou techniques.',
    },
    {
        'rank': 4,
        'code': 'bac-2',
        'name': 'Bac+2 (BTS / DUT / Graduat)',
        'name_en': 'Associate Degree (2 years)',
        'description': 'Formation supérieure technique ou professionnelle de 2 ans.',
    },
    {
        'rank': 5,
        'code': 'bac-3',
        'name': 'Bac+3 (Licence / Bachelor)',
        'name_en': "Bachelor's Degree",
        'description': 'Diplôme universitaire de premier cycle (3 ans).',
    },
    {
        'rank': 6,
        'code': 'bac-5-plus',
        'name': 'Bac+5 et plus (Master / Doctorat)',
        'name_en': "Master's / PhD",
        'description': 'Diplôme de deuxième ou troisième cycle universitaire.',
    },
]

STANDARD_TAXONOMY = [
    {
        'name': 'Commerce & Vente',
        'name_en': 'Sales & Commerce',
        'icon': 'Briefcase',
        'display_order': 1,
        'description': 'Développement commercial, force de vente terrain, B2B et B2C.',
        'subcategories': [
            ('Prospection & Vente Terrain', 'Field Sales & Prospecting'),
            ('Vente B2B & Grands Comptes', 'B2B & Key Accounts'),
            ('Commerce de Détail & Point de Vente', 'Retail & Point of Sale'),
            ('Gestion de la Relation Client (CRM)', 'Customer Relationship Management'),
        ],
        'skills': [
            ('Prospection commerciale', 'Commercial Prospecting'),
            ('Négociation B2B', 'B2B Negotiation'),
            ('Vente terrain', 'Field Sales'),
            ('CRM & Pipeline de vente', 'CRM & Sales Pipeline'),
            ('Fidélisation client', 'Customer Retention'),
        ],
    },
    {
        'name': 'Marketing & Communication',
        'name_en': 'Marketing & Communication',
        'icon': 'Megaphone',
        'display_order': 2,
        'description': 'Marketing digital, activation terrain, branding et communication.',
        'subcategories': [
            ('Marketing Digital & Réseaux Sociaux', 'Digital Marketing & Social Media'),
            ('Activation Terrain & Événementiel', 'Field Activation & Events'),
            ('Études de Marché', 'Market Research'),
        ],
        'skills': [
            ('Marketing digital', 'Digital Marketing'),
            ('Community management', 'Community Management'),
            ('Création de contenu', 'Content Creation'),
            ('Étude de marché', 'Market Research'),
            ('Publicité Meta / Google Ads', 'Meta / Google Ads'),
        ],
    },
    {
        'name': 'Data & Analytics',
        'name_en': 'Data & Analytics',
        'icon': 'BarChart3',
        'display_order': 3,
        'description': 'Collecte de données terrain, analyse statistique et reporting BI.',
        'subcategories': [
            ('Enquêtes & Collecte de Données', 'Surveys & Data Collection'),
            ('Analyse de Données & BI', 'Data Analysis & BI'),
            ('Data Engineering & Automatisation', 'Data Engineering & Automation'),
        ],
        'skills': [
            ('Excel avancé', 'Advanced Excel'),
            ('SQL', 'SQL'),
            ('Power BI / Tableau', 'Power BI / Tableau'),
            ('Python Data', 'Python Data'),
            ('Collecte KoboToolbox / ODK', 'KoboToolbox / ODK'),
        ],
    },
    {
        'name': 'Distribution & Logistique',
        'name_en': 'Distribution & Logistics',
        'icon': 'Truck',
        'display_order': 4,
        'description': 'Chaîne d’approvisionnement, gestion des stocks et livraison.',
        'subcategories': [
            ('Gestion des Stocks & Entrepôt', 'Inventory & Warehouse'),
            ('Distribution & Livraison', 'Distribution & Delivery'),
            ('Achats & Approvisionnement', 'Procurement & Supply'),
        ],
        'skills': [
            ('Gestion de stock', 'Inventory Management'),
            ('Planification logistique', 'Logistics Planning'),
            ('Merchandising', 'Merchandising'),
            ('Gestion de flotte', 'Fleet Management'),
        ],
    },
    {
        'name': 'Tech & Développement',
        'name_en': 'Tech & Software',
        'icon': 'Code2',
        'display_order': 5,
        'description': 'Développement web/mobile, support IT et systèmes numériques.',
        'subcategories': [
            ('Développement Web & API', 'Web & API Development'),
            ('Développement Mobile', 'Mobile Development'),
            ('Support Technique & Réseaux', 'IT Support & Networking'),
        ],
        'skills': [
            ('Python / Django', 'Python / Django'),
            ('React / TypeScript', 'React / TypeScript'),
            ('Support informatique', 'IT Support'),
            ('Administration Linux', 'Linux Administration'),
        ],
    },
    {
        'name': 'Finance & Administration',
        'name_en': 'Finance & Administration',
        'icon': 'Calculator',
        'display_order': 6,
        'description': 'Comptabilité, contrôle de gestion, caisse et administration.',
        'subcategories': [
            ('Comptabilité & Trésorerie', 'Accounting & Treasury'),
            ('Administration & Secrétariat', 'Administration & Office'),
            ('Audit & Contrôle de Gestion', 'Audit & Controlling'),
        ],
        'skills': [
            ('Comptabilité générale', 'General Accounting'),
            ('Gestion de caisse & Mobile Money', 'Cash & Mobile Money Management'),
            ('Facturation & Reporting', 'Invoicing & Reporting'),
            ('Rédaction administrative', 'Administrative Writing'),
        ],
    },
]


@transaction.atomic
def seed_taxonomy_data():
    """Préremplit les niveaux d'études, catégories, sous-catégories et compétences."""
    stats = {'education_levels': 0, 'categories': 0, 'subcategories': 0, 'skills': 0}

    for level_data in STANDARD_EDUCATION_LEVELS:
        EducationLevel.objects.update_or_create(
            rank=level_data['rank'],
            defaults={
                'code': level_data['code'],
                'name': level_data['name'],
                'name_en': level_data['name_en'],
                'description': level_data['description'],
                'is_active': True,
            },
        )
        stats['education_levels'] += 1

    for cat_data in STANDARD_TAXONOMY:
        category, _ = Category.objects.update_or_create(
            name=cat_data['name'],
            defaults={
                'name_en': cat_data['name_en'],
                'icon': cat_data['icon'],
                'display_order': cat_data['display_order'],
                'description': cat_data['description'],
                'is_active': True,
            },
        )
        stats['categories'] += 1

        for idx, (sub_fr, sub_en) in enumerate(cat_data['subcategories'], start=1):
            SubCategory.objects.update_or_create(
                category=category,
                name=sub_fr,
                defaults={
                    'name_en': sub_en,
                    'display_order': idx,
                    'is_active': True,
                },
            )
            stats['subcategories'] += 1

        for skill_fr, skill_en in cat_data['skills']:
            Skill.objects.update_or_create(
                name=skill_fr,
                defaults={
                    'name_en': skill_en,
                    'category': category,
                    'is_active': True,
                },
            )
            stats['skills'] += 1

    return stats


class Command(BaseCommand):
    help = "Préremplit la taxonomie QuickSales (niveaux d'études 0..6, catégories, sous-catégories et compétences)."

    def handle(self, *args, **options):
        stats = seed_taxonomy_data()
        self.stdout.write(
            self.style.SUCCESS(
                f"Taxonomie initialisée avec succès : "
                f"{stats['education_levels']} niveaux d'études, "
                f"{stats['categories']} catégories, "
                f"{stats['subcategories']} sous-catégories, "
                f"{stats['skills']} compétences."
            )
        )
