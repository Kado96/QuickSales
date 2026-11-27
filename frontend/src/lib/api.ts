// Client API centralisé pour QuickSales
// Gère les appels vers le backend Django avec fallback
// ==============================================

import type {
    Announcement,
    Testimonial,
    Sermon,
    SermonCategory,
    SiteSettings,
    Parish,
    Ministry,
    MinistryPage,
    MissionAxe,
    VisionValue,
    TimelineEvent,
    TeamMember,
    DiocesePresentation,
    Comment,
    PaginatedResponse,
    TaxonomyCategory,
    TaxonomyEducationLevel,
    TaxonomySkill,
    CandidateProfile,
    CandidateProfileUpdatePayload,
    ProfileCVItem,
    Opportunity,
    OpportunitiesFeedResponse,
    AutoBlogPost,
} from './types';

import axios from 'axios';

// URL de base configurable via .env
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

/**
 * Instance Axios configurée pour l'API
 */
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    }
});

/**
 * Intercepteur pour ajouter le token JWT à chaque requête
 */
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

/**
 * Intercepteur pour gérer les réponses et les erreurs globales
 */
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Si l'erreur est 401 (Non autorisé), le token est probablement expirée ou invalide
        if (error.response && error.response.status === 401) {
            console.warn('[API] Erreur 401 détectée - Redirection vers login');

            // Ne pas rediriger si on est déjà sur la page de login ou si c'est une requête de refresh qui a échoué
            const isLoginRequest = error.config?.url?.includes('/login');
            const isRefreshRequest = error.config?.url?.includes('/refresh');
            const isLoginPage = window.location.pathname.includes('/admin/login');
            const isAdminRoute = window.location.pathname.startsWith('/admin');

            if (!isLoginRequest && !isRefreshRequest && !isLoginPage) {
                localStorage.removeItem('token');
                localStorage.removeItem('refresh');
                localStorage.removeItem('user');
                if (isAdminRoute) {
                    window.location.href = '/admin/login';
                }
            }
        }
        return Promise.reject(error);
    }
);

/**
 * Fonction fetch générique avec gestion d'erreurs (compatibilité descendante)
 * Retourne null en cas d'erreur (permet le fallback vers données statiques)
 */
async function apiFetch<T>(endpoint: string, options?: any): Promise<T | null> {
    try {
        const response = await api({
            url: endpoint,
            method: options?.method || 'GET',
            data: options?.body ? JSON.parse(options.body) : undefined,
            ...options
        });
        return response.data;
    } catch (error) {
        console.warn(`[API] Backend indisponible pour ${endpoint}:`, error);
        return null;
    }
}

export { api, API_BASE_URL };

// ==============================================
// Annonces / Actualités
// ==============================================

/**
 * Normalise le code de langue pour le backend (ex: 'fr-FR' -> 'fr')
 * Le backend attend un code de 2 caractères selon Announcement.LANGUAGE_CHOICES
 */
function normalizeLang(lang?: string): string {
    if (!lang) return 'fr';
    return lang.split('-')[0].toLowerCase();
}

/** Récupérer toutes les annonces actives */
export async function fetchAnnouncements(lang?: string): Promise<Announcement[] | null> {
    const language = normalizeLang(lang);
    const data = await apiFetch<PaginatedResponse<Announcement>>(`/api/announcements/?language=${language}`);
    return (Array.isArray(data) ? (data as any) : data?.results) ?? null;
}

/** Récupérer une annonce par ID */
export async function fetchAnnouncement(id: number): Promise<Announcement | null> {
    return apiFetch<Announcement>(`/api/announcements/${id}/`);
}

// ==============================================
// Commentaires
// ==============================================

/** Récupérer les commentaires d'un article */
export async function fetchComments(announcementId: number): Promise<Comment[] | null> {
    const data = await apiFetch<PaginatedResponse<Comment>>(`/api/announcements/comments/?announcement=${announcementId}`);
    return (Array.isArray(data) ? (data as any) : data?.results) ?? null;
}

/** Poster un commentaire sur un article */
export async function postComment(data: { announcement: number; parent?: number | null; author_name: string; author_email?: string; content: string }): Promise<Comment | null> {
    try {
        const response = await api.post('/api/announcements/comments/', data);
        return response.data;
    } catch (error) {
        console.warn('[API] Erreur lors du post de commentaire:', error);
        return null;
    }
}

// ==============================================
// Témoignages
// ==============================================

/** Récupérer tous les témoignages */
export async function fetchTestimonials(lang?: string): Promise<Testimonial[] | null> {
    const language = normalizeLang(lang);
    const data = await apiFetch<PaginatedResponse<Testimonial>>(`/api/testimonials/?language=${language}&status=published`);
    return (Array.isArray(data) ? (data as any) : data?.results) ?? null;
}

// ==============================================
// Sermons / Ressources
// ==============================================

