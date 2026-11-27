import { motion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import { useTimeline, useSiteSettings, useDiocesePresentation } from "@/hooks/useApi";
import { useTranslation } from "react-i18next";
import { Loader2, Church, Calendar, BookOpen } from "lucide-react";
import { DynamicImage } from "@/components/DynamicImage";

const Historique = () => {
  const { t, i18n } = useTranslation();
  // Normaliser la langue (ex: 'fr-FR' devient 'fr') pour correspondre aux clés de l'admin
  const lang = (i18n.language || "fr").split('-')[0].toLowerCase();
  
  const { data: apiTimeline, isLoading: loadingTimeline } = useTimeline();
  const { data: settings, isLoading: loadingSettings } = useSiteSettings();
  const { data: presentationList, isLoading: loadingPresentation } = useDiocesePresentation();
  const presentation = presentationList?.[0];

  const displayTimeline = apiTimeline && apiTimeline.length > 0
    ? [...apiTimeline].sort((a, b) => a.order - b.order)
    : [];

  const isLoading = loadingTimeline || loadingSettings || loadingPresentation;

  const historyImage = presentation?.history_image_display || settings?.history_image_display;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <PageHero
        title={presentation?.nav_history || t('diocese_history', "Historique")}
        subtitle={presentation?.[`organization_subtitle_${lang}`] || presentation?.organization_subtitle || settings?.[`history_subtitle_${lang}`] || settings?.history_subtitle_fr || "Des origines missionnaires à un diocèse enraciné au cœur de Makamba."}
      />
      <main>
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <section className="section-padding bg-background">
            <div className="container mx-auto max-w-4xl">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="rounded-2xl overflow-hidden mb-12 shadow-xl border border-border bg-slate-50"
              >
                {historyImage ? (
                  <img
                    src={historyImage}
                    alt="Historique de l'église anglicane"
                    className="w-full h-64 md:h-96 object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-64 md:h-96 bg-gradient-to-br from-slate-800 to-slate-950 flex flex-col items-center justify-center text-white p-6 text-center">
                    <Church className="h-16 w-16 text-primary/60 mb-4 animate-pulse" />
                    <h3 className="font-heading text-2xl font-bold">{presentation?.history_title || t('diocese_history', 'Histoire & Héritage')}</h3>
                    <p className="text-slate-400 text-sm mt-2 max-w-md">Diocèse Anglican de Makamba • Province de l'Église Anglicane du Burundi</p>
                  </div>
                )}
              </motion.div>
 
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="prose max-w-none mb-16"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-8 w-1.5 bg-primary rounded-full" />
                  <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground m-0">
                    {presentation?.history_title || settings?.[`history_intro_title_${lang}`] || settings?.history_intro_title_fr || "Les origines"}
                  </h2>
                </div>
                <p className="font-body text-muted-foreground text-lg leading-relaxed text-justify first-letter:text-5xl first-letter:font-bold first-letter:text-primary first-letter:mr-2 first-letter:float-left first-letter:leading-[0.85]">
                  {presentation?.history_text || settings?.[`history_intro_text_${lang}`] || settings?.history_intro_text_fr || "L'histoire de l'anglicanisme au Burundi remonte aux premières missions de la Church Missionary Society dans la région des Grands Lacs africains. Les missionnaires ont apporté non seulement la foi chrétienne, mais aussi des initiatives d'éducation et de santé qui ont marqué durablement les communautés locales."}
                </p>
                {presentation?.organization_text && (
                  <div className="mt-6 p-6 rounded-2xl bg-slate-50 border border-slate-100 font-body text-slate-700 leading-relaxed">
                    {presentation.organization_text}
                  </div>
                )}
              </motion.div>

              {/* Timeline */}
              <div className="text-center mb-12">
                <span className="text-xs font-black uppercase tracking-[0.2em] text-primary block mb-2">CHRONOLOGIE</span>
                <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">
                  {presentation?.history_title || "Les Grandes Étapes"}
                </h2>
              </div>

              <div className="relative">
                {/* Vertical line */}
                <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-border md:-translate-x-0.5" />

                <div className="space-y-10">
                  {displayTimeline.length === 0 ? (
                    <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                      <Calendar className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                      <p className="text-muted-foreground">Aucun événement historique enregistré.</p>
                    </div>
                  ) : displayTimeline.map((event, index) => (
                    <motion.div
                      key={event.id || index}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: index * 0.1 }}
                      className={`relative flex flex-col md:flex-row items-start gap-6 ${index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
                        }`}
                    >
                      {/* Dot */}
                      <div className="absolute left-4 md:left-1/2 w-4 h-4 bg-primary rounded-full -translate-x-1/2 mt-2 z-10 ring-4 ring-background shadow-md" />

                      {/* Content */}
                      <div className={`ml-12 md:ml-0 md:w-1/2 ${index % 2 === 0 ? "md:pr-12 md:text-right" : "md:pl-12"}`}>
                        <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary font-body text-xs font-bold uppercase tracking-wider mb-2">
                          {event.year}
                        </span>
                        <h3 className="font-heading text-xl font-bold text-foreground mb-2">
                          {event[`title_${lang}`] || event.title}
                        </h3>
                        {event.image_display && (
                          <div className="rounded-xl overflow-hidden mb-3 border border-border shadow-sm max-h-48">
                            <img
                              src={event.image_display}
                              alt={event.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <p className="font-body text-muted-foreground text-sm leading-relaxed">
                          {event[`description_${lang}`] || event.description}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Historique;
