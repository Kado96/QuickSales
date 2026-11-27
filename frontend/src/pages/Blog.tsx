import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Loader2,
  TrendingUp,
  BarChart3,
  ExternalLink,
  Search,
  Filter,
  Sparkles,
  ArrowRight,
  Database,
  Layers
} from "lucide-react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useAutoBlogPosts } from "@/hooks/useApi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const Blog = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const { data: posts = [], isLoading, isError, refetch } = useAutoBlogPosts();

  // Extraction dynamique des catégories disponibles
  const categories = [
    { key: "all", label: "Tous les articles" },
    { key: "statistiques", label: "Statistiques BurundiFoodPrice" },
    ...Array.from(new Set(posts.map((p) => p.category)))
      .filter((c) => c && c !== "statistiques")
      .map((c) => ({ key: c, label: c.charAt(0).toUpperCase() + c.slice(1) })),
  ];

  // Filtrage selon catégorie et recherche
  const filteredPosts = posts.filter((post) => {
    const matchesCat =
      selectedCategory === "all" ||
      post.category?.toLowerCase() === selectedCategory.toLowerCase();
    const matchesSearch =
      searchTerm.trim() === "" ||
      post.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.summary?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const featuredPost = filteredPosts.length > 0 ? filteredPosts[0] : null;
  const standardPosts = filteredPosts.length > 0 ? filteredPosts.slice(1) : [];

  return (
    <div className="min-h-screen bg-[#FDFDFD] font-body selection:bg-primary/10 flex flex-col">
      <Header />

      {/* --- HERO BANNER --- */}
      <section className="relative pt-36 pb-20 md:pt-44 md:pb-28 overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/20 blur-[140px] pointer-events-none rounded-full" />
        <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:24px_24px] opacity-20" />

        <div className="container mx-auto px-6 lg:px-12 relative z-10 text-center max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/15 mb-6"
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">
              Analyses, Marché & Statistiques
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-4xl md:text-6xl font-heading font-black tracking-tight leading-[1.1] mb-6"
          >
            Blog & Statistiques <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              BurundiFoodPrice
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-base md:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed font-light"
          >
            Accédez aux derniers rapports automatisés, aux tendances des prix des denrées alimentaires et aux analyses détaillées des marchés du Burundi.
          </motion.p>

          {/* Recherche rapide */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-10 max-w-xl mx-auto relative"
          >
            <div className="relative flex items-center">
              <Search className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Rechercher un rapport, un produit ou une tendance..."
                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all text-sm shadow-xl"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-4 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Effacer
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* --- FILTRES DE CATÉGORIE --- */}
      <section className="container mx-auto px-6 lg:px-12 -mt-7 relative z-20">
        <div className="bg-white rounded-2xl p-2.5 shadow-xl shadow-slate-900/5 border border-slate-100 flex flex-wrap items-center justify-center gap-2 max-w-fit mx-auto">
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setSelectedCategory(cat.key)}
              className={`px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 ${
                selectedCategory === cat.key
                  ? "bg-slate-900 text-white shadow-md shadow-slate-900/20 scale-105"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              {cat.key === "statistiques" && <BarChart3 className="w-3.5 h-3.5 text-emerald-500" />}
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* --- CORPS PRINCIPAL --- */}
      <main className="container mx-auto px-6 lg:px-12 max-w-7xl py-14 flex-1">
        {/* Loading State */}
        {isLoading && (
          <div className="py-24 flex flex-col items-center justify-center gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
            <p className="text-slate-400 font-medium text-sm">Chargement des rapports & statistiques...</p>
          </div>
        )}

        {/* Error State */}
        {isError && !isLoading && (
          <div className="py-20 text-center max-w-md mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-4">
              <Database className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Impossible de charger les articles</h3>
            <p className="text-slate-500 text-sm mb-6 leading-relaxed">
              Le service d'actualités et statistiques est temporairement indisponible. Veuillez réessayer dans quelques instants.
            </p>
            <Button onClick={() => refetch()} variant="outline" className="rounded-xl font-semibold">
              Réessayer
            </Button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !isError && filteredPosts.length === 0 && (
          <div className="py-24 text-center max-w-md mx-auto">
            <div className="w-16 h-16 rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
              <Layers className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Aucun article trouvé</h3>
            <p className="text-slate-500 text-sm leading-relaxed mb-6">
              Aucun rapport ne correspond à vos filtres actuels. Consultez tous les articles ou réinitialisez votre recherche.
            </p>
            <Button
              onClick={() => {
                setSelectedCategory("all");
                setSearchTerm("");
              }}
              variant="outline"
              className="rounded-xl"
            >
              Réinitialiser les filtres
            </Button>
          </div>
        )}

        {/* --- ARTICLE EN VEDETTE (FEATURED) --- */}
        {!isLoading && !isError && featuredPost && (
          <div className="mb-14">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="group relative rounded-3xl overflow-hidden bg-gradient-to-br from-slate-900 via-slate-850 to-slate-950 text-white p-8 md:p-12 border border-slate-800 shadow-2xl hover:shadow-primary/10 transition-all duration-500"
            >
              <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 max-w-3xl space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                  <Badge className="bg-emerald-500 text-white font-bold text-xs uppercase px-3 py-1 rounded-lg">
                    {featuredPost.category || "Statistiques"}
                  </Badge>

                  {featuredPost.collecte_count !== undefined && featuredPost.collecte_count !== null && (
                    <Badge variant="outline" className="text-slate-300 border-white/20 bg-white/5 font-semibold text-xs px-3 py-1 rounded-lg">
                      {featuredPost.collecte_count} collectes analysées
                    </Badge>
                  )}

                  <span className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {featuredPost.collecte_date || new Date(featuredPost.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl md:text-4xl font-heading font-black tracking-tight leading-snug">
                  <Link
                    to={`/blog/${featuredPost.slug || featuredPost.id}`}
                    className="hover:text-emerald-300 transition-colors"
                  >
                    {featuredPost.title}
                  </Link>
                </h2>

                <p className="text-slate-300 text-sm md:text-base leading-relaxed line-clamp-3 font-light">
                  {featuredPost.summary || featuredPost.content?.slice(0, 200)}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-4">
                  {featuredPost.stats_url && (
                    <a
                      href={featuredPost.stats_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-xs uppercase tracking-wider hover:from-emerald-400 hover:to-teal-400 shadow-lg shadow-emerald-500/25 transition-all transform active:scale-95"
                    >
                      <BarChart3 className="w-4 h-4" />
                      Consulter les Statistiques en Direct
                      <ExternalLink className="w-3.5 h-3.5 ml-1" />
                    </a>
                  )}

                  <Link to={`/blog/${featuredPost.slug || featuredPost.id}`}>
                    <Button
                      variant="outline"
                      className="rounded-xl border-white/20 text-white hover:bg-white/10 text-xs font-bold uppercase tracking-wider h-11"
                    >
                      Lire le rapport complet
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* --- GRILLE DES ARTICLES STANDARDS --- */}
        {!isLoading && !isError && standardPosts.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl md:text-2xl font-heading font-black text-slate-900 tracking-tight">
                Tous les rapports récents
              </h3>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                {standardPosts.length} article{standardPosts.length > 1 ? "s" : ""}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {standardPosts.map((post, index) => (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05, duration: 0.4 }}
                  className="group flex flex-col bg-white rounded-3xl p-7 border border-slate-100 shadow-xl shadow-slate-100/50 hover:shadow-2xl hover:shadow-emerald-500/10 hover:border-emerald-200 transition-all duration-300"
                >
                  {/* Badges & Méta */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 font-bold text-[10px] uppercase tracking-wider px-3 py-1 rounded-lg">
                      {post.category || "Statistiques"}
                    </Badge>

                    {post.collecte_count !== undefined && post.collecte_count !== null && (
                      <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                        <TrendingUp className="w-3 h-3 text-emerald-500" />
                        {post.collecte_count} collectes
                      </span>
                    )}
                  </div>

                  {/* Date */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium mb-3">
                    <Calendar className="w-3.5 h-3.5" />
                    {post.collecte_date || new Date(post.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })}
                  </div>

                  {/* Titre */}
                  <h4 className="text-lg font-heading font-black text-slate-900 leading-snug group-hover:text-emerald-600 transition-colors mb-3 line-clamp-2">
                    <Link to={`/blog/${post.slug || post.id}`}>
                      {post.title}
                    </Link>
                  </h4>

                  {/* Résumé */}
                  <p className="text-slate-500 text-sm leading-relaxed line-clamp-3 mb-6 flex-1 font-light">
                    {post.summary || post.content?.slice(0, 140)}
                  </p>

                  {/* Actions & Bouton Statistiques en Direct */}
                  <div className="pt-4 border-t border-slate-100 flex flex-col gap-2.5">
                    {post.stats_url && (
                      <a
                        href={post.stats_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-sm shadow-emerald-600/20 active:scale-95"
                      >
                        <BarChart3 className="w-3.5 h-3.5" />
                        Consulter les Statistiques en Direct
                        <ExternalLink className="w-3 h-3 ml-0.5" />
                      </a>
                    )}

                    <Link
                      to={`/blog/${post.slug || post.id}`}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs uppercase tracking-wider transition-colors"
                    >
                      Détails de l'article
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Blog;
