from django.core.management.base import BaseCommand
from django.db import transaction
from api.settings.models import SiteSettings
from api.pages.models import (
    DiocesePresentation,
    ParoissesPresentation,
    TimelineEvent,
    MissionAxe,
    VisionValue,
    TeamMember,
)
from api.parishes.models import Parish
from api.ministries.models import MinistryPage, Ministry, MinistryActivity
from api.sermons.models import SermonCategory, Sermon
from api.announcements.models import Announcement


class Command(BaseCommand):
    help = "Seed database with full diocesan data, multilingual presentations, parishes, ministries, and settings."

    @transaction.atomic
    def handle(self, *args, **options):
        self.stdout.write(self.style.NOTICE("Starting database seeding..."))

        # 1. SiteSettings
        settings, _ = SiteSettings.objects.get_or_create(pk=1)
        settings.site_name = "Diocèse Anglican de Makamba"
        settings.description = "Site officiel de l'Église Anglicane du Diocèse de Makamba au Burundi."
        settings.default_language = "fr"
        
        settings.contact_email = "contact@makamba-diocese.org"
        settings.contact_phone = "+257 22 23 45 67"
        settings.contact_address = "Makamba, Quartier Administratif, Burundi"
        
        settings.facebook_url = "https://facebook.com"
        settings.youtube_url = "https://youtube.com"
        settings.twitter_url = "https://twitter.com"
        settings.whatsapp_url = "https://wa.me/25722234567"

        # Header / Footer
        settings.header_slogan_fr = "Église Anglicane du Burundi • Diocèse de Makamba"
        settings.header_slogan_en = "Anglican Church of Burundi • Diocese of Makamba"
        settings.header_admin_btn_fr = "Espace Admin"
        settings.header_admin_btn_en = "Admin Portal"
        settings.show_admin_button = True

        settings.footer_brand_name = "Diocèse de Makamba"
        settings.footer_brand_subtitle = "Église Anglicane du Burundi. Servir Dieu et notre prochain au cœur de Makamba."
        settings.footer_description_fr = "Un diocèse engagé pour l'évangélisation, l'éducation, la santé et le développement communautaire au Burundi."
        settings.footer_description_en = "A diocese committed to evangelism, education, health, and community development in Burundi."
        settings.footer_copyright_fr = "© 2026 Diocèse Anglican de Makamba. Tous droits réservés."
        settings.footer_copyright_en = "© 2026 Anglican Diocese of Makamba. All rights reserved."

        # Hero
        settings.hero_badge_fr = "ÉGLISE ANGLICANE DU BURUNDI"
        settings.hero_badge_en = "ANGLICAN CHURCH OF BURUNDI"
        settings.hero_title_fr = "Diocèse de Makamba"
        settings.hero_title_en = "Diocese of Makamba"
        settings.hero_subtitle_fr = "Servir Dieu et notre prochain au cœur de Makamba. Annoncer l'Évangile, bâtir la paix, promouvoir l'éducation et la solidarité."
        settings.hero_subtitle_en = "Serving God and our neighbor in the heart of Makamba. Proclaiming the Gospel, building peace, promoting education and solidarity."
        settings.hero_btn1_text_fr = "Découvrir le Diocèse"
        settings.hero_btn1_text_en = "Discover the Diocese"
        settings.hero_btn1_link_fr = "/a-propos"
        settings.hero_btn1_link_en = "/a-propos"
        settings.hero_btn2_text_fr = "Nos Ministères"
        settings.hero_btn2_text_en = "Our Ministries"
        settings.hero_btn2_link_fr = "/ministeres"
        settings.hero_btn2_link_en = "/ministeres"

        # Vision Pillars
        settings.vision_title_fr = "Notre Vision & Mission"
        settings.vision_title_en = "Our Vision & Mission"
        settings.vision_description_fr = "Enraciné dans l'Évangile, le Diocèse de Makamba s'engage à servir Dieu et la communauté à travers trois piliers fondamentaux."
        settings.vision_description_en = "Rooted in the Gospel, the Diocese of Makamba is committed to serving God and the community through three fundamental pillars."

        settings.vision_pillar1_title_fr = "Foi vivante"
        settings.vision_pillar1_title_en = "Living Faith"
        settings.vision_pillar1_desc_fr = "Une vie sacramentelle riche, ancrée dans la liturgie anglicane et la prière communautaire au quotidien."
        settings.vision_pillar1_desc_en = "A rich sacramental life, rooted in Anglican liturgy and daily community prayer."
        settings.vision_pillar1_icon = "Cross"

        settings.vision_pillar2_title_fr = "Enracinement local"
        settings.vision_pillar2_title_en = "Local Rooting"
        settings.vision_pillar2_desc_fr = "Des paroisses proches des communautés, avec des équipes engagées issues du terroir de Makamba."
        settings.vision_pillar2_desc_en = "Parishes close to communities, with dedicated local teams from the Makamba region."
        settings.vision_pillar2_icon = "MapPin"

        settings.vision_pillar3_title_fr = "Engagement social"
        settings.vision_pillar3_title_en = "Social Engagement"
        settings.vision_pillar3_desc_fr = "Éducation, santé et développement communautaire : agir concrètement pour transformer les vies."
        settings.vision_pillar3_desc_en = "Education, health, and community development: taking tangible action to transform lives."
        settings.vision_pillar3_icon = "Lightbulb"

        # Engagement
        settings.engage_title_fr = "S'engager avec le diocèse"
        settings.engage_title_en = "Engage with the Diocese"
        settings.engage_description_fr = "Chacun a un rôle à jouer dans la mission de notre Église."
        settings.engage_description_en = "Everyone has a role to play in the mission of our Church."

        settings.engage_item1_title_fr = "Rejoindre un ministère"
        settings.engage_item1_title_en = "Join a Ministry"
        settings.engage_item1_desc_fr = "Jeunes, femmes, éducation… Trouvez votre place dans la vie diocésaine."
        settings.engage_item1_desc_en = "Youth, women, education… Find your place in diocesan life."
        settings.engage_item1_cta_fr = "Découvrir les ministères"
        settings.engage_item1_cta_en = "Discover Ministries"
        settings.engage_item1_href = "/ministeres"
        settings.engage_item1_icon = "Users"

        settings.engage_item2_title_fr = "Soutenir un projet"
        settings.engage_item2_title_en = "Support a Project"
        settings.engage_item2_desc_fr = "Participez au financement de nos projets d'éducation, de santé et d'entraide."
        settings.engage_item2_desc_en = "Support the funding of our education, healthcare, and community support projects."
        settings.engage_item2_cta_fr = "Faire un don"
        settings.engage_item2_cta_en = "Donate"
        settings.engage_item2_href = "/contact"
        settings.engage_item2_icon = "HandHeart"

        settings.engage_item3_title_fr = "Participer à la prière"
        settings.engage_item3_title_en = "Join in Prayer"
        settings.engage_item3_desc_fr = "Rejoignez nos groupes de prière, retraites spirituelles et célébrations dominicales."
        settings.engage_item3_desc_en = "Join our prayer groups, spiritual retreats, and Sunday celebrations."
        settings.engage_item3_cta_fr = "Voir l'agenda"
        settings.engage_item3_cta_en = "View Calendar"
        settings.engage_item3_href = "/actualites"
        settings.engage_item3_icon = "BookOpen"

        # Stats
        settings.stat_years_value = "17+"
        settings.stat_years_label_fr = "Années de service"
        settings.stat_years_label_en = "Years of Service"
        settings.stat_years_desc_fr = "Depuis l'érection en 2009"
        settings.stat_years_desc_en = "Established in 2009"

        settings.stat_emissions_value = "24"
        settings.stat_emissions_fr = "Paroisses actives"
        settings.stat_emissions_en = "Active Parishes"
        settings.stat_emissions_desc_fr = "Au cœur des collines"
        settings.stat_emissions_desc_en = "Across the region"

        settings.stat_audience_value = "35K+"
        settings.stat_audience_fr = "Fidèles"
        settings.stat_audience_en = "Faithful"
        settings.stat_audience_desc_fr = "Membres engagés"
        settings.stat_audience_desc_en = "Committed members"

        settings.stat_languages_value = "8"
        settings.stat_languages_fr = "Communes"
        settings.stat_languages_en = "Communes"
        settings.stat_languages_desc_fr = "Couvertes dans la province"
        settings.stat_languages_desc_en = "Covered in province"

        # Bishop info
        settings.quote_author_name_fr = "Mgr Samuel Nduwayo"
        settings.quote_author_name_en = "Rt. Rev. Samuel Nduwayo"
        settings.quote_author_subtitle_fr = "Évêque du Diocèse Anglican de Makamba"
        settings.quote_author_subtitle_en = "Bishop of the Anglican Diocese of Makamba"
        settings.quote_text_fr = "La Parole de Dieu est une puissance qui transforme les vies et bâtit les communautés."
        settings.quote_text_en = "The Word of God is a power that transforms lives and builds resilient communities."

        settings.save()
        self.stdout.write(self.style.SUCCESS("✓ SiteSettings updated."))

        # 2. DiocesePresentation
        dioc_pres, _ = DiocesePresentation.objects.get_or_create(pk=1)
        dioc_pres.hero_title_fr = "Le Diocèse de Makamba"
        dioc_pres.hero_title_en = "The Diocese of Makamba"
        dioc_pres.hero_subtitle_fr = "L'Église Anglicane du Diocèse de Makamba, fondée en 2009, est un pilier spirituel, éducatif et social de la province de Makamba au Burundi."
        dioc_pres.hero_subtitle_en = "The Anglican Church of Makamba Diocese, founded in 2009, is a spiritual, educational, and social pillar of Makamba province in Burundi."

        dioc_pres.organization_title_fr = "Notre Origine & Organisation"
        dioc_pres.organization_title_en = "Our Origin & Organization"
        dioc_pres.organization_subtitle_fr = "Une présence enracinée dans la foi et au service du peuple burundais."
        dioc_pres.organization_subtitle_en = "A presence rooted in faith and dedicated to the people of Burundi."
        dioc_pres.organization_text_fr = "Le Diocèse de Makamba fait partie intégrante de la Province de l'Église Anglicane du Burundi (EAB). Il s'étend sur plusieurs archidiaconés et regroupe plus de vingt paroisses autonomes."
        dioc_pres.organization_text_en = "The Diocese of Makamba is an integral part of the Province of the Anglican Church of Burundi (PEAB), organized into several archdeaconries with over twenty autonomous parishes."

        dioc_pres.history_title_fr = "Chronologie Majeure (Dates Clés)"
        dioc_pres.history_title_en = "Major Timeline (Key Dates)"
        dioc_pres.history_text_fr = "L'histoire de l'anglicanisme dans la région de Makamba puise ses racines dans le zèle missionnaire des premières décennies du XXe siècle, culminant avec la création officielle du diocèse en 2009 pour répondre à la croissance rapide de la communauté chrétienne."
        dioc_pres.history_text_en = "Anglican history in Makamba dates back to missionary zeal in the early 20th century, leading to the official creation of the diocese in 2009 to serve a rapidly growing Christian community."

        dioc_pres.bishop_name = "Mgr Samuel Nduwayo"
        dioc_pres.bishop_title_fr = "Évêque Diocésain"
        dioc_pres.bishop_title_en = "Diocesan Bishop"
        dioc_pres.bishop_message_fr = "Notre mission est d'apporter la lumière du Christ, de semer la paix dans les cœurs et de fortifier chaque famille par la foi et la solidarité fraternelle."
        dioc_pres.bishop_message_en = "Our mission is to bring the light of Christ, sow peace in hearts, and strengthen every family through faith and fraternal solidarity."

        dioc_pres.vision_badge_fr = "NOTRE VISION"
        dioc_pres.vision_badge_en = "OUR VISION"
        dioc_pres.vision_title_fr = "Une Église Vivante et Rayonnante"
        dioc_pres.vision_title_en = "A Living and Radiant Church"
        dioc_pres.vision_description_fr = "« Être une Église vivante, ancrée dans l'Évangile de Jésus-Christ, transformant les communautés par l'amour, l'éducation, la paix et la justice. »"
        dioc_pres.vision_description_en = "« Being a living Church, anchored in the Gospel of Jesus Christ, transforming communities through love, education, peace, and justice. »"

        dioc_pres.mission_badge_fr = "NOTRE MISSION"
        dioc_pres.mission_badge_en = "OUR MISSION"
        dioc_pres.mission_title_fr = "Servir Dieu et Bâtir les Communautés"
        dioc_pres.mission_title_en = "Serving God and Building Communities"
        dioc_pres.mission_description_fr = "Le diocèse s'engage au quotidien à proclamer la Bonne Nouvelle, former des disciples engagés, soutenir les écoles et centres de santé et accompagner le développement communautaire."
        dioc_pres.mission_description_en = "The diocese commits daily to proclaiming the Good News, discipling leaders, supporting schools and health centers, and fostering community development."

        dioc_pres.values_badge_fr = "NOS VALEURS"
        dioc_pres.values_badge_en = "OUR VALUES"
        dioc_pres.values_title_fr = "Les Fondements de Notre Action"
        dioc_pres.values_title_en = "The Foundations of Our Action"
        dioc_pres.values_description_fr = "La Foi, l'Amour du prochain, l'Intégrité, l'Esprit de service et l'Unité fraternelle guident chacune de nos décisions."
        dioc_pres.values_description_en = "Faith, Love for our neighbor, Integrity, Servant Leadership, and Fraternal Unity guide every decision we make."

        dioc_pres.team_badge_fr = "LEADERSHIP"
        dioc_pres.team_badge_en = "LEADERSHIP"
        dioc_pres.team_title_fr = "L'Équipe Diocésaine"
        dioc_pres.team_title_en = "The Diocesan Team"
        dioc_pres.team_description_fr = "Les responsables pastoraux et administratifs qui guident les départements du diocèse."
        dioc_pres.team_description_en = "Pastoral and administrative leaders guiding the various diocesan departments."

        dioc_pres.save()
        self.stdout.write(self.style.SUCCESS("✓ DiocesePresentation updated."))

        # 3. ParoissesPresentation
        par_pres, _ = ParoissesPresentation.objects.get_or_create(pk=1)
        par_pres.hero_badge_fr = "PRÉSENCE COMMUNAUTAIRE"
        par_pres.hero_badge_en = "COMMUNITY PRESENCE"
        par_pres.hero_title_fr = "Nos Paroisses"
        par_pres.hero_title_en = "Our Parishes"
        par_pres.hero_subtitle_fr = "Découvrez les paroisses du diocèse de Makamba. De véritables foyers spirituels, au cœur de chaque communauté, pour partager la foi et grandir ensemble."
        par_pres.hero_subtitle_en = "Discover the parishes of Makamba Diocese. True spiritual homes at the heart of every community to share faith and grow together."
        par_pres.save()
        self.stdout.write(self.style.SUCCESS("✓ ParoissesPresentation updated."))

        # 4. Parishes
        parishes_data = [
            {"name": "Cathédrale Saint-Pierre de Makamba", "zone": "Makamba", "faithful": "2500", "pastor": "Rev. Chanoine Jérémie Ndikumana", "phone": "+257 79 123 456"},
            {"name": "Paroisse Sainte-Trinité de Kayogoro", "zone": "Kayogoro", "faithful": "1800", "pastor": "Rev. Emmanuel Hakizimana", "phone": "+257 79 234 567"},
            {"name": "Paroisse Saint-Paul de Nyanza-Lac", "zone": "Nyanza-Lac", "faithful": "2200", "pastor": "Rev. Barnabé Niyongabo", "phone": "+257 79 345 678"},
            {"name": "Paroisse de Kibago", "zone": "Kibago", "faithful": "1400", "pastor": "Rev. Pascal Ntahondereye", "phone": "+257 79 456 789"},
            {"name": "Paroisse de Mabanda", "zone": "Mabanda", "faithful": "1650", "pastor": "Rev. Jean-Claude Ndayisenga", "phone": "+257 79 567 890"},
            {"name": "Paroisse de Vugizo", "zone": "Vugizo", "faithful": "1300", "pastor": "Rev. Daniel Nkurunziza", "phone": "+257 79 678 901"},
            {"name": "Paroisse de Bukemba", "zone": "Bukemba", "faithful": "1100", "pastor": "Rev. Élie Baranyizigiye", "phone": "+257 79 789 012"},
            {"name": "Paroisse de Rutana-Sud", "zone": "Rutana", "faithful": "1500", "pastor": "Rev. Gabriel Nizigiyimana", "phone": "+257 79 890 123"},
            {"name": "Paroisse de Mugamba", "zone": "Mugamba", "faithful": "950", "pastor": "Rev. Samuel Habonimana", "phone": "+257 79 901 234"},
            {"name": "Paroisse Saint-Jean de Rumonge", "zone": "Rumonge", "faithful": "1750", "pastor": "Rev. Moïse Bucumi", "phone": "+257 79 012 345"},
            {"name": "Paroisse de Matana", "zone": "Matana", "faithful": "1200", "pastor": "Rev. David Nahimana", "phone": "+257 79 111 222"},
            {"name": "Paroisse de Bururi", "zone": "Bururi", "faithful": "1400", "pastor": "Rev. Silas Minani", "phone": "+257 79 333 444"},
        ]
        for p in parishes_data:
            Parish.objects.update_or_create(
                name=p["name"],
                defaults={
                    "zone": p["zone"],
                    "faithful": p["faithful"],
                    "pastor": p["pastor"],
                    "phone": p["phone"],
                    "language": "fr",
                }
            )
        self.stdout.write(self.style.SUCCESS(f"✓ {len(parishes_data)} Parishes seeded/updated."))

        # 5. Timeline Events
        events_data = [
            {"year": "1935", "order": 1, "title_fr": "Premières missions anglicanes", "title_en": "First Anglican Missions", "description_fr": "Arrivée des missionnaires de la Church Missionary Society et premières implantations chrétiennes dans le sud du Burundi.", "description_en": "Arrival of Church Missionary Society missionaries and early Christian establishments in southern Burundi."},
            {"year": "1975", "order": 2, "title_fr": "Création de la Province Anglicane du Burundi", "title_en": "Creation of Anglican Province of Burundi", "description_fr": "Autonomie ecclésiale et nomination des premiers évêques nationaux.", "description_en": "Ecclesiastical autonomy and appointment of national bishops."},
            {"year": "2009", "order": 3, "title_fr": "Érection du Diocèse de Makamba", "title_en": "Establishment of Makamba Diocese", "description_fr": "Création officielle du Diocèse de Makamba et consécration de Mgr Samuel Nduwayo comme premier évêque diocésain.", "description_en": "Official creation of the Diocese of Makamba and consecration of Rt. Rev. Samuel Nduwayo as first bishop."},
            {"year": "2015", "order": 4, "title_fr": "Expansion éducative et sanitaire", "title_en": "Educational and Health Expansion", "description_fr": "Inauguration de nouveaux complexes scolaires, centres de santé et programmes d'eau potable.", "description_en": "Inauguration of new school complexes, health centers, and clean water programs."},
            {"year": "2024", "order": 5, "title_fr": "Transition numérique et résilience", "title_en": "Digital Transition & Community Resilience", "description_fr": "Lancement de programmes de formation des jeunes, microfinance communautaire et renforcement pastoral.", "description_en": "Launch of youth empowerment programs, community microfinance, and pastoral reinforcement."},
        ]
        for ev in events_data:
            TimelineEvent.objects.update_or_create(
                year=ev["year"],
                defaults={
                    "order": ev["order"],
                    "title_fr": ev["title_fr"],
                    "title_en": ev["title_en"],
                    "description_fr": ev["description_fr"],
                    "description_en": ev["description_en"],
                }
            )
        self.stdout.write(self.style.SUCCESS(f"✓ {len(events_data)} Timeline Events seeded."))

        # 6. Mission Axes
        axes_data = [
            {"order": 1, "text_fr": "Proclamation de l'Évangile et implantation d'églises", "text_en": "Gospel proclamation and church planting"},
            {"order": 2, "text_fr": "Formation des disciples et développement du leadership chrétien", "text_en": "Discipleship training and Christian leadership development"},
            {"order": 3, "text_fr": "Promotion de l'éducation intégrale et de l'alphabétisation", "text_en": "Promotion of holistic education and literacy"},
            {"order": 4, "text_fr": "Santé communautaire, nutrition et lutte contre les épidémies", "text_en": "Community health, nutrition, and disease prevention"},
            {"order": 5, "text_fr": "Consolidation de la paix, réconciliation et justice sociale", "text_en": "Peacebuilding, reconciliation, and social justice"},
            {"order": 6, "text_fr": "Autonomie financière et développement économique durable", "text_en": "Financial self-reliance and sustainable economic development"},
        ]
        for ax in axes_data:
            MissionAxe.objects.update_or_create(
                order=ax["order"],
                defaults={
                    "text_fr": ax["text_fr"],
                    "text_en": ax["text_en"],
                }
            )
        self.stdout.write(self.style.SUCCESS(f"✓ {len(axes_data)} Mission Axes seeded."))

        # 7. Vision Values
        values_data = [
            {"icon": "Cross", "order": 1, "title_fr": "Foi & Prière", "title_en": "Faith & Prayer", "description_fr": "Ancrés dans les Saintes Écritures et une vie de prière quotidienne.", "description_en": "Rooted in the Holy Scriptures and a daily life of prayer."},
            {"icon": "Heart", "order": 2, "title_fr": "Amour & Compassion", "title_en": "Love & Compassion", "description_fr": "Accompagner chaque personne avec bienveillance et solidarité chrétienne.", "description_en": "Supporting everyone with kindness and Christian solidarity."},
            {"icon": "Users", "order": 3, "title_fr": "Communauté & Unité", "title_en": "Community & Unity", "description_fr": "Bâtir ensemble un corps uni où chaque don spirituel trouve son expression.", "description_en": "Building a united body where every spiritual gift finds its expression."},
            {"icon": "Shield", "order": 4, "title_fr": "Intégrité & Transparence", "title_en": "Integrity & Transparency", "description_fr": "Une gouvernance saine et responsable au service du bien commun.", "description_en": "Sound, accountable governance serving the common good."},
        ]
        for v in values_data:
            VisionValue.objects.update_or_create(
                order=v["order"],
                defaults={
                    "icon": v["icon"],
                    "title_fr": v["title_fr"],
                    "title_en": v["title_en"],
                    "description_fr": v["description_fr"],
                    "description_en": v["description_en"],
                }
            )
        self.stdout.write(self.style.SUCCESS(f"✓ {len(values_data)} Vision Values seeded."))

        # 8. Team Members
        team_data = [
            {"name": "Mgr Samuel Nduwayo", "order": 1, "role_fr": "Évêque Diocésain", "role_en": "Diocesan Bishop", "description_fr": "Guide spirituel et pasteur en chef du Diocèse de Makamba.", "description_en": "Spiritual leader and chief pastor of Makamba Diocese."},
            {"name": "Vén. Chanoine Jean Ndayishimiye", "order": 2, "role_fr": "Vicaire Général", "role_en": "Vicar General", "description_fr": "Supervision pastorale et coordination des archidiaconés.", "description_en": "Pastoral supervision and archdeaconry coordination."},
            {"name": "Mme Espérance Nibizi", "order": 3, "role_fr": "Secrétaire Générale du Diocèse", "role_en": "General Secretary", "description_fr": "Administration générale, partenariats et gestion des projets diocésains.", "description_en": "General administration, partnerships, and diocesan project management."},
            {"name": "Rev. Pascal Ntunzwenimana", "order": 4, "role_fr": "Coordonnateur de l'Éducation", "role_en": "Education Coordinator", "description_fr": "Direction du réseau des écoles conventionnées anglicanes.", "description_en": "Head of the Anglican convention schools network."},
            {"name": "Mme Chantal Nduwimana", "order": 5, "role_fr": "Présidente de l'Union des Mères", "role_en": "Mothers' Union President", "description_fr": "Ministère féminin, autonomisation des femmes et soutien familial.", "description_en": "Women's ministry, female empowerment, and family support."},
            {"name": "Pasteur Alexis Habarugira", "order": 6, "role_fr": "Aumônier des Jeunes", "role_en": "Youth Chaplain", "description_fr": "Animation de la jeunesse diocésaine, chorales et camps bibliques.", "description_en": "Diocesan youth animation, choirs, and Bible camps."},
        ]
        for tm in team_data:
            TeamMember.objects.update_or_create(
                name=tm["name"],
                defaults={
                    "order": tm["order"],
                    "role_fr": tm["role_fr"],
                    "role_en": tm["role_en"],
                    "description_fr": tm["description_fr"],
                    "description_en": tm["description_en"],
                }
            )
        self.stdout.write(self.style.SUCCESS(f"✓ {len(team_data)} Team Members seeded."))

        # 9. Ministry Page & Ministries
        min_page, _ = MinistryPage.objects.get_or_create(pk=1)
        min_page.hero_badge_fr = "NOS ACTIONS"
        min_page.hero_badge_en = "OUR ACTIONS"
        min_page.hero_title_fr = "Nos Ministères Diocésains"
        min_page.hero_title_en = "Our Diocesan Ministries"
        min_page.hero_description_fr = "Découvrez comment nous servons Dieu et notre communauté à travers nos départements spécialisés."
        min_page.hero_description_en = "Discover how we serve God and our community through our specialized departments."
        min_page.save()

        ministries_data = [
            {
                "order": 1,
                "title_fr": "Ministère de la Jeunesse",
                "title_en": "Youth Ministry",
                "icon": "Users",
                "mission_fr": "Former une génération de jeunes chrétiens passionnés par l'Évangile, intègres et engagés dans le développement de leur communauté.",
                "mission_en": "Raising a generation of young Christians passionate about the Gospel, upright, and committed to community growth.",
                "testimony_quote_fr": "Le camp biblique diocésain m'a permis de trouver ma vocation et de servir ma paroisse.",
                "testimony_quote_en": "The diocesan Bible camp helped me find my calling and serve my parish faithfully.",
                "testimony_author": "Alain K., Responsable Jeunesse",
                "activities": ["Camps bibliques annuels", "Groupes de louange et chorales", "Formations professionnelles", "Tournois sportifs pour la paix"]
            },
            {
                "order": 2,
                "title_fr": "Union des Mères (Mothers' Union)",
                "title_en": "Mothers' Union",
                "icon": "Heart",
                "mission_fr": "Soutenir la vie familiale chrétienne, fortifier les mères dans la foi et promouvoir l'autonomisation économique des femmes.",
                "mission_en": "Supporting Christian family life, strengthening mothers in faith, and promoting women's economic empowerment.",
                "testimony_quote_fr": "Grâce aux micro-crédits diocésains, plus de 300 femmes ont créé leur activité génératrice de revenus.",
                "testimony_quote_en": "Through diocesan microcredit initiatives, over 300 women have started their own businesses.",
                "testimony_author": "Clotilde M., Membre",
                "activities": ["Groupes d'épargne et crédit (VSLA)", "Ateliers de couture et artisanat", "Accompagnement des veuves et orphelins", "Retraites spirituelles de femmes"]
            },
            {
                "order": 3,
                "title_fr": "Éducation & Écoles",
                "title_en": "Education & Schools",
                "icon": "GraduationCap",
                "mission_fr": "Offrir une éducation de qualité imprégnée de valeurs chrétiennes à travers nos écoles primaires et secondaires conventionnées.",
                "mission_en": "Providing quality education infused with Christian values through our convention primary and secondary schools.",
                "testimony_quote_fr": "Nos écoles affichent un taux de réussite exemplaire aux examens d'État.",
                "testimony_quote_en": "Our schools boast exemplary pass rates in national state exams.",
                "testimony_author": "Directeur Pédagogique",
                "activities": ["Gestion des écoles conventionnées", "Bourses scolaires pour enfants vulnérables", "Cantines scolaires", "Formations continues des enseignants"]
            },
            {
                "order": 4,
                "title_fr": "Santé & Action Communautaire",
                "title_en": "Health & Community Care",
                "icon": "HandHeart",
                "mission_fr": "Apporter des soins de santé primaires, promouvoir l'hygiène, l'eau potable et soutenir les personnes vivant avec des vulnérabilités.",
                "mission_en": "Providing primary healthcare, promoting hygiene and clean water, and assisting vulnerable community members.",
                "testimony_quote_fr": "Le centre de santé diocésain accueille chaque mois des centaines de familles pour des soins de qualité.",
                "testimony_quote_en": "The diocesan health clinic welcomes hundreds of families monthly for quality care.",
                "testimony_author": "Infirmier Major",
                "activities": ["Centres de santé paroissiaux", "Campagnes de vaccination et nutrition", "Adduction d'eau potable dans les villages", "Sensibilisation VIH/SIDA et paludisme"]
            },
        ]

        for m_data in ministries_data:
            activities = m_data.pop("activities", [])
            min_obj, _ = Ministry.objects.update_or_create(
                title_fr=m_data["title_fr"],
                defaults=m_data
            )
            for act_title in activities:
                MinistryActivity.objects.get_or_create(
                    ministry=min_obj,
                    title_fr=act_title,
                    defaults={"title_en": act_title}
                )
        self.stdout.write(self.style.SUCCESS("✓ Ministries and activities seeded."))

        # 10. Sermons & Categories
        cat_audio, _ = SermonCategory.objects.get_or_create(
            name_fr="Édification & Prière",
            defaults={"name_en": "Edification & Prayer", "slug": "edification-priere", "description_fr": "Messages pour grandir dans la foi."}
        )
        cat_video, _ = SermonCategory.objects.get_or_create(
            name_fr="Célébrations & Événements",
            defaults={"name_en": "Celebrations & Events", "slug": "celebrations-evenements", "description_fr": "Cultes et ordinations."}
        )

        Sermon.objects.update_or_create(
            title_fr="Demeurer fermes dans la foi et l'espérance",
            defaults={
                "title_en": "Standing Firm in Faith and Hope",
                "category": cat_video,
                "content_type": "video",
                "preacher_name": "Mgr Samuel Nduwayo",
                "description_fr": "Prédication sur Romains 15:13 exhortant le peuple de Dieu à vivre dans l'unité et la persévérance.",
                "description_en": "Sermon on Romans 15:13 encouraging the people of God to live in unity and perseverance.",
                "duration_minutes": 35,
                "language_primary": "fr",
                "featured": True,
            }
        )

        Sermon.objects.update_or_create(
            title_fr="La puissance de la prière communautaire",
            defaults={
                "title_en": "The Power of Community Prayer",
                "category": cat_audio,
                "content_type": "audio",
                "preacher_name": "Chanoine Jérémie Ndikumana",
                "description_fr": "Enseignement audio sur l'impact spirituel et social de la prière collective.",
                "description_en": "Audio teaching on the spiritual and social impact of collective prayer.",
                "duration_minutes": 22,
                "language_primary": "fr",
                "featured": True,
            }
        )
        self.stdout.write(self.style.SUCCESS("✓ Sermons & Categories seeded."))

        self.stdout.write(self.style.SUCCESS("\n🚀 DATABASE SEEDING COMPLETED SUCCESSFULLY!"))
