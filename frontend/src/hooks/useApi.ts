import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
    fetchAnnouncements,
    fetchTestimonials,
    fetchSiteSettings,
    fetchSermons,
    fetchSermonCategories,
    fetchParishes,
    fetchMinistries,
    fetchMinistryPage,
    fetchTimeline,
    fetchMissionAxes,
    fetchVisionValues,
    fetchTeamMembers,
    fetchDiocesePresentation,
    fetchParoissesPresentation,
    fetchTaxonomyCategories,
    fetchTaxonomyEducationLevels,
    fetchTaxonomySkills,
    fetchCandidateProfile,
    updateCandidateProfile,
    uploadCandidateCV,
    setPrimaryCandidateCV,
    deleteCandidateCV,
    fetchOpportunitiesFeed,
    fetchOpportunitiesCatalog,
    getAutoBlogPosts,
    getAutoBlogPostDetail,
    type OpportunityCatalogFilters,
} from '@/lib/api';
import type {
    Announcement,
    Testimonial,
    Sermon,
    SermonCategory,
    SiteSettings,
    Parish,
    Ministry,
    MinistryPage,
    TimelineEvent,
    MissionAxe,
    VisionValue,
    TeamMember,
    DiocesePresentation,
    ParoissesPresentation,
    TaxonomyCategory,
    TaxonomyEducationLevel,
    TaxonomySkill,
    CandidateProfile,
    CandidateProfileUpdatePayload,
    OpportunitiesFeedResponse,
    Opportunity,
    PaginatedResponse,
    AutoBlogPost,
} from '@/lib/types';

/** Images par défaut pour les actualités/témoignages (vide par défaut pour utiliser les placeholders dynamiques) */
export const FALLBACK_IMAGES: string[] = [];

/**
 * Hook pour les actualités
 */
export function useAnnouncements() {
    const { i18n } = useTranslation();
    const lang = (i18n.language || 'fr').split('-')[0].toLowerCase();
    return useQuery<Announcement[]>({
        queryKey: ['announcements', lang],
        queryFn: async () => {
            const data = await fetchAnnouncements(lang);
            // Tri par priorité et date si nécessaire
            return data ?? [];
        },
        staleTime: 5 * 60 * 1000,
    });
}

/**
 * Hook pour les témoignages
 */
export function useTestimonials() {
    const { i18n } = useTranslation();
    const lang = (i18n.language || 'fr').split('-')[0].toLowerCase();
    return useQuery<Testimonial[]>({
        queryKey: ['testimonials', lang],
        queryFn: async () => {
            const data = await fetchTestimonials(lang);
            return data ?? [];
        },
        staleTime: 10 * 60 * 1000,
    });
}

/**
 * Hook pour les sermons
 */
export function useSermons() {
    const { i18n } = useTranslation();
    const lang = (i18n.language || 'fr').split('-')[0].toLowerCase();
    return useQuery<Sermon[]>({
        queryKey: ['sermons', lang],
        queryFn: async () => {
            const data = await fetchSermons(lang);
            return data ?? [];
        },
        staleTime: 10 * 60 * 1000,
    });
}

/**
 * Hook pour les catégories de sermons
 */
export function useSermonCategories() {
    return useQuery<SermonCategory[]>({
        queryKey: ['sermon-categories'],
        queryFn: async () => {
            const data = await fetchSermonCategories();
            return data ?? [];
        },
        staleTime: 60 * 60 * 1000,
    });
}

/**
 * Hook pour les réglages du site
 */
export function useSiteSettings(options?: { enabled?: boolean }) {
    const { i18n } = useTranslation();
    const lang = (i18n.language || 'fr').split('-')[0].toLowerCase();
    return useQuery<SiteSettings>({
        queryKey: ['site-settings', lang],
        queryFn: async () => {
            const data = await fetchSiteSettings(lang);
            if (!data) throw new Error('Could not fetch site settings');
            return data;
        },
        enabled: options?.enabled ?? true,
        staleTime: 1000, // 1 second - pour une mise à jour instantanée après modification en admin
    });
}



/**
 * Hook pour les paroisses
 */
