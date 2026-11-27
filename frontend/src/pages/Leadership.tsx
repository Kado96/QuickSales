import { motion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import { Loader2, Users, Quote, UserCheck, Shield } from "lucide-react";
import { useSiteSettings, useTeamMembers, useDiocesePresentation } from "@/hooks/useApi";
import { useTranslation } from "react-i18next";
import { DynamicImage } from "@/components/DynamicImage";

const Leadership = () => {
  const { t, i18n } = useTranslation();
  // Normaliser la langue (ex: 'fr-FR' devient 'fr') pour correspondre aux clés de l'admin
  const lang = (i18n.language || "fr").split('-')[0].toLowerCase();

  const { data: settings, isLoading: loadingSettings } = useSiteSettings();
  const { data: presentationList, isLoading: loadingPresentation } = useDiocesePresentation();
  const presentation = presentationList?.[0];
  const { data: apiTeam, isLoading: loadingTeam } = useTeamMembers();

  const displayTeam = apiTeam && apiTeam.length > 0
    ? [...apiTeam].sort((a, b) => a.order - b.order)
    : [];

  const isLoading = loadingSettings || loadingTeam || loadingPresentation;

  const bishopPhoto = presentation?.bishop_photo_display || settings?.bishop_photo_display || settings?.quote_author_image_display;
  const bishopName = presentation?.bishop_name || settings?.quote_author_name_fr || settings?.quote_author_name || "Mgr Samuel Nduwayo";
  const bishopTitle = presentation?.bishop_title || settings?.[`quote_author_subtitle_${lang}`] || settings?.quote_author_subtitle || t("bishop_subtitle_default", "Évêque du Diocèse de Makamba");
  const bishopMessage = presentation?.bishop_message || settings?.[`quote_text_${lang}`] || settings?.quote_text || t("bishop_quote_default", "Notre appel est de servir avec amour et humilité au sein de notre communauté.");

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <PageHero
        title={presentation?.nav_bishop || t("nav_leadership", "Leadership")}
        subtitle={presentation?.hero_subtitle || settings?.[`hero_subtitle_${lang}`] || t("leadership_hero_subtitle", "L'évêque et l'équipe diocésaine au service de la communauté anglicane de Makamba.")}
      />
      <main>
        {/* Bishop Section */}
        <section className="section-padding bg-background">
          <div className="container mx-auto max-w-5xl">
            {isLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center mb-16"
              >
                <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white aspect-[3/4] bg-slate-100 relative">
                  {bishopPhoto ? (
                    <img
                      src={bishopPhoto}
                      alt={bishopName}
                      className="w-full h-full object-cover object-top"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-950 flex flex-col items-center justify-center p-8 text-center text-white">
                      <Users className="w-24 h-24 text-primary/60 mb-4 animate-pulse" />
                      <h3 className="font-heading text-2xl font-bold">{bishopName}</h3>
                      <p className="text-slate-400 text-sm mt-1">{bishopTitle}</p>
                    </div>
                  )}
                </div>
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary font-body text-xs font-bold uppercase tracking-wider mb-3">
                    {presentation?.team_badge || t("bishop_label", "Évêque Diocésain")}
                  </span>
                  <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-2">
                    {bishopName}
                  </h2>
                  <p className="font-body text-primary font-semibold text-base mb-6">
                    {bishopTitle}
                  </p>
                  <div className="space-y-4">
                    <p className="font-body text-foreground leading-relaxed">
                      {settings?.[`bishop_bio_p1_${lang}`] || settings?.bishop_bio_p1 || "Ordonné prêtre en 1995, Mgr Samuel Nduwayo a consacré sa vie au service de l'Église et des communautés chrétiennes du Burundi."}
                    </p>
                    <p className="font-body text-foreground leading-relaxed">
                      {settings?.[`bishop_bio_p2_${lang}`] || settings?.bishop_bio_p2 || "Sa vision d'une Église engagée socialement a permis le développement d'infrastructures scolaires, médicales et agricoles durables dans tout le diocèse."}
                    </p>
                  </div>

                  {/* Message */}
                  <div className="mt-8 p-6 bg-slate-50 rounded-2xl border-l-4 border-primary shadow-sm">
                    <div className="flex items-center gap-2 text-primary mb-2">
                      <Quote className="h-5 w-5" />
                      <span className="text-xs font-bold uppercase tracking-widest">Message Pastoral</span>
                    </div>
                    <p className="font-heading text-base italic text-foreground leading-relaxed">
                      « {bishopMessage} »
                    </p>
                    <p className="font-body text-muted-foreground text-xs mt-3 font-semibold">
                      — {bishopName}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </section>

        {/* Team Section */}
        {!isLoading && (
          <section className="section-padding section-alt bg-slate-50 border-t border-slate-200/60">
            <div className="container mx-auto max-w-6xl">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-16"
              >
                <span className="text-xs font-black uppercase tracking-[0.2em] text-primary block mb-2">
                  {presentation?.team_badge || t("leadership", "LEADERSHIP")}
                </span>
                <h2 className="font-heading text-3xl md:text-5xl font-bold text-foreground mb-4">
                  {presentation?.team_title || settings?.[`team_title_${lang}`] || settings?.team_title || t("team_title_default", "L'équipe diocésaine")}
                </h2>
                <p className="font-body text-muted-foreground text-lg max-w-2xl mx-auto">
                  {presentation?.team_description || settings?.[`team_description_${lang}`] || settings?.team_description || t("team_desc_default", "Les responsables qui accompagnent la vie pastorale et administrative du diocèse au quotidien.")}
                </p>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {displayTeam.length === 0 ? (
                  <div className="col-span-full text-center py-16 bg-white rounded-3xl border border-dashed border-slate-200">
                    <Users className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-muted-foreground">{t("team_empty", "Aucun membre de l'équipe enregistré.")}</p>
                  </div>
                ) : displayTeam.map((member, index) => (
                  <motion.div
                    key={member.id || index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: index * 0.08 }}
                    className="bg-white rounded-3xl border border-slate-100 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group flex flex-col"
                  >
                    <div className="aspect-[4/3] overflow-hidden relative bg-slate-100">
                      {member.image_display ? (
                        <img
                          src={member.image_display}
                          alt={member.name}
                          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-400">
                          <Users className="w-16 h-16 opacity-50" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary font-body text-xs font-bold uppercase tracking-wider mb-3">
                          {member[`role_${lang}`] || member.role}
                        </span>
                        <h3 className="font-heading text-xl font-bold text-foreground mb-2">{member.name}</h3>
                        <p className="font-body text-muted-foreground text-sm leading-relaxed">
                          {member[`description_${lang}`] || member.description}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Leadership;