/** Récupérer tous les sermons */
export async function fetchSermons(lang?: string): Promise<Sermon[] | null> {
    const language = normalizeLang(lang);
    const data = await apiFetch<PaginatedResponse<Sermon>>(`/api/sermons/?language=${language}`);
    return (Array.isArray(data) ? (data as any) : data?.results) ?? null;
}

/** Récupérer les sermons en vedette */
export async function fetchFeaturedSermons(lang?: string): Promise<Sermon[] | null> {
    const language = normalizeLang(lang);
    const data = await apiFetch<PaginatedResponse<Sermon>>(`/api/sermons/?featured=true&language=${language}`);
    return (Array.isArray(data) ? (data as any) : data?.results) ?? null;
}

/** Récupérer les catégories de sermons */
export async function fetchSermonCategories(): Promise<SermonCategory[] | null> {
    const data = await apiFetch<PaginatedResponse<SermonCategory>>('/api/sermons/categories/');
    return (Array.isArray(data) ? (data as any) : data?.results) ?? null;
}

// ==============================================
// Paramètres du site
// ==============================================

/** Récupérer les paramètres actuels du site */
export async function fetchSiteSettings(lang?: string): Promise<SiteSettings | null> {
    const language = normalizeLang(lang);
    return apiFetch<SiteSettings>(`/api/settings/current/?language=${language}`);
}


/** Récupère les paroisses */
export const fetchParishes = async (): Promise<Parish[] | null> => {
    const data = await apiFetch<PaginatedResponse<Parish>>(`/api/parishes/`);
    return (Array.isArray(data) ? (data as any) : data?.results) ?? null;
};

/** Récupère les ministères */
export const fetchMinistries = async (): Promise<Ministry[] | null> => {
  const data = await apiFetch<any>(`/api/ministries/`);
  if (!data) return null;
  // Handle both direct array (new) and paginated object (old/fallback)
  return Array.isArray(data) ? data : (data.results || []);
};

/** Récupère le contenu de la page ministères (Hero, etc.) */
export const fetchMinistryPage = async (): Promise<MinistryPage | null> => {
    return apiFetch<MinistryPage>(`/api/ministries/page/current/`);
};

// ==============================================
// Pages Statiques (Contenu Dynamique)
// ==============================================

/** Récupère la chronologie historique */
export const fetchTimeline = async (lang?: string): Promise<TimelineEvent[] | null> => {
    const language = normalizeLang(lang);
    const data = await apiFetch<PaginatedResponse<TimelineEvent>>(`/api/pages/timeline/?language=${language}`);
    return (Array.isArray(data) ? (data as any) : data?.results) ?? null;
};

/** Récupère les axes de mission */
export const fetchMissionAxes = async (lang?: string): Promise<MissionAxe[] | null> => {
    const language = normalizeLang(lang);
    const data = await apiFetch<PaginatedResponse<MissionAxe>>(`/api/pages/axes/?language=${language}`);
    return (Array.isArray(data) ? (data as any) : data?.results) ?? null;
};

/** Récupère les valeurs de la vision */
export const fetchVisionValues = async (lang?: string): Promise<VisionValue[] | null> => {
    const language = normalizeLang(lang);
    const data = await apiFetch<PaginatedResponse<VisionValue>>(`/api/pages/values/?language=${language}`);
    return (Array.isArray(data) ? (data as any) : data?.results) ?? null;
};

/** Récupère les membres de l'équipe */
export const fetchTeamMembers = async (lang?: string): Promise<TeamMember[] | null> => {
    const language = normalizeLang(lang);
    const data = await apiFetch<PaginatedResponse<TeamMember>>(`/api/pages/team/?language=${language}`);
    return (Array.isArray(data) ? (data as any) : data?.results) ?? null;
};

/** Récupère la présentation complète du diocèse (Singleton sous format Liste) */
export const fetchDiocesePresentation = async (lang?: string): Promise<DiocesePresentation[] | null> => {
    const language = normalizeLang(lang);
    const data = await apiFetch<PaginatedResponse<DiocesePresentation>>(`/api/pages/diocese-presentation/current/?language=${language}`);
    return (Array.isArray(data) ? (data as any) : data?.results) ?? null;
};

/** Récupère la présentation de la page paroisses */
export const fetchParoissesPresentation = async (lang?: string): Promise<any | null> => {
    const language = normalizeLang(lang);
    const data = await apiFetch<any>(`/api/pages/paroisses-presentation/current/?language=${language}`);
    return (Array.isArray(data) ? (data as any) : data?.results) ?? null;
};

/** Liker un commentaire */
export async function likeComment(commentId: number): Promise<{ likes: number } | null> {
    try {
        const response = await api.post(`/api/announcements/comments/${commentId}/like/`);
        return response.data;
    } catch (error) {
        console.warn('[API] Erreur lors du like:', error);
        return null;
    }
}

// ==============================================
// Taxonomie (Catégories, Niveaux d'études, Compétences)
// ==============================================

