import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Award,
  Briefcase,
  CheckCircle2,
  Circle,
  FileText,
  GraduationCap,
  Layers,
  Loader2,
  LogIn,
  LogOut,
  MapPin,
  Plus,
  Save,
  Search,
  Sparkles,
  Star,
  Trash2,
  UploadCloud,
  UserCheck,
  X,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import {
  useCandidateProfile,
  useDeleteCandidateCV,
  useSetPrimaryCandidateCV,
  useTaxonomyCategories,
  useTaxonomyEducationLevels,
  useTaxonomySkills,
  useUpdateCandidateProfile,
  useUploadCandidateCV,
} from "@/hooks/useApi";
import { api } from "@/lib/api";
import type {
  CandidateAvailability,
  TaxonomySubCategory,
} from "@/lib/types";

interface SelectedSkillDraft {
  skill: number;
  skill_name: string;
  category_name: string | null;
  proficiency: number;
  years_experience: number;
}

interface TrainingDraft {
  localId: string;
  title: string;
  institution: string;
  category: number | null;
  skills: number[];
  obtained_date: string;
  expiration_date: string;
  credential_id: string;
  credential_url: string;
}

const PROFICIENCY_OPTIONS = [
  { value: 1, label: "Débutant" },
  { value: 2, label: "Intermédiaire" },
  { value: 3, label: "Avancé" },
  { value: 4, label: "Expert" },
];

const AVAILABILITY_OPTIONS: Array<{ value: CandidateAvailability; label: string }> = [
  { value: "immediate", label: "Immédiate" },
  { value: "1_month", label: "Sous 1 mois" },
  { value: "3_months", label: "Sous 3 mois" },
  { value: "freelance", label: "Missions / Freelance" },
  { value: "unavailable", label: "Indisponible" },
];

const MAX_CV_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_CV_EXTENSIONS = [".pdf", ".doc", ".docx"];

