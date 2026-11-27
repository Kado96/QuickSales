import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase,
  Building2,
  ChevronDown,
  ChevronUp,
  Compass,
  Filter,
  GraduationCap,
  Layers,
  Loader2,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
  UserCheck,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import OpportunityCard from "@/components/opportunities/OpportunityCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useOpportunitiesCatalog,
  useOpportunitiesFeed,
  useTaxonomyCategories,
} from "@/hooks/useApi";
import type { Opportunity } from "@/lib/types";

const OPPORTUNITY_TYPE_OPTIONS = [
  { value: "all", label: "Tous les types" },
  { value: "job", label: "Emploi" },
  { value: "internship", label: "Stage" },
  { value: "freelance", label: "Freelance / Prestation" },
  { value: "mission", label: "Mission terrain" },
  { value: "training", label: "Formation / Programme" },
];

const WORK_MODE_OPTIONS = [
  { value: "all", label: "Tous les modes" },
  { value: "onsite", label: "Présentiel" },
  { value: "remote", label: "Télétravail" },
  { value: "hybrid", label: "Hybride" },
];

const Opportunities = () => {
  const {
    data: feedData,
    isLoading: loadingFeed,
    isError: feedError,
    refetch: refetchFeed,
  } = useOpportunitiesFeed();

  const { data: categories = [] } = useTaxonomyCategories();

  // Interactive Catalog Ribbon state ("Afficher tout le catalogue")
  const [isCatalogExpanded, setIsCatalogExpanded] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedWorkMode, setSelectedWorkMode] = useState<string>("all");
  const [catalogPage, setCatalogPage] = useState<number>(1);

  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setCatalogPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch full catalog via GET /api/opportunities/ when ribbon is expanded
  const {
    data: catalogData,
    isLoading: loadingCatalog,
    isFetching: fetchingCatalog,
  } = useOpportunitiesCatalog(
    {
      search: debouncedSearch || undefined,
      category: selectedCategory !== "all" ? selectedCategory : undefined,
      opportunity_type: selectedType !== "all" ? selectedType : undefined,
      work_mode: selectedWorkMode !== "all" ? selectedWorkMode : undefined,
      page: catalogPage,
    },
    isCatalogExpanded
  );

  // Automatically expand catalog when visitor has no profile so opportunities remain visible
  useEffect(() => {
    if (feedData && !feedData.has_profile && !isCatalogExpanded) {
      setIsCatalogExpanded(true);
    }
  }, [feedData, isCatalogExpanded]);

  const handleResetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setSelectedCategory("all");
    setSelectedType("all");
    setSelectedWorkMode("all");
    setCatalogPage(1);
  };

  const hasActiveFilters =
    Boolean(debouncedSearch) ||
    selectedCategory !== "all" ||
    selectedType !== "all" ||
    selectedWorkMode !== "all";

  const recommendedList = feedData?.recommended ?? [];
  const similarList = feedData?.similar ?? [];
  const catalogTotalCount = feedData?.counts?.catalog_total ?? catalogData?.count ?? 0;
  const catalogItems = catalogData?.results ?? [];

  return (
    <div className="min-h-screen bg-[#f8fafc] font-body flex flex-col">
      <Header />

      {/* Hero Section (Dark background to match transparent Header) */}
      <section className="relative bg-slate-950 text-white pt-36 pb-16 overflow-hidden">
        <div className="absolute -top-20 right-0 w-[28rem] h-[28rem] bg-primary/20 rounded-full blur-[130px]" />
        <div className="absolute bottom-0 -left-16 w-80 h-80 bg-accent/15 rounded-full blur-[120px]" />

        <div className="container mx-auto px-6 lg:px-12 relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <Badge className="mb-4 bg-primary/20 text-primary border border-primary/30 px-4 py-1 text-xs uppercase tracking-widest">
                <Compass className="w-3.5 h-3.5 mr-2" />
                Moteur d&apos;Opportunités
              </Badge>
              <h1 className="font-heading text-3xl md:text-5xl font-black tracking-tight mb-4">
                Des opportunités ciblées selon votre profil
              </h1>
              <p className="text-slate-300 text-base md:text-lg leading-relaxed">
                Découvrez les offres qui correspondent le mieux à votre domaine, votre diplôme et
                vos compétences, ou explorez l&apos;ensemble du catalogue sans restriction.
              </p>
            </div>

            {/* Profile status card */}
            <div className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-3xl p-5 w-full lg:w-96 shadow-2xl">
              {feedData?.has_profile ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4" />
                      Matching personnalisé actif
                    </span>
                    <span className="text-sm font-black text-white">
                      Profil à {feedData.profile_completion}%
                    </span>
                  </div>
                  <Progress value={feedData.profile_completion} className="h-2 bg-white/15" />
                  <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                    <div className="rounded-xl bg-white/5 p-2">
                      <p className="text-lg font-black text-emerald-400">
                        {feedData.counts.recommended}
                      </p>
                      <p className="text-[11px] text-slate-300">Recommandées</p>
                    </div>
                    <div className="rounded-xl bg-white/5 p-2">
                      <p className="text-lg font-black text-amber-300">
                        {feedData.counts.similar}
                      </p>
                      <p className="text-[11px] text-slate-300">Similaires</p>
                    </div>
                    <div className="rounded-xl bg-white/5 p-2">
                      <p className="text-lg font-black text-white">
                        {feedData.counts.catalog_total}
                      </p>
                      <p className="text-[11px] text-slate-300">Catalogue</p>
                    </div>
                  </div>
                  <Link to="/profil" className="block">
                    <Button
                      id="opportunities-edit-profile-btn"
                      name="opportunities_edit_profile"
                      variant="secondary"
                      size="sm"
                      className="w-full rounded-xl font-bold"
                    >
                      Mettre à jour mon profil
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm font-bold text-white">
                    Activez le matching personnalisé !
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Connectez-vous et complétez votre profil candidat pour obtenir votre score de
                    compatibilité (%) sur chaque opportunité.
                  </p>
                  <Link to="/profil" className="block">
                    <Button
                      id="opportunities-complete-profile-btn"
                      name="opportunities_complete_profile"
                      className="w-full rounded-xl font-bold gap-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      Compléter mon profil
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Feed & Catalog */}
      <main className="flex-1 container mx-auto px-6 lg:px-12 py-12 space-y-14">
        {loadingFeed ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
            <p className="text-slate-500 font-medium">
              Calcul de vos opportunités personnalisées...
            </p>
          </div>
        ) : feedError ? (
          <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-8 text-center space-y-4">
            <p className="text-slate-800 font-semibold">
              Impossible de charger le flux d&apos;opportunités pour le moment.
            </p>
            <Button
              id="retry-opportunities-feed-btn"
              name="retry_opportunities_feed"
              onClick={() => refetchFeed()}
              variant="outline"
              className="rounded-xl"
            >
              Réessayer
            </Button>
          </div>
        ) : (
          <>
            {/* SECTION 1 : Recommandées pour vous */}
            <section aria-labelledby="section-recommended-heading" className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-2xl bg-emerald-500/15 text-emerald-600">
                      <Sparkles className="w-5 h-5" />
                    </span>
                    <h2
                      id="section-recommended-heading"
                      className="font-heading text-2xl md:text-3xl font-black text-slate-900"
                    >
                      Recommandées pour vous
                    </h2>
                    <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-100">
                      {recommendedList.length}
                    </Badge>
                  </div>
                  <p className="text-slate-500 text-sm mt-1">
                    Opportunités avec un score de compatibilité supérieur ou égal à 60%.
                  </p>
                </div>
              </div>

              {!feedData?.has_profile ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center space-y-3">
                  <p className="text-slate-700 font-semibold">
                    Votre profil candidat n&apos;est pas encore renseigné.
                  </p>
                  <p className="text-sm text-slate-500 max-w-lg mx-auto">
                    Complétez vos catégories, diplôme et compétences sur la page Profil pour voir
                    apparaître vos meilleures correspondances ici.
                  </p>
                  <Link to="/profil" className="inline-block pt-1">
                    <Button
                      id="recommended-empty-profile-cta"
                      name="recommended_empty_profile_cta"
                      className="rounded-xl gap-2"
                    >
                      <UserCheck className="w-4 h-4" />
                      Configurer mon profil
                    </Button>
                  </Link>
                </div>
              ) : recommendedList.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center space-y-3">
                  <p className="text-slate-700 font-semibold">
                    Aucune opportunité n&apos;atteint encore 60% de compatibilité.
                  </p>
                  <p className="text-sm text-slate-500 max-w-lg mx-auto">
                    Enrichissez vos compétences clés et formations pour augmenter votre score, ou
                    consultez les opportunités similaires et le catalogue complet ci-dessous.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {recommendedList.map((opp) => (
                    <OpportunityCard
                      key={opp.id}
                      opportunity={opp}
                      variant="recommended"
                      onSelect={setSelectedOpportunity}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* SECTION 2 : Opportunités similaires */}
            <section aria-labelledby="section-similar-heading" className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-2xl bg-amber-500/15 text-amber-600">
                      <Layers className="w-5 h-5" />
                    </span>
                    <h2
                      id="section-similar-heading"
                      className="font-heading text-2xl md:text-3xl font-black text-slate-900"
                    >
                      Opportunités similaires
                    </h2>
                    <Badge variant="outline" className="bg-amber-50 text-amber-800 border-amber-200">
                      {similarList.length}
                    </Badge>
                  </div>
                  <p className="text-slate-500 text-sm mt-1">
                    Offres proches de votre secteur d&apos;activité ou avec un sous-score de
                    compatibilité intermédiaire.
                  </p>
                </div>
              </div>

              {similarList.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                  {feedData?.has_profile
                    ? "Aucune opportunité similaire supplémentaire n'est disponible pour le moment."
                    : "Complétez votre catégorie principale pour découvrir les opportunités similaires à votre secteur."}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {similarList.map((opp) => (
                    <OpportunityCard
                      key={opp.id}
                      opportunity={opp}
                      variant="similar"
                      onSelect={setSelectedOpportunity}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* SECTION 3 : Ruban interactif "Afficher tout le catalogue" */}
            <section aria-labelledby="section-catalog-heading" className="space-y-6">
              <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-slate-800 text-white p-6 md:p-8 shadow-xl border border-slate-800">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h2
                        id="section-catalog-heading"
                        className="font-heading text-2xl font-black"
                      >
                        Catalogue complet des opportunités
                      </h2>
                      <Badge className="bg-white/15 text-white border-white/20 hover:bg-white/20">
                        {catalogTotalCount} disponibles
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-300">
                      Parcourez toutes les opportunités publiées sans filtre algorithmique, avec
                      recherche et filtres par catégorie ou type.
                    </p>
                  </div>

                  <Button
                    id="toggle-full-catalog-ribbon-btn"
                    name="toggle_full_catalog_ribbon"
                    type="button"
                    size="lg"
                    onClick={() => setIsCatalogExpanded((prev) => !prev)}
                    className="rounded-2xl font-bold gap-2 bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/25 shrink-0"
                  >
                    {isCatalogExpanded ? (
                      <>
                        Masquer le catalogue
                        <ChevronUp className="w-5 h-5" />
                      </>
                    ) : (
                      <>
                        Afficher tout le catalogue
                        <ChevronDown className="w-5 h-5" />
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <AnimatePresence>
                {isCatalogExpanded && (
                  <motion.div
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-6"
                  >
                    {/* Barre de recherche & Filtres */}
                    <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                          <Filter className="w-4 h-4 text-primary" />
                          Filtrer le catalogue
                        </div>
                        {hasActiveFilters && (
                          <Button
                            id="reset-catalog-filters-btn"
                            name="reset_catalog_filters"
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleResetFilters}
                            className="text-xs text-slate-500 hover:text-primary gap-1.5"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Réinitialiser
                          </Button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="md:col-span-1 space-y-1.5">
                          <Label htmlFor="catalog-search-input">Recherche</Label>
                          <div className="relative">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <Input
                              id="catalog-search-input"
                              name="catalog_search"
                              placeholder="Titre, entreprise, lieu..."
                              className="pl-9"
                              value={searchInput}
                              onChange={(e) => setSearchInput(e.target.value)}
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="catalog-category-select">Catégorie</Label>
                          <Select
                            value={selectedCategory}
                            onValueChange={(val) => {
                              setSelectedCategory(val);
                              setCatalogPage(1);
                            }}
                          >
                            <SelectTrigger id="catalog-category-select" name="catalog_category">
                              <SelectValue placeholder="Toutes les catégories" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">Toutes les catégories</SelectItem>
                              {categories.map((cat) => (
                                <SelectItem key={cat.id} value={String(cat.id)}>
                                  {cat.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="catalog-type-select">Type d&apos;opportunité</Label>
                          <Select
                            value={selectedType}
                            onValueChange={(val) => {
                              setSelectedType(val);
                              setCatalogPage(1);
                            }}
                          >
                            <SelectTrigger id="catalog-type-select" name="catalog_type">
                              <SelectValue placeholder="Tous les types" />
                            </SelectTrigger>
                            <SelectContent>
                              {OPPORTUNITY_TYPE_OPTIONS.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value}>
                                  {opt.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="catalog-work-mode-select">Mode de travail</Label>
                          <Select
                            value={selectedWorkMode}
                            onValueChange={(val) => {
                              setSelectedWorkMode(val);
                              setCatalogPage(1);
                            }}
                          >
                            <SelectTrigger id="catalog-work-mode-select" name="catalog_work_mode">
                              <SelectValue placeholder="Tous les modes" />
                            </SelectTrigger>
                            <SelectContent>
                              {WORK_MODE_OPTIONS.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value}>
                                  {opt.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>

                    {/* Liste complète du catalogue */}
                    {loadingCatalog ? (
                      <div className="flex items-center justify-center py-16 gap-3">
                        <Loader2 className="w-8 h-8 text-primary animate-spin" />
                        <span className="text-slate-500">Chargement du catalogue complet...</span>
                      </div>
                    ) : catalogItems.length === 0 ? (
                      <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center space-y-3">
                        <p className="text-slate-700 font-semibold">
                          Aucune opportunité ne correspond à ces critères.
                        </p>
                        {hasActiveFilters && (
                          <Button
                            id="empty-catalog-reset-btn"
                            name="empty_catalog_reset"
                            variant="outline"
                            onClick={handleResetFilters}
                            className="rounded-xl"
                          >
                            Effacer les filtres
                          </Button>
                        )}
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                          <span>
                            {catalogData?.count ?? catalogItems.length} opportunité(s) trouvée(s)
                            {fetchingCatalog ? " (mise à jour...)" : ""}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          {catalogItems.map((opp) => (
                            <OpportunityCard
                              key={opp.id}
                              opportunity={opp}
                              variant="catalog"
                              onSelect={setSelectedOpportunity}
                            />
                          ))}
                        </div>

                        {(catalogData?.previous || catalogData?.next) && (
                          <div className="flex items-center justify-center gap-3 pt-4">
                            <Button
                              id="catalog-prev-page-btn"
                              name="catalog_prev_page"
                              type="button"
                              variant="outline"
                              disabled={!catalogData?.previous}
                              onClick={() => setCatalogPage((p) => Math.max(1, p - 1))}
                              className="rounded-xl"
                            >
                              Page précédente
                            </Button>
                            <span className="text-sm font-semibold text-slate-600">
                              Page {catalogPage}
                            </span>
                            <Button
                              id="catalog-next-page-btn"
                              name="catalog_next_page"
                              type="button"
                              variant="outline"
                              disabled={!catalogData?.next}
                              onClick={() => setCatalogPage((p) => p + 1)}
                              className="rounded-xl"
                            >
                              Page suivante
                            </Button>
                          </div>
                        )}
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          </>
        )}
      </main>

      {/* Detail & Match Breakdown Dialog */}
      <Dialog
        open={Boolean(selectedOpportunity)}
        onOpenChange={(open) => !open && setSelectedOpportunity(null)}
      >
        <DialogContent className="max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl">
          {selectedOpportunity && (
            <>
              <DialogHeader className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  {selectedOpportunity.category_detail && (
                    <Badge variant="secondary">{selectedOpportunity.category_detail.name}</Badge>
                  )}
                  {selectedOpportunity.subcategory_detail && (
                    <Badge variant="outline">
                      {selectedOpportunity.subcategory_detail.name}
                    </Badge>
                  )}
                  {selectedOpportunity.match_score !== null && (
                    <Badge className="bg-emerald-500 text-white">
                      <Sparkles className="w-3 h-3 mr-1" />
                      {selectedOpportunity.match_score}% Match
                    </Badge>
                  )}
                </div>
                <DialogTitle className="font-heading text-2xl font-black text-slate-900">
                  {selectedOpportunity.title}
                </DialogTitle>
                <DialogDescription className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                  {selectedOpportunity.company_name && (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                      <Building2 className="w-4 h-4 text-primary" />
                      {selectedOpportunity.company_name}
                    </span>
                  )}
                  {selectedOpportunity.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      {selectedOpportunity.location}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="w-4 h-4 text-slate-400" />
                    {selectedOpportunity.opportunity_type_label} •{" "}
                    {selectedOpportunity.contract_type_label} ({selectedOpportunity.work_mode_label}
                    )
                  </span>
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6 pt-2">
                {/* Breakdown du score de matching */}
                {selectedOpportunity.match_breakdown && (
                  <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 space-y-3">
                    <p className="text-xs font-black uppercase tracking-wider text-primary">
                      Détail du score de compatibilité ({selectedOpportunity.match_score}%)
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div className="rounded-xl bg-white p-3 border border-slate-100">
                        <p className="text-slate-500">Catégorie</p>
                        <p className="text-base font-black text-slate-900">
                          {selectedOpportunity.match_breakdown.category.score}/
                          {selectedOpportunity.match_breakdown.category.max}
                        </p>
                      </div>
                      <div className="rounded-xl bg-white p-3 border border-slate-100">
                        <p className="text-slate-500">Diplôme</p>
                        <p className="text-base font-black text-slate-900">
                          {selectedOpportunity.match_breakdown.education.score}/
                          {selectedOpportunity.match_breakdown.education.max}
                        </p>
                      </div>
                      <div className="rounded-xl bg-white p-3 border border-slate-100">
                        <p className="text-slate-500">Compétences</p>
                        <p className="text-base font-black text-slate-900">
                          {selectedOpportunity.match_breakdown.skills.score}/
                          {selectedOpportunity.match_breakdown.skills.max}
                        </p>
                      </div>
                      <div className="rounded-xl bg-white p-3 border border-slate-100">
                        <p className="text-slate-500">Formations</p>
                        <p className="text-base font-black text-slate-900">
                          {selectedOpportunity.match_breakdown.training.score}/
                          {selectedOpportunity.match_breakdown.training.max}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Prérequis */}
                <div className="flex flex-wrap gap-3 text-xs">
                  {selectedOpportunity.min_education_level_detail && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-medium">
                      <GraduationCap className="w-4 h-4 text-primary" />
                      Diplôme min. : {selectedOpportunity.min_education_level_detail.name}
                    </div>
                  )}
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-medium">
                    Expérience min. : {selectedOpportunity.min_experience_years} an(s)
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-slate-900">Description de l&apos;offre</h4>
                  <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">
                    {selectedOpportunity.description}
                  </p>
                </div>

                {/* Compétences requises */}
                {selectedOpportunity.skills.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-slate-900">Compétences recherchées</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedOpportunity.skills.map((sk) => (
                        <Badge
                          key={sk.id}
                          variant={sk.requirement_type === "required" ? "default" : "outline"}
                          className="text-xs"
                        >
                          {sk.skill_name} ({sk.requirement_label})
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default Opportunities;