/** Récupérer toutes les catégories avec leurs sous-catégories actives */
export async function fetchTaxonomyCategories(): Promise<TaxonomyCategory[]> {
    const response = await api.get<TaxonomyCategory[] | PaginatedResponse<TaxonomyCategory>>('/api/taxonomy/categories/');
    const data = response.data;
    return Array.isArray(data) ? data : (data?.results ?? []);
}

/** Récupérer tous les niveaux d'études ordonnés par rang */
export async function fetchTaxonomyEducationLevels(): Promise<TaxonomyEducationLevel[]> {
    const response = await api.get<TaxonomyEducationLevel[] | PaginatedResponse<TaxonomyEducationLevel>>('/api/taxonomy/education-levels/');
    const data = response.data;
    return Array.isArray(data) ? data : (data?.results ?? []);
}

/** Récupérer les compétences disponibles (optionnellement filtrées par catégorie) */
export async function fetchTaxonomySkills(categoryId?: number): Promise<TaxonomySkill[]> {
    const query = categoryId ? `?category=${categoryId}` : '';
    const response = await api.get<TaxonomySkill[] | PaginatedResponse<TaxonomySkill>>(`/api/taxonomy/skills/${query}`);
    const data = response.data;
    return Array.isArray(data) ? data : (data?.results ?? []);
}

// ==============================================
// Profil Candidat Enrichi (/api/profile/me/)
// ==============================================

/** Récupérer le profil enrichi du candidat connecté */
export async function fetchCandidateProfile(): Promise<CandidateProfile> {
    const response = await api.get<CandidateProfile>('/api/profile/me/');
    return response.data;
}

/** Mettre à jour partiellement le profil du candidat connecté */
export async function updateCandidateProfile(
    payload: CandidateProfileUpdatePayload
): Promise<CandidateProfile> {
    const response = await api.patch<CandidateProfile>('/api/profile/me/', payload);
    return response.data;
}

/** Téléverser un fichier CV (.pdf, .doc, .docx) */
export async function uploadCandidateCV(
    file: File,
    title = 'Mon CV',
    isPrimary = true
): Promise<ProfileCVItem> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    formData.append('is_primary', String(isPrimary));

    const response = await api.post<ProfileCVItem>('/api/profile/me/cvs/', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
}

/** Définir un CV existant comme CV principal */
export async function setPrimaryCandidateCV(cvId: number): Promise<ProfileCVItem> {
    const response = await api.patch<ProfileCVItem>(`/api/profile/me/cvs/${cvId}/`, {
        is_primary: true,
    });
    return response.data;
}

/** Supprimer un CV */
export async function deleteCandidateCV(cvId: number): Promise<void> {
    await api.delete(`/api/profile/me/cvs/${cvId}/`);
}

// ==============================================
// Moteur d'Opportunités & Feed (/api/opportunities/)
// ==============================================

/** Récupérer le feed partitionné (Recommandées, Similaires, Aperçu Catalogue) */
export async function fetchOpportunitiesFeed(params?: {
    recommended_limit?: number;
    similar_limit?: number;
    catalog_limit?: number;
}): Promise<OpportunitiesFeedResponse> {
    const response = await api.get<OpportunitiesFeedResponse>('/api/opportunities/feed/', {
        params,
    });
    return response.data;
}

export interface OpportunityCatalogFilters {
    search?: string;
    category?: string | number;
    opportunity_type?: string;
    contract_type?: string;
    work_mode?: string;
    page?: number;
}

/** Récupérer le catalogue complet des opportunités avec recherche et filtres */
export async function fetchOpportunitiesCatalog(
    filters?: OpportunityCatalogFilters
): Promise<PaginatedResponse<Opportunity>> {
    const cleanParams: Record<string, string | number> = {};
    if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '' && value !== 'all') {
                cleanParams[key] = value;
            }
        });
    }
    const response = await api.get<PaginatedResponse<Opportunity> | Opportunity[]>(
        '/api/opportunities/',
        { params: cleanParams }
    );
    const data = response.data;
    if (Array.isArray(data)) {
        return {
            count: data.length,
            next: null,
            previous: null,
            results: data,
        };
    }
    return data;
}

// ==============================================
// Auto-Blog Posts (BurundiFoodPrice Stats)
// ==============================================

/**
 * Récupère la liste des articles d'auto-blog
 */
export async function getAutoBlogPosts(category?: string): Promise<AutoBlogPost[]> {
    const query = category && category !== 'all' ? `?category=${encodeURIComponent(category)}` : '';
    const data = await apiFetch<PaginatedResponse<AutoBlogPost> | AutoBlogPost[]>(`/api/auto-blog/${query}`);
    if (!data) return [];
    if (Array.isArray(data)) {
        return data;
    }
    return data.results || [];
}

/**
 * Récupère le détail d'un article d'auto-blog par ID ou slug
 */
export async function getAutoBlogPostDetail(slugOrId: string | number): Promise<AutoBlogPost | null> {
    return apiFetch<AutoBlogPost>(`/api/auto-blog/${slugOrId}/`);
}