export function useParishes() {
    return useQuery<Parish[]>({
        queryKey: ['parishes'],
        queryFn: async () => {
            const data = await fetchParishes();
            return data ?? [];
        },
        staleTime: 10 * 60 * 1000,
    });
}

/**
 * Hook pour les ministères
 */
export function useMinistries() {
    return useQuery<Ministry[]>({
        queryKey: ['ministries'],
        queryFn: async () => {
            const data = await fetchMinistries();
            return data ?? [];
        },
        staleTime: 1000, // Fréquence rapide pour l'admin
    });
}

/**
 * Hook pour la configuration de la page ministères (Hero, etc.)
 */
export function useMinistryPage() {
    return useQuery<MinistryPage>({
        queryKey: ['ministry-page'],
        queryFn: async () => {
            const data = await fetchMinistryPage();
            if (!data) throw new Error('Could not fetch ministry page');
            return data;
        },
        staleTime: 1000,
    });
}

/**
 * Hook pour la chronologie (Historique)
 */
export function useTimeline() {
    const { i18n } = useTranslation();
    const lang = (i18n.language || 'fr').split('-')[0].toLowerCase();
    return useQuery<TimelineEvent[]>({
        queryKey: ['timeline', lang],
        queryFn: async () => {
            const data = await fetchTimeline(lang);
            return data ?? [];
        },
        staleTime: 1000, // 1 second - pour mise à jour immédiate
    });
}

/**
 * Hook pour les axes de mission
 */
export function useMissionAxes() {
    const { i18n } = useTranslation();
    const lang = (i18n.language || 'fr').split('-')[0].toLowerCase();
    return useQuery<MissionAxe[]>({
        queryKey: ['mission-axes', lang],
        queryFn: async () => {
            const data = await fetchMissionAxes(lang);
            return data ?? [];
        },
        staleTime: 1000, // 1 second - pour mise à jour immédiate
    });
}

/**
 * Hook pour les valeurs
 */
export function useVisionValues() {
    const { i18n } = useTranslation();
    const lang = (i18n.language || 'fr').split('-')[0].toLowerCase();
    return useQuery<VisionValue[]>({
        queryKey: ['vision-values', lang],
        queryFn: async () => {
            const data = await fetchVisionValues(lang);
            return data ?? [];
        },
        staleTime: 1000, // 1 second - pour mise à jour immédiate
    });
}

/**
 * Hook pour les membres de l'équipe
 */
export function useTeamMembers() {
    const { i18n } = useTranslation();
    const lang = (i18n.language || 'fr').split('-')[0].toLowerCase();
    return useQuery<TeamMember[]>({
        queryKey: ['team-members', lang],
        queryFn: async () => {
            const data = await fetchTeamMembers(lang);
            return data ?? [];
        },
        staleTime: 1000, // 1 second - pour mise à jour immédiate
    });
}

/**
 * Hook pour la présentation du diocèse
 */
export function useDiocesePresentation() {
    const { i18n } = useTranslation();
    const lang = (i18n.language || 'fr').split('-')[0].toLowerCase();
    return useQuery<DiocesePresentation[]>({
        queryKey: ['diocese-presentation', lang],
        queryFn: async () => {
            const data = await fetchDiocesePresentation(lang);
            return data ?? [];
        },
        staleTime: 1000,
    });
}

/**
 * Hook pour la présentation de la page paroisses
 */
export function useParoissesPresentation() {
    const { i18n } = useTranslation();
    const lang = (i18n.language || 'fr').split('-')[0].toLowerCase();
    return useQuery<ParoissesPresentation[]>({
        queryKey: ['paroisses-presentation', lang],
        queryFn: async () => {
            const data = await fetchParoissesPresentation(lang);
            return data ?? [];
        },
        staleTime: 1000,
    });
}

// ==============================================
// Hooks Taxonomie, Profil Candidat & Opportunités
// ==============================================

/**
 * Hook pour récupérer les catégories et leurs sous-catégories
 */
export function useTaxonomyCategories() {
    return useQuery<TaxonomyCategory[]>({
        queryKey: ['taxonomy-categories'],
        queryFn: fetchTaxonomyCategories,
        staleTime: 10 * 60 * 1000,
    });
}

