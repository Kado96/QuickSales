import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, useScroll, useSpring } from "framer-motion";
import {
  Calendar,
  ChevronLeft,
  Share2,
  Loader2,
  TrendingUp,
  BarChart3,
  ExternalLink,
  Layers,
  ArrowRight,
  Sparkles
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useAutoBlogPost } from "@/hooks/useApi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const BlogPostDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: post, isLoading, isError } = useAutoBlogPost(slug);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (isError || !post) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Header />
        <div className="container mx-auto max-w-2xl px-6 py-32 text-center flex-1 flex flex-col justify-center items-center">
          <div className="w-16 h-16 rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
            <Layers className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">Article introuvable</h2>
          <p className="text-slate-500 mb-6">Le rapport ou l'article demandé n'existe pas ou a été déplacé.</p>
          <Link to="/blog">
            <Button className="rounded-xl bg-slate-900 text-white hover:bg-slate-800">
              <ChevronLeft className="w-4 h-4 mr-2" /> Retour au Blog
            </Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white md:bg-slate-50 flex flex-col">
      <Header />
      <motion.div className="fixed top-0 left-0 right-0 h-1 bg-emerald-500 origin-left z-[100]" style={{ scaleX }} />

      {/* --- HERO ARTICLE --- */}
      <section className="relative pt-36 pb-16 bg-slate-950 text-white overflow-hidden">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="container mx-auto max-w-4xl px-6 relative z-10">
          <div className="mb-6">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Retour aux articles
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-3 mb-6">
            <Badge className="bg-emerald-500 text-white font-bold text-xs uppercase px-3 py-1 rounded-lg">
              {post.category || "Statistiques"}
            </Badge>

            {post.collecte_count !== undefined && post.collecte_count !== null && (
              <Badge variant="outline" className="text-slate-300 border-white/20 bg-white/5 font-semibold text-xs px-3 py-1 rounded-lg">
                <TrendingUp className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                {post.collecte_count} collectes
              </Badge>
            )}

            <span className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {post.collecte_date || new Date(post.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-heading font-black tracking-tight leading-tight mb-6">
            {post.title}
          </h1>

          {post.summary && (
            <p className="text-slate-300 text-base md:text-lg leading-relaxed font-light border-l-2 border-emerald-500/50 pl-4 py-1 italic">
              « {post.summary} »
            </p>
          )}

          {/* Bouton CTA Direct */}
          {post.stats_url && (
            <div className="mt-8">
              <a
                href={post.stats_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-xs uppercase tracking-wider hover:from-emerald-400 hover:to-teal-400 shadow-xl shadow-emerald-500/20 transition-all transform active:scale-95"
              >
                <BarChart3 className="w-4 h-4" />
                Consulter les Statistiques en Direct
                <ExternalLink className="w-3.5 h-3.5 ml-1" />
              </a>
            </div>
          )}
        </div>
      </section>

      {/* --- CONTENU --- */}
      <main className="container mx-auto max-w-4xl px-6 py-12 flex-1">
        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-100">
          <div
            className="prose prose-slate max-w-none text-slate-800 leading-relaxed font-light whitespace-pre-line"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {/* Encart Statistiques interactif */}
          {post.stats_url && (
            <div className="mt-12 p-8 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-1 text-center md:text-left">
                <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-emerald-800">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  BurundiFoodPrice Observatoire
                </div>
                <h4 className="text-lg font-bold text-slate-900">
                  Visualiser toutes les courbes & graphiques complets
                </h4>
                <p className="text-xs text-slate-600">
                  Accédez directement aux relevés détaillés, marchés par marchés, sur la plateforme BurundiFoodPrice.
                </p>
              </div>

              <a
                href={post.stats_url}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-emerald-600/20 transition-all active:scale-95"
              >
                Ouvrir les Stats
                <ExternalLink className="w-4 h-4 ml-1" />
              </a>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-slate-100 pt-8 mt-12">
            <Link to="/blog">
              <Button variant="ghost" className="gap-2 text-slate-600">
                <ChevronLeft className="w-4 h-4" /> Retour à la liste
              </Button>
            </Link>

            <Button
              variant="outline"
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: post.title,
                    url: window.location.href,
                  });
                } else {
                  navigator.clipboard.writeText(window.location.href);
                  alert("Lien copié dans le presse-papier !");
                }
              }}
              className="gap-2 rounded-xl text-slate-600"
            >
              <Share2 className="w-4 h-4" /> Partager
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default BlogPostDetail;