const CandidateProfile = () => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    Boolean(localStorage.getItem("token"))
  );

  // Inline Login State when unauthenticated
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Taxonomy queries
  const { data: categories = [], isLoading: loadingCategories } = useTaxonomyCategories();
  const { data: educationLevels = [], isLoading: loadingEducation } = useTaxonomyEducationLevels();
  const { data: allSkills = [], isLoading: loadingSkills } = useTaxonomySkills();

  // Profile query & mutations
  const {
    data: profile,
    isLoading: loadingProfile,
    isError: profileError,
    refetch: refetchProfile,
  } = useCandidateProfile(isAuthenticated);

  const updateProfileMutation = useUpdateCandidateProfile();
  const uploadCVMutation = useUploadCandidateCV();
  const setPrimaryCVMutation = useSetPrimaryCandidateCV();
  const deleteCVMutation = useDeleteCandidateCV();

  // Form states
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [yearsOfExperience, setYearsOfExperience] = useState<number>(0);
  const [availability, setAvailability] = useState<CandidateAvailability>("immediate");
  const [isOpenToOpportunities, setIsOpenToOpportunities] = useState(true);

  const [primaryCategoryId, setPrimaryCategoryId] = useState<number | null>(null);
  const [secondaryCategoryIds, setSecondaryCategoryIds] = useState<number[]>([]);
  const [selectedSubcategoryIds, setSelectedSubcategoryIds] = useState<number[]>([]);

  const [educationLevelId, setEducationLevelId] = useState<number | null>(null);
  const [fieldOfStudy, setFieldOfStudy] = useState("");

  const [selectedSkills, setSelectedSkills] = useState<SelectedSkillDraft[]>([]);
  const [skillSearch, setSkillSearch] = useState("");

  const [trainings, setTrainings] = useState<TrainingDraft[]>([]);
  const [newTrainingTitle, setNewTrainingTitle] = useState("");
  const [newTrainingInstitution, setNewTrainingInstitution] = useState("");
  const [newTrainingCategory, setNewTrainingCategory] = useState<string>("none");
  const [newTrainingObtainedDate, setNewTrainingObtainedDate] = useState("");
  const [newTrainingExpirationDate, setNewTrainingExpirationDate] = useState("");
  const [newTrainingCredentialId, setNewTrainingCredentialId] = useState("");
  const [newTrainingCredentialUrl, setNewTrainingCredentialUrl] = useState("");
  const [newTrainingSkills, setNewTrainingSkills] = useState<number[]>([]);

  const [cvTitle, setCvTitle] = useState("Mon CV Principal");
  const [selectedCvFile, setSelectedCvFile] = useState<File | null>(null);

  // Sync form state when profile loads
  useEffect(() => {
    if (!profile) return;
    setFirstName(profile.user?.first_name || "");
    setLastName(profile.user?.last_name || "");
    setHeadline(profile.headline || "");
    setBio(profile.bio || "");
    setPhone(profile.phone || "");
    setLocation(profile.location || "");
    setYearsOfExperience(profile.years_of_experience ?? 0);
    setAvailability(profile.availability || "immediate");
    setIsOpenToOpportunities(profile.is_open_to_opportunities ?? true);

    setPrimaryCategoryId(profile.primary_category ?? null);
    setSecondaryCategoryIds(profile.secondary_categories ?? []);
    setSelectedSubcategoryIds(profile.subcategories ?? []);

    setEducationLevelId(profile.education_level ?? null);
    setFieldOfStudy(profile.field_of_study || "");

    setSelectedSkills(
      (profile.skills || []).map((item) => ({
        skill: item.skill,
        skill_name: item.skill_name || item.skill_detail?.name || `Compétence #${item.skill}`,
        category_name: item.skill_detail?.category_name ?? null,
        proficiency: item.proficiency || 2,
        years_experience: item.years_experience || 0,
      }))
    );

    setTrainings(
      (profile.trainings || []).map((item, idx) => ({
        localId: `srv-${item.id ?? idx}`,
        title: item.title,
        institution: item.institution || "",
        category: item.category ?? null,
        skills: item.skills || [],
        obtained_date: item.obtained_date || "",
        expiration_date: item.expiration_date || "",
        credential_id: item.credential_id || "",
        credential_url: item.credential_url || "",
      }))
    );
  }, [profile]);

  // If 401 cleared the token, update local auth state
  useEffect(() => {
    if (profileError && !localStorage.getItem("token")) {
      setIsAuthenticated(false);
    }
  }, [profileError]);

  // Subcategories dynamically filtered by selected primary + secondary categories
  const availableSubcategories = useMemo<Array<TaxonomySubCategory & { categoryName: string }>>(() => {
    const selectedCategorySet = new Set<number>();
    if (primaryCategoryId !== null) selectedCategorySet.add(primaryCategoryId);
    secondaryCategoryIds.forEach((id) => selectedCategorySet.add(id));

    const result: Array<TaxonomySubCategory & { categoryName: string }> = [];
    categories.forEach((cat) => {
      if (selectedCategorySet.size === 0 || selectedCategorySet.has(cat.id)) {
        (cat.subcategories || []).forEach((sub) => {
          result.push({ ...sub, categoryName: cat.name });
        });
      }
    });
    return result;
  }, [categories, primaryCategoryId, secondaryCategoryIds]);

  // Skills filtered by search query (prioritizing skills in selected primary category)
  const filteredSkills = useMemo(() => {
    const selectedIds = new Set(selectedSkills.map((s) => s.skill));
    const query = skillSearch.trim().toLowerCase();

    return allSkills
      .filter((skill) => {
        if (selectedIds.has(skill.id)) return false;
        if (!query) return true;
        return (
          skill.name.toLowerCase().includes(query) ||
          (skill.name_en && skill.name_en.toLowerCase().includes(query)) ||
          (skill.category_name && skill.category_name.toLowerCase().includes(query))
        );
      })
      .sort((a, b) => {
        const aInPrimary = a.category === primaryCategoryId ? 0 : 1;
        const bInPrimary = b.category === primaryCategoryId ? 0 : 1;
        if (aInPrimary !== bInPrimary) return aInPrimary - bInPrimary;
        return a.name.localeCompare(b.name);
      });
  }, [allSkills, selectedSkills, skillSearch, primaryCategoryId]);

  // Live completion checklist matching backend CandidateProfile.completion_percentage()
  const completionItems = useMemo(() => {
    const items = [
      { key: "headline", label: "Titre professionnel", done: Boolean(headline.trim()) },
      { key: "bio", label: "Présentation / Bio", done: Boolean(bio.trim()) },
      { key: "location", label: "Localisation", done: Boolean(location.trim()) },
      { key: "primary_category", label: "Catégorie principale", done: primaryCategoryId !== null },
      { key: "education_level", label: "Diplôme le plus élevé", done: educationLevelId !== null },
      { key: "skills", label: "Compétences clés", done: selectedSkills.length > 0 },
      { key: "trainings", label: "Formations / Certifications", done: trainings.length > 0 },
      { key: "cvs", label: "CV téléversé", done: (profile?.cvs?.length ?? 0) > 0 },
    ];
    return items;
  }, [
    headline,
    bio,
    location,
    primaryCategoryId,
    educationLevelId,
    selectedSkills.length,
    trainings.length,
    profile?.cvs?.length,
  ]);

  const liveCompletionPercentage = useMemo(() => {
    const completedCount = completionItems.filter((item) => item.done).length;
    return Math.round((completedCount / completionItems.length) * 100);
  }, [completionItems]);

  const handleCandidateLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    try {
      const response = await api.post("/api/login/", {
        username: loginUsername,
        password: loginPassword,
      });
      localStorage.setItem("token", response.data.access);
      localStorage.setItem("refresh", response.data.refresh);
      localStorage.setItem(
        "user",
        JSON.stringify({
          username: response.data.username || loginUsername,
          role: response.data.role || "user",
          email: response.data.email || "",
          first_name: response.data.first_name || "",
          last_name: response.data.last_name || "",
        })
      );
      setIsAuthenticated(true);
      toast({
        title: "Connexion réussie",
        description: `Bienvenue ${response.data.first_name || loginUsername} !`,
      });
      setTimeout(() => refetchProfile(), 100);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Échec de connexion",
        description:
          error?.response?.data?.detail || "Identifiants invalides ou serveur indisponible.",
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");
    setIsAuthenticated(false);
    toast({
      title: "Déconnexion",
      description: "Vous avez été déconnecté.",
    });
  };

  const handlePrimaryCategoryChange = (value: string) => {
    if (value === "none") {
      setPrimaryCategoryId(null);
      return;
    }
    const nextId = Number(value);
    setPrimaryCategoryId(nextId);
    setSecondaryCategoryIds((prev) => prev.filter((id) => id !== nextId));
  };

  const toggleSecondaryCategory = (catId: number) => {
    if (catId === primaryCategoryId) return;
    setSecondaryCategoryIds((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  const toggleSubcategory = (subId: number) => {
    setSelectedSubcategoryIds((prev) =>
      prev.includes(subId) ? prev.filter((id) => id !== subId) : [...prev, subId]
    );
  };

  const addSkillTag = (skillId: number) => {
    const found = allSkills.find((s) => s.id === skillId);
    if (!found) return;
    if (selectedSkills.some((s) => s.skill === skillId)) return;
    setSelectedSkills((prev) => [
      ...prev,
      {
        skill: found.id,
        skill_name: found.name,
        category_name: found.category_name,
        proficiency: 2,
        years_experience: 1,
      },
    ]);
  };

  const updateSkillProficiency = (skillId: number, proficiency: number) => {
    setSelectedSkills((prev) =>
      prev.map((item) => (item.skill === skillId ? { ...item, proficiency } : item))
    );
  };

  const updateSkillYears = (skillId: number, years: number) => {
    const clamped = Math.max(0, Math.min(60, Number.isNaN(years) ? 0 : years));
    setSelectedSkills((prev) =>
      prev.map((item) =>
        item.skill === skillId ? { ...item, years_experience: clamped } : item
      )
    );
  };

  const removeSkillTag = (skillId: number) => {
    setSelectedSkills((prev) => prev.filter((item) => item.skill !== skillId));
  };

  const toggleNewTrainingSkill = (skillId: number) => {
    setNewTrainingSkills((prev) =>
      prev.includes(skillId) ? prev.filter((id) => id !== skillId) : [...prev, skillId]
    );
  };

  const handleAddTraining = () => {
    if (!newTrainingTitle.trim()) {
      toast({
        variant: "destructive",
        title: "Intitulé requis",
        description: "Veuillez saisir le titre de la formation ou certification.",
      });
      return;
    }

    const draft: TrainingDraft = {
      localId: `new-${Date.now()}`,
      title: newTrainingTitle.trim(),
      institution: newTrainingInstitution.trim(),
      category: newTrainingCategory !== "none" ? Number(newTrainingCategory) : null,
      skills: newTrainingSkills,
      obtained_date: newTrainingObtainedDate,
      expiration_date: newTrainingExpirationDate,
      credential_id: newTrainingCredentialId.trim(),
      credential_url: newTrainingCredentialUrl.trim(),
    };

    setTrainings((prev) => [draft, ...prev]);
    setNewTrainingTitle("");
    setNewTrainingInstitution("");
    setNewTrainingCategory("none");
    setNewTrainingObtainedDate("");
    setNewTrainingExpirationDate("");
    setNewTrainingCredentialId("");
    setNewTrainingCredentialUrl("");
    setNewTrainingSkills([]);
    toast({
      title: "Formation ajoutée",
      description: "Pensez à enregistrer votre profil pour sauvegarder les changements.",
    });
  };

  const handleRemoveTraining = (localId: string) => {
    setTrainings((prev) => prev.filter((item) => item.localId !== localId));
  };

  const validateAndSetCvFile = (file: File | null) => {
    if (!file) return;
    const lowerName = file.name.toLowerCase();
    const hasValidExtension = ALLOWED_CV_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
    if (!hasValidExtension) {
      toast({
        variant: "destructive",
        title: "Format de fichier non supporté",
        description: "Veuillez sélectionner un fichier .pdf, .doc ou .docx.",
      });
      return;
    }
    if (file.size > MAX_CV_SIZE_BYTES) {
      toast({
        variant: "destructive",
        title: "Fichier trop volumineux",
        description: "La taille maximale autorisée pour le CV est de 5 Mo.",
      });
      return;
    }
    setSelectedCvFile(file);
    if (!cvTitle.trim() || cvTitle === "Mon CV Principal") {
      setCvTitle(file.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleUploadCV = async () => {
    if (!selectedCvFile) {
      toast({
        variant: "destructive",
        title: "Aucun fichier sélectionné",
        description: "Choisissez un fichier CV (.pdf ou .docx) avant de téléverser.",
      });
      return;
    }
    try {
      await uploadCVMutation.mutateAsync({
        file: selectedCvFile,
        title: cvTitle.trim() || selectedCvFile.name,
        isPrimary: true,
      });
      setSelectedCvFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      toast({
        title: "CV téléversé avec succès",
        description: "Votre CV a été enregistré et défini comme CV principal.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erreur lors du téléversement",
        description:
          error?.response?.data?.file?.[0] ||
          error?.response?.data?.detail ||
          "Impossible de téléverser ce fichier CV.",
      });
    }
  };

  const handleSaveProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    try {
      // Si un fichier CV a été sélectionné mais pas encore envoyé, on le téléverse d'abord
      if (selectedCvFile) {
        await uploadCVMutation.mutateAsync({
          file: selectedCvFile,
          title: cvTitle.trim() || selectedCvFile.name,
          isPrimary: true,
        });
        setSelectedCvFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }

      const validSubcategoryIds = new Set(availableSubcategories.map((s) => s.id));
      const sanitizedSubcategories = selectedSubcategoryIds.filter((id) =>
        availableSubcategories.length === 0 ? true : validSubcategoryIds.has(id)
      );

      await updateProfileMutation.mutateAsync({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        headline: headline.trim(),
        bio: bio.trim(),
        phone: phone.trim(),
        location: location.trim(),
        primary_category: primaryCategoryId,
        secondary_categories: secondaryCategoryIds,
        subcategories: sanitizedSubcategories,
        education_level: educationLevelId,
        field_of_study: fieldOfStudy.trim(),
        years_of_experience: Number(yearsOfExperience) || 0,
        availability,
        is_open_to_opportunities: isOpenToOpportunities,
        skills_input: selectedSkills.map((item) => ({
          skill: item.skill,
          proficiency: item.proficiency,
          years_experience: item.years_experience,
        })),
        trainings_input: trainings.map((tr) => ({
          title: tr.title,
          institution: tr.institution,
          category: tr.category,
          skills: tr.skills,
          obtained_date: tr.obtained_date || null,
          expiration_date: tr.expiration_date || null,
          credential_id: tr.credential_id,
          credential_url: tr.credential_url,
        })),
      });

      toast({
        title: "Profil enregistré",
        description: "Votre profil enrichi et vos scores de matching ont été mis à jour.",
      });
    } catch (error: any) {
      const apiErr = error?.response?.data;
      const firstErrorMsg =
        typeof apiErr === "object" && apiErr !== null
          ? Object.values(apiErr).flat().join(" ")
          : null;
      toast({
        variant: "destructive",
        title: "Erreur lors de la sauvegarde",
        description: firstErrorMsg || "Vérifiez les champs saisis et réessayez.",
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-body flex flex-col">
      <Header />

      {/* Hero Header */}
      <section className="relative bg-slate-950 text-white pt-36 pb-16 overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-[120px]" />

        <div className="container mx-auto px-6 lg:px-12 relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-2xl">
              <Badge className="mb-4 bg-primary/20 text-primary border border-primary/30 px-4 py-1 text-xs uppercase tracking-widest">
                <UserCheck className="w-3.5 h-3.5 mr-2" />
                Profil Candidat Enrichi
              </Badge>
              <h1 className="font-heading text-3xl md:text-5xl font-black tracking-tight mb-4">
                Valorisez vos compétences &amp; débloquez vos opportunités
              </h1>
              <p className="text-slate-300 text-base md:text-lg leading-relaxed">
                Renseignez votre domaine, votre niveau d&apos;études, vos compétences clés, vos
                certifications et votre CV pour obtenir un matching précis avec les opportunités.
              </p>
            </div>

            {isAuthenticated && (
              <div className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-3xl p-6 w-full lg:w-96 shadow-2xl">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Complétude du profil
                  </span>
                  <span className="text-2xl font-black text-primary">
                    {liveCompletionPercentage}%
                  </span>
                </div>
                <Progress
                  value={liveCompletionPercentage}
                  className="h-3 bg-white/15 mb-4"
                  aria-label="Indicateur de complétude du profil"
                />
                <div className="grid grid-cols-2 gap-1.5 text-xs mb-5">
                  {completionItems.map((item) => (
                    <div key={item.key} className="flex items-center gap-1.5 text-slate-200">
                      {item.done ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      )}
                      <span className={item.done ? "text-white" : "text-slate-400 truncate"}>
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <Link to="/opportunites" className="flex-1">
                    <Button
                      id="profile-go-opportunities-btn"
                      name="profile_go_opportunities"
                      className="w-full rounded-xl font-bold gap-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      Voir mes opportunités
                    </Button>
                  </Link>
                  <Button
                    id="profile-logout-btn"
                    name="profile_logout"
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={handleLogout}
                    title="Se déconnecter"
                    className="rounded-xl border-white/20 bg-white/5 text-white hover:bg-white/15"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-6 lg:px-12 py-12">
        {!isAuthenticated ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md mx-auto"
          >
            <Card className="border-slate-200 shadow-xl rounded-3xl">
              <CardHeader className="space-y-1">
                <CardTitle className="text-2xl font-heading flex items-center gap-2">
                  <LogIn className="w-5 h-5 text-primary" />
                  Connexion Candidat
                </CardTitle>
                <CardDescription>
                  Connectez-vous pour gérer votre profil enrichi, votre CV et vos scores de
                  matching.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form id="candidate-login-form" name="candidate_login_form" onSubmit={handleCandidateLogin} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="candidate-login-username">Nom d&apos;utilisateur ou Email</Label>
                    <Input
                      id="candidate-login-username"
                      name="username"
                      type="text"
                      autoComplete="username"
                      placeholder="Ex: jean.dupont"
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="candidate-login-password">Mot de passe</Label>
                    <Input
                      id="candidate-login-password"
                      name="password"
                      type="password"
                      autoComplete="current-password"
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      required
                    />
                  </div>
                  <Button
                    id="candidate-login-submit"
                    name="candidate_login_submit"
                    type="submit"
                    className="w-full h-11 rounded-xl font-bold"
                    disabled={isLoggingIn}
                  >
                    {isLoggingIn ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Connexion...
                      </>
                    ) : (
                      "Accéder à mon profil"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        ) : loadingProfile ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
            <p className="text-slate-500 font-medium">Chargement de votre profil enrichi...</p>
          </div>
        ) : (
          <form
            id="candidate-profile-form"
            name="candidate_profile_form"
            onSubmit={handleSaveProfile}
            className="space-y-8 max-w-5xl mx-auto"
          >
            {/* 1. Identité & Informations Générales */}
            <Card className="rounded-3xl border-slate-200/80 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2.5 text-xl">
                  <Briefcase className="w-5 h-5 text-primary" />
                  Identité &amp; Présentation
                </CardTitle>
                <CardDescription>
                  Ces informations aident les recruteurs et affinent la présentation de votre profil.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <Label htmlFor="profile-first-name">Prénom</Label>
                    <Input
                      id="profile-first-name"
                      name="first_name"
                      autoComplete="given-name"
                      placeholder="Votre prénom"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="profile-last-name">Nom</Label>
                    <Input
                      id="profile-last-name"
                      name="last_name"
                      autoComplete="family-name"
                      placeholder="Votre nom"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="profile-headline">Titre professionnel</Label>
                  <Input
                    id="profile-headline"
                    name="headline"
                    autoComplete="organization-title"
                    placeholder="Ex: Développeur Full-Stack React & Django / Chef de Projet"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="space-y-1.5">
                    <Label htmlFor="profile-location">Localisation</Label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <Input
                        id="profile-location"
                        name="location"
                        autoComplete="address-level2"
                        className="pl-9"
                        placeholder="Ex: Bujumbura, Télétravail..."
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="profile-phone">Téléphone</Label>
                    <Input
                      id="profile-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+257 ..."
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="profile-years-experience">Années d&apos;expérience</Label>
                    <Input
                      id="profile-years-experience"
                      name="years_of_experience"
                      type="number"
                      min={0}
                      max={60}
                      value={yearsOfExperience}
                      onChange={(e) => setYearsOfExperience(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
                  <div className="space-y-1.5">
                    <Label htmlFor="profile-availability">Disponibilité</Label>
                    <Select
                      value={availability}
                      onValueChange={(val) => setAvailability(val as CandidateAvailability)}
                    >
                      <SelectTrigger id="profile-availability" name="availability">
                        <SelectValue placeholder="Sélectionnez votre disponibilité" />
                      </SelectTrigger>
                      <SelectContent>
                        {AVAILABILITY_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-2.5 bg-slate-50/70">
                    <div>
                      <Label htmlFor="profile-open-opportunities" className="cursor-pointer">
                        À l&apos;écoute d&apos;opportunités
                      </Label>
                      <p className="text-xs text-slate-500">
                        Active les recommandations personnalisées
                      </p>
                    </div>
                    <Switch
                      id="profile-open-opportunities"
                      name="is_open_to_opportunities"
                      checked={isOpenToOpportunities}
                      onCheckedChange={setIsOpenToOpportunities}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="profile-bio">Présentation / Bio</Label>
                  <Textarea
                    id="profile-bio"
                    name="bio"
                    rows={4}
                    placeholder="Décrivez brièvement votre parcours, vos réalisations et vos objectifs..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* 2. Catégorie principale & Sous-catégories (/api/taxonomy/categories/) */}
            <Card className="rounded-3xl border-slate-200/80 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2.5 text-xl">
                  <Layers className="w-5 h-5 text-primary" />
                  Catégorie principale &amp; Sous-catégories
                </CardTitle>
                <CardDescription>
                  Taxonomie dynamique chargée depuis la base de données (35% du score de matching).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="profile-primary-category">Catégorie principale</Label>
                  {loadingCategories ? (
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Chargement des catégories...
                    </div>
                  ) : (
                    <Select
                      value={primaryCategoryId !== null ? String(primaryCategoryId) : "none"}
                      onValueChange={handlePrimaryCategoryChange}
                    >
                      <SelectTrigger id="profile-primary-category" name="primary_category">
                        <SelectValue placeholder="Choisissez votre domaine principal" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Aucune catégorie sélectionnée</SelectItem>
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={String(cat.id)}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                {/* Catégories secondaires */}
                {categories.length > 0 && (
                  <div className="space-y-2.5">
                    <Label>Catégories secondaires (optionnel)</Label>
                    <div className="flex flex-wrap gap-2">
                      {categories
                        .filter((cat) => cat.id !== primaryCategoryId)
                        .map((cat) => {
                          const active = secondaryCategoryIds.includes(cat.id);
                          return (
                            <button
                              key={cat.id}
                              id={`secondary-category-btn-${cat.id}`}
                              name={`secondary_category_${cat.id}`}
                              type="button"
                              onClick={() => toggleSecondaryCategory(cat.id)}
                              className={`px-3.5 py-1.5 rounded-full text-sm font-medium border transition-all ${
                                active
                                  ? "bg-secondary text-secondary-foreground border-secondary shadow-sm"
                                  : "bg-white text-slate-600 border-slate-200 hover:border-primary/40"
                              }`}
                            >
                              {cat.name}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}

                {/* Sous-catégories dynamiques */}
                <div className="space-y-2.5">
                  <Label>Sous-catégories &amp; Spécialisations</Label>
                  {availableSubcategories.length === 0 ? (
                    <p className="text-sm text-slate-500 italic">
                      Aucune sous-catégorie disponible pour la sélection actuelle.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {availableSubcategories.map((sub) => {
                        const isSelected = selectedSubcategoryIds.includes(sub.id);
                        return (
                          <button
                            key={sub.id}
                            id={`subcategory-btn-${sub.id}`}
                            name={`subcategory_${sub.id}`}
                            type="button"
                            onClick={() => toggleSubcategory(sub.id)}
                            className={`px-3.5 py-1.5 rounded-xl text-sm font-medium border transition-all flex items-center gap-1.5 ${
                              isSelected
                                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-white hover:border-primary/50"
                            }`}
                          >
                            {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                            <span>{sub.name}</span>
                            <span className="text-[11px] opacity-70">({sub.categoryName})</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* 3. Diplôme le plus élevé (/api/taxonomy/education-levels/) */}
            <Card className="rounded-3xl border-slate-200/80 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2.5 text-xl">
                  <GraduationCap className="w-5 h-5 text-primary" />
                  Diplôme le plus élevé &amp; Études
                </CardTitle>
                <CardDescription>
                  Utilisé pour vérifier l&apos;éligibilité académique aux opportunités (25% du score).
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <Label htmlFor="profile-education-level">Diplôme le plus élevé</Label>
                  {loadingEducation ? (
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Chargement des niveaux...
                    </div>
                  ) : (
                    <Select
                      value={educationLevelId !== null ? String(educationLevelId) : "none"}
                      onValueChange={(val) =>
                        setEducationLevelId(val === "none" ? null : Number(val))
                      }
                    >
                      <SelectTrigger id="profile-education-level" name="education_level">
                        <SelectValue placeholder="Sélectionnez votre diplôme" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Non renseigné</SelectItem>
                        {educationLevels.map((lvl) => (
                          <SelectItem key={lvl.id} value={String(lvl.id)}>
                            {lvl.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="profile-field-of-study">Domaine / Filière d&apos;études</Label>
                  <Input
                    id="profile-field-of-study"
                    name="field_of_study"
                    placeholder="Ex: Génie Logiciel, Marketing Digital, Finance..."
                    value={fieldOfStudy}
                    onChange={(e) => setFieldOfStudy(e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* 4. Compétences clés avec tags (/api/taxonomy/skills/) */}
            <Card className="rounded-3xl border-slate-200/80 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2.5 text-xl">
                  <Sparkles className="w-5 h-5 text-primary" />
                  Compétences clés
                </CardTitle>
                <CardDescription>
                  Ajoutez vos compétences et indiquez votre niveau de maîtrise (35% du score).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Tags sélectionnés */}
                <div className="space-y-3">
                  <Label>Compétences sélectionnées ({selectedSkills.length})</Label>
                  {selectedSkills.length === 0 ? (
                    <p className="text-sm text-slate-500 bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-4">
                      Aucune compétence ajoutée pour le moment. Recherchez ou cliquez sur une
                      compétence ci-dessous pour l&apos;ajouter.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedSkills.map((item) => (
                        <div
                          key={item.skill}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl border border-primary/20 bg-primary/5"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 truncate">
                                {item.skill_name}
                              </span>
                              {item.category_name && (
                                <Badge variant="outline" className="text-[10px] bg-white">
                                  {item.category_name}
                                </Badge>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <Select
                              value={String(item.proficiency)}
                              onValueChange={(val) =>
                                updateSkillProficiency(item.skill, Number(val))
                              }
                            >
                              <SelectTrigger
                                id={`skill-proficiency-${item.skill}`}
                                name={`skill_proficiency_${item.skill}`}
                                className="h-8 w-32 text-xs bg-white"
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {PROFICIENCY_OPTIONS.map((opt) => (
                                  <SelectItem key={opt.value} value={String(opt.value)}>
                                    {opt.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>

                            <Input
                              id={`skill-years-${item.skill}`}
                              name={`skill_years_${item.skill}`}
                              type="number"
                              min={0}
                              max={60}
                              title="Années d'expérience"
                              className="h-8 w-16 text-xs bg-white text-center"
                              value={item.years_experience}
                              onChange={(e) =>
                                updateSkillYears(item.skill, Number(e.target.value))
                              }
                            />

                            <Button
                              id={`remove-skill-btn-${item.skill}`}
                              name={`remove_skill_${item.skill}`}
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeSkillTag(item.skill)}
                              className="h-8 w-8 text-slate-500 hover:text-destructive"
                              aria-label={`Supprimer ${item.skill_name}`}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recherche et ajout de tags */}
                <div className="space-y-3">
                  <Label htmlFor="skill-search-input">Rechercher et ajouter une compétence</Label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <Input
                      id="skill-search-input"
                      name="skill_search"
                      className="pl-9"
                      placeholder="Rechercher React, Django, Vente B2B, Excel..."
                      value={skillSearch}
                      onChange={(e) => setSkillSearch(e.target.value)}
                    />
                  </div>

                  {loadingSkills ? (
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Chargement du référentiel...
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2 max-h-52 overflow-y-auto p-1">
                      {filteredSkills.slice(0, 40).map((skill) => (
                        <button
                          key={skill.id}
                          id={`add-skill-tag-${skill.id}`}
                          name={`add_skill_${skill.id}`}
                          type="button"
                          onClick={() => addSkillTag(skill.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:border-primary hover:text-primary hover:bg-primary/5 transition-all"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{skill.name}</span>
                        </button>
                      ))}
                      {filteredSkills.length === 0 && (
                        <p className="text-xs text-slate-400 italic">
                          Aucune compétence correspondante disponible.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* 5. Formations & Certifications */}
            <Card className="rounded-3xl border-slate-200/80 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2.5 text-xl">
                  <Award className="w-5 h-5 text-primary" />
                  Formations &amp; Certifications
                </CardTitle>
                <CardDescription>
                  Ajoutez vos certificats professionnels et formations qualifiantes.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Liste des formations ajoutées */}
                {trainings.length > 0 && (
                  <div className="space-y-3">
                    {trainings.map((tr) => {
                      const catName = categories.find((c) => c.id === tr.category)?.name;
                      return (
                        <div
                          key={tr.localId}
                          className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 p-4 rounded-2xl border border-slate-200 bg-white"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-bold text-slate-900">{tr.title}</h4>
                              {catName && <Badge variant="secondary">{catName}</Badge>}
                            </div>
                            <p className="text-sm text-slate-600">
                              {tr.institution || "Organisme non précisé"}
                              {tr.obtained_date ? ` • Obtenu le ${tr.obtained_date}` : ""}
                            </p>
                            {tr.credential_id && (
                              <p className="text-xs text-slate-400">
                                ID Certificat : {tr.credential_id}
                              </p>
                            )}
                            {tr.skills.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {tr.skills.map((sid) => {
                                  const sk = allSkills.find((item) => item.id === sid);
                                  return sk ? (
                                    <Badge key={sid} variant="outline" className="text-[11px]">
                                      {sk.name}
                                    </Badge>
                                  ) : null;
                                })}
                              </div>
                            )}
                          </div>
                          <Button
                            id={`remove-training-btn-${tr.localId}`}
                            name={`remove_training_${tr.localId}`}
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveTraining(tr.localId)}
                            className="text-slate-400 hover:text-destructive shrink-0"
                            aria-label={`Supprimer la formation ${tr.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Formulaire d'ajout de formation */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
                  <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <Plus className="w-4 h-4 text-primary" />
                    Ajouter une formation ou certification
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="training-title-input">Intitulé de la formation</Label>
                      <Input
                        id="training-title-input"
                        name="training_title"
                        placeholder="Ex: AWS Certified Solutions Architect"
                        value={newTrainingTitle}
                        onChange={(e) => setNewTrainingTitle(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="training-institution-input">Organisme / École</Label>
                      <Input
                        id="training-institution-input"
                        name="training_institution"
                        placeholder="Ex: Coursera, OpenClassrooms, Université..."
                        value={newTrainingInstitution}
                        onChange={(e) => setNewTrainingInstitution(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="training-category-select">Catégorie associée</Label>
                      <Select value={newTrainingCategory} onValueChange={setNewTrainingCategory}>
                        <SelectTrigger id="training-category-select" name="training_category">
                          <SelectValue placeholder="Optionnel" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Aucune</SelectItem>
                          {categories.map((cat) => (
                            <SelectItem key={cat.id} value={String(cat.id)}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="training-obtained-date">Date d&apos;obtention</Label>
                      <Input
                        id="training-obtained-date"
                        name="training_obtained_date"
                        type="date"
                        value={newTrainingObtainedDate}
                        onChange={(e) => setNewTrainingObtainedDate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="training-expiration-date">Date d&apos;expiration</Label>
                      <Input
                        id="training-expiration-date"
                        name="training_expiration_date"
                        type="date"
                        value={newTrainingExpirationDate}
                        onChange={(e) => setNewTrainingExpirationDate(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="training-credential-id">Identifiant du certificat</Label>
                      <Input
                        id="training-credential-id"
                        name="training_credential_id"
                        placeholder="Ex: CERT-2026-XYZ"
                        value={newTrainingCredentialId}
                        onChange={(e) => setNewTrainingCredentialId(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="training-credential-url">Lien de vérification (URL)</Label>
                      <Input
                        id="training-credential-url"
                        name="training_credential_url"
                        type="url"
                        placeholder="https://..."
                        value={newTrainingCredentialUrl}
                        onChange={(e) => setNewTrainingCredentialUrl(e.target.value)}
                      />
                    </div>
                  </div>

                  {allSkills.length > 0 && (
                    <div className="space-y-2">
                      <Label>Compétences acquises (optionnel)</Label>
                      <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                        {allSkills.slice(0, 24).map((skill) => {
                          const active = newTrainingSkills.includes(skill.id);
                          return (
                            <button
                              key={skill.id}
                              id={`training-skill-chip-${skill.id}`}
                              name={`training_skill_${skill.id}`}
                              type="button"
                              onClick={() => toggleNewTrainingSkill(skill.id)}
                              className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                                active
                                  ? "bg-primary text-white border-primary"
                                  : "bg-white text-slate-600 border-slate-200 hover:border-primary/40"
                              }`}
                            >
                              {skill.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end">
                    <Button
                      id="add-training-submit-btn"
                      name="add_training_submit"
                      type="button"
                      variant="secondary"
                      onClick={handleAddTraining}
                      className="rounded-xl gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Ajouter cette formation
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 6. Téléversement du CV (.pdf / .docx) */}
            <Card className="rounded-3xl border-slate-200/80 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2.5 text-xl">
                  <FileText className="w-5 h-5 text-primary" />
                  Curriculum Vitae (CV)
                </CardTitle>
                <CardDescription>
                  Téléversez votre CV au format PDF ou DOCX (5 Mo max). Un CV augmente votre
                  taux de complétude.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Liste des CVs déjà téléversés */}
                {profile?.cvs && profile.cvs.length > 0 && (
                  <div className="space-y-3">
                    {profile.cvs.map((cv) => (
                      <div
                        key={cv.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border border-slate-200 bg-white"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 truncate">{cv.title}</span>
                              {cv.is_primary && (
                                <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-100">
                                  <Star className="w-3 h-3 mr-1 fill-current" />
                                  Principal
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-slate-500">
                              Téléversé le {new Date(cv.uploaded_at).toLocaleDateString("fr-FR")}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {cv.file_url && (
                            <a
                              href={cv.file_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-semibold text-primary hover:underline px-2 py-1"
                            >
                              Consulter
                            </a>
                          )}
                          {!cv.is_primary && (
                            <Button
                              id={`set-primary-cv-btn-${cv.id}`}
                              name={`set_primary_cv_${cv.id}`}
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setPrimaryCVMutation.mutate(cv.id)}
                              disabled={setPrimaryCVMutation.isPending}
                              className="rounded-xl text-xs"
                            >
                              Définir principal
                            </Button>
                          )}
                          <Button
                            id={`delete-cv-btn-${cv.id}`}
                            name={`delete_cv_${cv.id}`}
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteCVMutation.mutate(cv.id)}
                            disabled={deleteCVMutation.isPending}
                            className="text-slate-400 hover:text-destructive"
                            aria-label={`Supprimer ${cv.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Zone d'upload */}
                <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="cv-title-input">Nom du document CV</Label>
                      <Input
                        id="cv-title-input"
                        name="cv_title"
                        placeholder="Ex: CV Développeur 2026"
                        value={cvTitle}
                        onChange={(e) => setCvTitle(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="cv-file-input">Fichier (.pdf, .doc, .docx)</Label>
                      <Input
                        ref={fileInputRef}
                        id="cv-file-input"
                        name="cv_file"
                        type="file"
                        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        onChange={(e) =>
                          validateAndSetCvFile(e.target.files ? e.target.files[0] : null)
                        }
                        className="cursor-pointer bg-white"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs text-slate-500">
                      {selectedCvFile
                        ? `Fichier prêt : ${selectedCvFile.name} (${(
                            selectedCvFile.size /
                            (1024 * 1024)
                          ).toFixed(2)} Mo)`
                        : "Formats acceptés : PDF, DOC, DOCX — Taille max : 5 Mo."}
                    </p>
                    <Button
                      id="upload-cv-submit-btn"
                      name="upload_cv_submit"
                      type="button"
                      variant="outline"
                      onClick={handleUploadCV}
                      disabled={!selectedCvFile || uploadCVMutation.isPending}
                      className="rounded-xl gap-2 border-primary/40 text-primary hover:bg-primary/5"
                    >
                      {uploadCVMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Téléversement...
                        </>
                      ) : (
                        <>
                          <UploadCloud className="w-4 h-4" />
                          Téléverser le CV maintenant
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Bar */}
            <div className="sticky bottom-4 z-30 bg-white/90 backdrop-blur-xl border border-slate-200 shadow-2xl rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-black text-sm shrink-0">
                  {liveCompletionPercentage}%
                </div>
                <div>
                  <p className="font-bold text-slate-900 text-sm">
                    Complétude estimée : {liveCompletionPercentage}%
                  </p>
                  <p className="text-xs text-slate-500">
                    Enregistrez pour recalculer vos recommandations d&apos;opportunités.
                  </p>
                </div>
              </div>

              <Button
                id="save-candidate-profile-btn"
                name="save_candidate_profile"
                type="submit"
                size="lg"
                disabled={updateProfileMutation.isPending || uploadCVMutation.isPending}
                className="w-full sm:w-auto rounded-xl px-8 font-bold gap-2 shadow-lg shadow-primary/20"
              >
                {updateProfileMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Enregistrement...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Enregistrer mon profil
                  </>
                )}
              </Button>
            </div>
          </form>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default CandidateProfile;