/**
 * Hook pour récupérer les niveaux d'études ordonnés
 */
export function useTaxonomyEducationLevels() {
    return useQuery<TaxonomyEducationLevel[]>({
        queryKey: ['taxonomy-education-levels'],
        queryFn: fetchTaxonomyEducationLevels,
        staleTime: 30 * 60 * 1000,
    });
}

/**
 * Hook pour récupérer le référentiel des compétences
 */
export function useTaxonomySkills(categoryId?: number) {
    return useQuery<TaxonomySkill[]>({
        queryKey: ['taxonomy-skills', categoryId ?? 'all'],
        queryFn: () => fetchTaxonomySkills(categoryId),
        staleTime: 10 * 60 * 1000,
    });
}

/**
 * Hook pour récupérer le profil candidat connecté (/api/profile/me/)
 */
export function useCandidateProfile(enabled = true) {
    return useQuery<CandidateProfile>({
        queryKey: ['candidate-profile'],
        queryFn: fetchCandidateProfile,
        enabled,
        retry: false,
    });
}

/**
 * Mutation pour mettre à jour le profil candidat (PATCH /api/profile/me/)
 */
export function useUpdateCandidateProfile() {
    const queryClient = useQueryClient();
    return useMutation<CandidateProfile, Error, CandidateProfileUpdatePayload>({
        mutationFn: updateCandidateProfile,
        onSuccess: (updatedProfile) => {
            queryClient.setQueryData(['candidate-profile'], updatedProfile);
            queryClient.invalidateQueries({ queryKey: ['opportunities-feed'] });
        },
    });
}

/**
 * Mutation pour téléverser un CV
 */
export function useUploadCandidateCV() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ file, title, isPrimary }: { file: File; title?: string; isPrimary?: boolean }) =>
            uploadCandidateCV(file, title, isPrimary),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['candidate-profile'] });
        },
    });
}

/**
 * Mutation pour définir un CV comme principal
 */
export function useSetPrimaryCandidateCV() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (cvId: number) => setPrimaryCandidateCV(cvId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['candidate-profile'] });
        },
    });
}

/**
 * Mutation pour supprimer un CV
 */
export function useDeleteCandidateCV() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (cvId: number) => deleteCandidateCV(cvId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['candidate-profile'] });
        },
    });
}

/**
 * Hook pour le feed personnalisé d'opportunités (Recommandées, Similaires, Catalogue)
 */
export function useOpportunitiesFeed() {
    return useQuery<OpportunitiesFeedResponse>({
        queryKey: ['opportunities-feed'],
        queryFn: () => fetchOpportunitiesFeed(),
        staleTime: 60 * 1000,
    });
}

/**
 * Hook pour le catalogue complet filtrable d'opportunités (GET /api/opportunities/)
 */
export function useOpportunitiesCatalog(filters: OpportunityCatalogFilters, enabled = true) {
    return useQuery<PaginatedResponse<Opportunity>>({
        queryKey: ['opportunities-catalog', filters],
        queryFn: () => fetchOpportunitiesCatalog(filters),
        enabled,
        staleTime: 30 * 1000,
    });
}

// ==============================================
// Hooks Auto-Blog (Statistiques BurundiFoodPrice)
// ==============================================

/**
 * Hook pour récupérer la liste des articles d'auto-blog
 */
export function useAutoBlogPosts(category?: string) {
    return useQuery<AutoBlogPost[]>({
        queryKey: ['auto-blog-posts', category || 'all'],
        queryFn: () => getAutoBlogPosts(category),
        staleTime: 5 * 60 * 1000,
    });
}

/**
 * Hook pour récupérer le détail d'un article d'auto-blog
 */
export function useAutoBlogPost(slugOrId?: string | number) {
    return useQuery<AutoBlogPost | null>({
        queryKey: ['auto-blog-post', slugOrId],
        queryFn: () => (slugOrId ? getAutoBlogPostDetail(slugOrId) : null),
        enabled: Boolean(slugOrId),
        staleTime: 5 * 60 * 1000,
    });
}



