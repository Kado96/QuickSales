import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  Expand,
  MapPin,
  Pause,
  Play,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  useAnnouncements,
  useMissionAxes,
  useParishes,
  useSiteSettings,
  useTimeline,
} from "@/hooks/useApi";
import type { Announcement } from "@/lib/types";

export interface FieldPhotoItem {
  id: string;
  src: string;
  title: string;
  caption?: string;
  tag: string;
  date?: string;
  link?: string;
}

interface FieldGalleryCarouselProps {
  /** Optional external photos override (useful for custom pages or tests). */
  photos?: FieldPhotoItem[];
  /** Auto-advance interval in milliseconds (defaults to 3600ms). */
  autoScrollIntervalMs?: number;
}

const DEFAULT_INTERVAL_MS = 3600;

/**
 * Normalizes a localized field from API objects with French fallback.
 */
function getLocalizedText(
  item: Record<string, any>,
  baseKey: string,
  lang: string,
  fallback = ""
): string {
  return item?.[`${baseKey}_${lang}`] || item?.[`${baseKey}_fr`] || item?.[baseKey] || fallback;
}

/**
 * Formats an ISO date string into a localized readable label.
 */
function formatPhotoDate(rawDate: string | undefined, lang: string): string | undefined {
  if (!rawDate) return undefined;
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toLocaleDateString(lang, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Responsive, brand-aligned (#ff642f / #383838) field photo carousel powered by
 * Embla Carousel and Framer Motion, with smooth pause-on-hover and lightbox preview.
 */
const FieldGalleryCarousel: React.FC<FieldGalleryCarouselProps> = ({
  photos: externalPhotos,
  autoScrollIntervalMs = DEFAULT_INTERVAL_MS,
}) => {
  const { t, i18n } = useTranslation();
  const lang = (i18n.language || "fr").split("-")[0].toLowerCase();

  const { data: settings } = useSiteSettings();
  const { data: announcements, isLoading: loadingAnnouncements } = useAnnouncements();
  const { data: parishes, isLoading: loadingParishes } = useParishes();
  const { data: timeline, isLoading: loadingTimeline } = useTimeline();
  const { data: missionAxes, isLoading: loadingAxes } = useMissionAxes();

  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);
  const [progressPercent, setProgressPercent] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedImageIds, setFailedImageIds] = useState<Record<string, boolean>>({});

  const elapsedRef = useRef(0);
  const lastTickRef = useRef<number | null>(null);

  // Respect user's reduced-motion preference
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // Build deduplicated field gallery items 100% dynamically from API/DB
  const items = useMemo<FieldPhotoItem[]>(() => {
    if (externalPhotos) return externalPhotos;

    const collected: FieldPhotoItem[] = [];
    const seenUrls = new Set<string>();

    const pushUnique = (item: FieldPhotoItem) => {
      const normalizedUrl = item.src?.trim();
      if (!normalizedUrl || seenUrls.has(normalizedUrl)) return;
      seenUrls.add(normalizedUrl);
      collected.push({ ...item, src: normalizedUrl });
    };

    const getCategoryLabel = (cat?: string) => {
      switch (cat) {
        case "temoignages":
          return t("cat_testimonials", "Témoignages");
        case "evenements":
          return t("cat_events", "Événements");
        case "nouvelles":
        case "nouvelle":
          return t("cat_news", "Actualités");
        default:
          return t("field_gallery_source_news", "Terrain & Actualités");
      }
    };

    // 1. Photos from Announcements & their multi-photo galleries (primary field source)
    const announcementList: Announcement[] = Array.isArray(announcements)
      ? announcements
      : (announcements as any)?.results || [];

    announcementList.forEach((story) => {
      const storyTitle = getLocalizedText(story, "title", lang, story.title || "QuickSales");
      const storyDate = formatPhotoDate(story.event_date || story.created_at, lang);
      const tag = story.category_display || getCategoryLabel(story.category);
      const link = `/actualites/${story.id}`;

      if (story.gallery && story.gallery.length > 0) {
        [...story.gallery]
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          .forEach((galleryImg, idx) => {
            if (galleryImg.image_url) {
              pushUnique({
                id: `announcement-${story.id}-gallery-${galleryImg.id ?? idx}`,
                src: galleryImg.image_url,
                title: storyTitle,
                caption: galleryImg.caption || undefined,
                tag,
                date: storyDate,
                link,
              });
            }
          });
      }

      if (story.image_display) {
        pushUnique({
          id: `announcement-${story.id}-cover`,
          src: story.image_display,
          title: storyTitle,
          tag,
          date: storyDate,
          link,
        });
      }
    });

    // 2. Photos from Agencies / Presence
    const parishList = Array.isArray(parishes) ? parishes : [];
    parishList.forEach((parish) => {
      if (parish.image_display) {
        pushUnique({
          id: `parish-${parish.id}`,
          src: parish.image_display,
          title: parish.name,
          caption: parish.zone,
          tag: t("field_gallery_source_agency", "Présence Nationale"),
          link: "/a-propos",
        });
      }
    });

    // 3. Photos from Timeline & Strategic Axes
    const timelineList = Array.isArray(timeline) ? timeline : [];
    timelineList.forEach((event) => {
      if (event.image_display) {
        pushUnique({
          id: `timeline-${event.id}`,
          src: event.image_display,
          title: getLocalizedText(event, "title", lang, event.title || "QuickSales"),
          caption: event.year,
          tag: t("field_gallery_source_activity", "Opérations"),
          link: "/a-propos/historique",
        });
      }
    });

    const axesList = Array.isArray(missionAxes) ? missionAxes : [];
    axesList.forEach((axe) => {
      if (axe.image_display) {
        pushUnique({
          id: `axe-${axe.id}`,
          src: axe.image_display,
          title: getLocalizedText(axe, "text", lang, axe.text || "QuickSales"),
          tag: t("field_gallery_source_activity", "Opérations"),
          link: "/a-propos/vision-mission",
        });
      }
    });

    return collected;
  }, [externalPhotos, announcements, parishes, timeline, missionAxes, lang, t]);

  const isLoading =
    !externalPhotos &&
    (loadingAnnouncements || loadingParishes || loadingTimeline || loadingAxes) &&
    items.length === 0;

  const isPaused =
    isHovered ||
    isFocused ||
    isDragging ||
    isManuallyPaused ||
    prefersReducedMotion ||
    lightboxIndex !== null ||
    items.length <= 1;

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: items.length > 1,
    align: "start",
    dragFree: true,
    duration: 40,
  });

  const syncCarouselState = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
    setScrollSnaps(emblaApi.scrollSnapList());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    syncCarouselState();

    const handlePointerDown = () => setIsDragging(true);
    const handlePointerUp = () => setIsDragging(false);

    emblaApi.on("select", syncCarouselState);
    emblaApi.on("reInit", syncCarouselState);
    emblaApi.on("pointerDown", handlePointerDown);
    emblaApi.on("pointerUp", handlePointerUp);

    return () => {
      emblaApi.off("select", syncCarouselState);
      emblaApi.off("reInit", syncCarouselState);
      emblaApi.off("pointerDown", handlePointerDown);
      emblaApi.off("pointerUp", handlePointerUp);
    };
  }, [emblaApi, syncCarouselState]);

  const scrollPrev = useCallback(() => {
    elapsedRef.current = 0;
    setProgressPercent(0);
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    elapsedRef.current = 0;
    setProgressPercent(0);
    emblaApi?.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback(
    (index: number) => {
      elapsedRef.current = 0;
      setProgressPercent(0);
      emblaApi?.scrollTo(index);
    },
    [emblaApi]
  );

  // Smooth RAF auto-scroll timer that freezes immediately when hovered/paused
  useEffect(() => {
    if (isPaused || !emblaApi) {
      lastTickRef.current = null;
      return;
    }

    let animationFrameId: number;

    const step = (timestamp: number) => {
      if (lastTickRef.current === null) {
        lastTickRef.current = timestamp;
      }
      const delta = timestamp - lastTickRef.current;
      lastTickRef.current = timestamp;

      elapsedRef.current += delta;
      const nextProgress = Math.min(100, (elapsedRef.current / autoScrollIntervalMs) * 100);
      setProgressPercent(nextProgress);

      if (elapsedRef.current >= autoScrollIntervalMs) {
        elapsedRef.current = 0;
        setProgressPercent(0);
        emblaApi.scrollNext();
      }

      animationFrameId = window.requestAnimationFrame(step);
    };

    animationFrameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(animationFrameId);
  }, [isPaused, emblaApi, autoScrollIntervalMs]);

  // Lightbox keyboard navigation
  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightboxIndex(null);
      } else if (event.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % items.length
        );
      } else if (event.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length
        );
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, items.length]);

  const sectionBadge =
    settings?.[`gallery_badge_${lang}`] ||
    settings?.gallery_badge_fr ||
    t("field_gallery_badge", "SUR LE TERRAIN");

  const sectionTitle =
    settings?.[`gallery_title_${lang}`] ||
    settings?.gallery_title_fr ||
    t("field_gallery_title", "QuickSales en action sur le terrain");

  const sectionSubtitle =
    settings?.[`gallery_subtitle_${lang}`] ||
    settings?.gallery_subtitle_fr ||
    t(
      "field_gallery_subtitle",
      "Immersion au cœur de nos collectes de données, activations marketing et opérations de distribution à travers le Burundi."
    );

  const statusLabel = isManuallyPaused
    ? t("field_gallery_paused_manual", "En pause")
    : isHovered
      ? t("field_gallery_paused_hover", "En pause au survol")
      : t("field_gallery_auto", "Défilement actif");

  const selectedPhoto =
    lightboxIndex !== null && items[lightboxIndex] ? items[lightboxIndex] : null;

  const formattedSlideCounter = `${String((selectedIndex % Math.max(items.length, 1)) + 1).padStart(2, "0")} / ${String(Math.max(items.length, 1)).padStart(2, "0")}`;

  return (
    <section
      aria-labelledby="field-gallery-heading"
      className="relative overflow-hidden bg-[#383838] text-white py-16 md:py-24"
    >
      {/* Ambient Brand Glow & Architectural Hairlines */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#ff642f]/60 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#ff642f]/40 to-transparent" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-0 w-[30rem] h-[30rem] rounded-full bg-[#ff642f]/15 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 w-[24rem] h-[24rem] rounded-full bg-black/40 blur-[120px]"
      />

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header + Controls Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10 md:mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ff642f]/15 border border-[#ff642f]/35 text-[#ff642f] text-xs font-bold uppercase tracking-[0.2em] mb-4">
              <Camera className="w-3.5 h-3.5" />
              <span>{sectionBadge}</span>
            </div>

            <h2
              id="field-gallery-heading"
              className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight mb-3"
            >
              {sectionTitle}
            </h2>

            <p className="font-body text-white/75 text-sm sm:text-base md:text-lg leading-relaxed">
              {sectionSubtitle}
            </p>
          </motion.div>

          {/* Interactive Controls */}
          {items.length > 0 && (
            <div className="flex flex-wrap items-center gap-3 self-start lg:self-end">
              {/* Live Auto-Scroll Status Indicator */}
              <div
                aria-live="polite"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#2c2c2c] border border-white/10 text-xs font-semibold text-white/80"
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isPaused ? "bg-white/40" : "bg-[#ff642f] animate-pulse"
                  }`}
                />
                <span>{statusLabel}</span>
              </div>

              {/* Manual Play/Pause Toggle */}
              {items.length > 1 && (
                <button
                  id="field-gallery-toggle-autoplay"
                  name="field_gallery_toggle_autoplay"
                  type="button"
                  onClick={() => setIsManuallyPaused((prev) => !prev)}
                  aria-label={
                    isManuallyPaused
                      ? t("field_gallery_play", "Lecture")
                      : t("field_gallery_pause", "Pause")
                  }
                  className="inline-flex items-center gap-1.5 h-11 px-4 rounded-full bg-[#2c2c2c] border border-white/15 text-xs font-bold uppercase tracking-wider text-white hover:border-[#ff642f] hover:bg-[#ff642f] transition-colors"
                >
                  {isManuallyPaused ? (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{t("field_gallery_play", "Lecture")}</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{t("field_gallery_pause", "Pause")}</span>
                    </>
                  )}
                </button>
              )}

              {/* Prev / Counter / Next */}
              {items.length > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    id="field-gallery-prev-btn"
                    name="field_gallery_prev"
                    type="button"
                    onClick={scrollPrev}
                    aria-label={t("field_gallery_prev", "Photo précédente")}
                    className="h-11 w-11 rounded-full bg-[#2c2c2c] border border-white/15 text-white flex items-center justify-center hover:bg-[#ff642f] hover:border-[#ff642f] transition-all active:scale-95"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <span className="text-xs font-mono font-bold text-white/70 px-1.5 tabular-nums">
                    {formattedSlideCounter}
                  </span>

                  <button
                    id="field-gallery-next-btn"
                    name="field_gallery_next"
                    type="button"
                    onClick={scrollNext}
                    aria-label={t("field_gallery_next", "Photo suivante")}
                    className="h-11 w-11 rounded-full bg-[#2c2c2c] border border-white/15 text-white flex items-center justify-center hover:bg-[#ff642f] hover:border-[#ff642f] transition-all active:scale-95"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((skeletonIdx) => (
              <div
                key={skeletonIdx}
                className="aspect-[4/3] rounded-2xl bg-[#2c2c2c] border border-white/10 animate-pulse"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          /* Clean Empty State when DB has no field photos yet */
          <div className="rounded-2xl bg-[#2c2c2c] border border-dashed border-white/15 p-10 md:p-14 text-center max-w-2xl mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-[#ff642f]/15 text-[#ff642f] flex items-center justify-center mx-auto mb-4">
              <Camera className="w-7 h-7" />
            </div>
            <p className="font-body text-white/80 text-sm md:text-base mb-6">
              {t(
                "field_gallery_empty",
                "Les photos de nos activités terrain publiées dans les actualités apparaîtront automatiquement ici."
              )}
            </p>
            <Link
              to="/actualites"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#ff642f] text-white font-body font-bold text-sm hover:bg-[#ff642f]/90 transition-all shadow-lg shadow-[#ff642f]/20"
            >
              {t("field_gallery_cta", "Explorer nos actualités terrain")}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          /* Embla Carousel Viewport (Pauses on Hover / Focus) */
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label={sectionTitle}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onFocusCapture={() => setIsFocused(true)}
            onBlurCapture={() => setIsFocused(false)}
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft") {
                event.preventDefault();
                scrollPrev();
              } else if (event.key === "ArrowRight") {
                event.preventDefault();
                scrollNext();
              }
            }}
            className="relative"
          >
            {/* Subtle edge fade on large screens */}
            <div className="overflow-hidden -mx-2 px-2" ref={emblaRef}>
              <div className="flex -ml-4 md:-ml-6">
                {items.map((item, idx) => {
                  const hasFailed = Boolean(failedImageIds[item.id]);

                  return (
                    <div
                      key={item.id}
                      role="group"
                      aria-roledescription="slide"
                      aria-label={`${idx + 1} / ${items.length}: ${item.title}`}
                      className="min-w-0 shrink-0 grow-0 pl-4 md:pl-6 basis-[86%] sm:basis-1/2 lg:basis-1/3"
                    >
                      <motion.article
                        whileHover={{ y: -6 }}
                        transition={{ duration: 0.25, ease: "easeOut" }}
                        className="group relative rounded-2xl overflow-hidden bg-[#2b2b2b] border border-white/10 hover:border-[#ff642f]/80 shadow-xl hover:shadow-[0_20px_45px_-15px_rgba(255,100,47,0.3)] transition-all duration-300 aspect-[4/3]"
                      >
                        {/* Image / Error Fallback */}
                        {hasFailed ? (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-[#2c2c2c] text-white/40 p-6 text-center">
                            <Camera className="w-10 h-10 mb-2 text-[#ff642f]/50" />
                            <span className="text-xs font-medium line-clamp-2">{item.title}</span>
                          </div>
                        ) : (
                          <img
                            src={item.src}
                            alt={item.caption ? `${item.title} - ${item.caption}` : item.title}
                            loading={idx < 3 ? "eager" : "lazy"}
                            onError={() =>
                              setFailedImageIds((prev) => ({ ...prev, [item.id]: true }))
                            }
                            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                          />
                        )}

                        {/* Brand Dark Gradient Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1e1e1e]/95 via-[#383838]/35 to-black/15 group-hover:via-[#383838]/45 transition-colors duration-300" />

                        {/* Top Bar: Category Pill + Zoom Button */}
                        <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 z-10">
                          <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#ff642f] text-white font-body text-[11px] font-bold uppercase tracking-wider shadow-md">
                            {item.tag}
                          </span>

                          <button
                            id={`field-gallery-expand-${idx}`}
                            name={`field_gallery_expand_${idx}`}
                            type="button"
                            onClick={() => setLightboxIndex(idx)}
                            aria-label={`${t("field_gallery_view_photo", "Agrandir la photo")}: ${item.title}`}
                            className="h-9 w-9 rounded-full bg-[#383838]/85 backdrop-blur-md border border-white/20 text-white flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-[#ff642f] hover:border-[#ff642f] transition-all"
                          >
                            <Expand className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Bottom Caption Overlay */}
                        <div className="absolute inset-x-0 bottom-0 p-5 z-10 flex flex-col gap-2">
                          <button
                            id={`field-gallery-card-open-${idx}`}
                            name={`field_gallery_card_open_${idx}`}
                            type="button"
                            onClick={() => setLightboxIndex(idx)}
                            className="text-left focus:outline-none group/title"
                          >
                            <h3 className="font-heading text-lg md:text-xl font-bold text-white leading-snug line-clamp-2 group-hover/title:text-[#ff642f] transition-colors">
                              {item.title}
                            </h3>
                            {item.caption && (
                              <p className="font-body text-xs md:text-sm text-white/80 line-clamp-1 mt-1">
                                {item.caption}
                              </p>
                            )}
                          </button>

                          <div className="flex items-center justify-between pt-2 border-t border-white/15 text-xs text-white/75">
                            <span className="inline-flex items-center gap-1.5">
                              {item.date ? (
                                <>
                                  <Calendar className="w-3.5 h-3.5 text-[#ff642f]" />
                                  {item.date}
                                </>
                              ) : (
                                <>
                                  <MapPin className="w-3.5 h-3.5 text-[#ff642f]" />
                                  Burundi
                                </>
                              )}
                            </span>

                            {item.link && (
                              <Link
                                to={item.link}
                                className="inline-flex items-center gap-1 font-bold text-[#ff642f] hover:text-white transition-colors"
                              >
                                <span>{t("field_gallery_view_article", "Voir le reportage")}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            )}
                          </div>
                        </div>

                        {/* Bottom Accent Bar on Hover */}
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#ff642f] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300" />
                      </motion.article>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Progress Bar + Dot Indicators + CTA */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-6">
              {/* Progress Bar & Dots */}
              <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                {items.length > 1 && (
                  <div
                    aria-hidden="true"
                    className="w-full sm:w-36 h-1 bg-white/15 rounded-full overflow-hidden"
                  >
                    <div
                      className="h-full bg-[#ff642f] transition-[width] duration-75 ease-linear"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                )}

                {scrollSnaps.length > 1 && (
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    {scrollSnaps.map((_, dotIndex) => (
                      <button
                        key={dotIndex}
                        id={`field-gallery-dot-${dotIndex}`}
                        name={`field_gallery_dot_${dotIndex}`}
                        type="button"
                        onClick={() => scrollTo(dotIndex)}
                        aria-label={`Slide ${dotIndex + 1}`}
                        aria-current={selectedIndex === dotIndex ? "true" : undefined}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          selectedIndex === dotIndex
                            ? "w-8 bg-[#ff642f]"
                            : "w-2 bg-white/30 hover:bg-white/60"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* CTA Link */}
              <Link
                to="/actualites"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-[#ff642f] border border-white/15 hover:border-[#ff642f] text-white font-body font-bold text-xs sm:text-sm transition-all shrink-0"
              >
                <span>{t("field_gallery_cta", "Explorer nos actualités terrain")}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Lightbox Modal for Full-Resolution Inspection */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={selectedPhoto.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-[110] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.2 }}
              onClick={(event) => event.stopPropagation()}
              className="relative w-full max-w-5xl rounded-3xl overflow-hidden bg-[#383838] border border-white/15 shadow-2xl"
            >
              {/* Close Button */}
              <button
                id="field-gallery-lightbox-close"
                name="field_gallery_lightbox_close"
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label={t("field_gallery_close", "Fermer l'aperçu")}
                className="absolute top-4 right-4 z-20 h-11 w-11 rounded-full bg-black/60 hover:bg-[#ff642f] text-white border border-white/20 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Lightbox Image */}
              <div className="relative bg-[#1e1e1e] max-h-[70vh] flex items-center justify-center overflow-hidden">
                <img
                  src={selectedPhoto.src}
                  alt={selectedPhoto.title}
                  className="w-full max-h-[70vh] object-contain"
                />

                {items.length > 1 && (
                  <>
                    <button
                      id="field-gallery-lightbox-prev"
                      name="field_gallery_lightbox_prev"
                      type="button"
                      onClick={() =>
                        setLightboxIndex((prev) =>
                          prev === null ? 0 : (prev - 1 + items.length) % items.length
                        )
                      }
                      aria-label={t("field_gallery_prev", "Photo précédente")}
                      className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-black/60 hover:bg-[#ff642f] text-white border border-white/20 flex items-center justify-center transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>

                    <button
                      id="field-gallery-lightbox-next"
                      name="field_gallery_lightbox_next"
                      type="button"
                      onClick={() =>
                        setLightboxIndex((prev) =>
                          prev === null ? 0 : (prev + 1) % items.length
                        )
                      }
                      aria-label={t("field_gallery_next", "Photo suivante")}
                      className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-black/60 hover:bg-[#ff642f] text-white border border-white/20 flex items-center justify-center transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Lightbox Metadata Bar */}
              <div className="p-5 sm:p-6 bg-[#383838] flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#ff642f] text-white text-[11px] font-bold uppercase tracking-wider">
                      {selectedPhoto.tag}
                    </span>
                    {selectedPhoto.date && (
                      <span className="text-xs text-white/65 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#ff642f]" />
                        {selectedPhoto.date}
                      </span>
                    )}
                  </div>
                  <h3 className="font-heading text-lg sm:text-xl font-bold text-white">
                    {selectedPhoto.title}
                  </h3>
                  {selectedPhoto.caption && (
                    <p className="font-body text-sm text-white/75">{selectedPhoto.caption}</p>
                  )}
                </div>

                {selectedPhoto.link && (
                  <Link
                    to={selectedPhoto.link}
                    onClick={() => setLightboxIndex(null)}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff642f] hover:bg-[#ff642f]/90 text-white font-body font-bold text-xs sm:text-sm transition-colors shrink-0"
                  >
                    <span>{t("field_gallery_view_article", "Voir le reportage")}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default FieldGalleryCarousel;
