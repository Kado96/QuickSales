import {
  Briefcase,
  Building2,
  Calendar,
  GraduationCap,
  MapPin,
  Sparkles,
  Star,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import type { Opportunity } from "@/lib/types";

interface OpportunityCardProps {
  opportunity: Opportunity;
  variant?: "recommended" | "similar" | "catalog";
  onSelect: (opportunity: Opportunity) => void;
}

function formatSalary(opp: Opportunity): string | null {
  const min = opp.salary_min ? Number(opp.salary_min) : null;
  const max = opp.salary_max ? Number(opp.salary_max) : null;
  const currency = opp.currency || "BIF";
  if (min && max) {
    return `${min.toLocaleString("fr-FR")} – ${max.toLocaleString("fr-FR")} ${currency}`;
  }
  if (min) return `À partir de ${min.toLocaleString("fr-FR")} ${currency}`;
  if (max) return `Jusqu'à ${max.toLocaleString("fr-FR")} ${currency}`;
  return null;
}

const OpportunityCard = ({
  opportunity,
  variant = "catalog",
  onSelect,
}: OpportunityCardProps) => {
  const score = opportunity.match_score;
  const salaryText = formatSalary(opportunity);

  const getScoreBadgeClass = () => {
    if (score === null || score === undefined) {
      return "bg-slate-100 text-slate-700 border-slate-200";
    }
    if (score >= 80) {
      return "bg-emerald-500 text-white border-emerald-600 shadow-sm shadow-emerald-500/20";
    }
    if (score >= 60) {
      return "bg-primary text-primary-foreground border-primary shadow-sm shadow-primary/20";
    }
    return "bg-amber-100 text-amber-800 border-amber-200";
  };

  return (
    <Card
      className={`group rounded-3xl border transition-all duration-300 flex flex-col justify-between hover:-translate-y-1 hover:shadow-xl ${
        variant === "recommended"
          ? "border-primary/25 bg-white shadow-md shadow-primary/5"
          : "border-slate-200/80 bg-white shadow-sm"
      }`}
    >
      <div>
        <CardHeader className="pb-3 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {opportunity.category_detail && (
                <Badge variant="secondary" className="text-[11px] font-semibold">
                  {opportunity.category_detail.name}
                </Badge>
              )}
              {opportunity.subcategory_detail && (
                <Badge variant="outline" className="text-[11px] text-slate-600">
                  {opportunity.subcategory_detail.name}
                </Badge>
              )}
              {opportunity.is_featured && (
                <Badge className="bg-amber-500/15 text-amber-700 border-amber-300 hover:bg-amber-500/15 text-[11px]">
                  <Star className="w-3 h-3 mr-1 fill-amber-500 text-amber-500" />
                  À la une
                </Badge>
              )}
            </div>

            {score !== null && score !== undefined ? (
              <Badge
                className={`shrink-0 px-3 py-1 rounded-full text-xs font-black tracking-wide border ${getScoreBadgeClass()}`}
              >
                <Sparkles className="w-3 h-3 mr-1" />
                {score}% Match
              </Badge>
            ) : variant === "similar" ? (
              <Badge
                variant="outline"
                className="shrink-0 px-3 py-1 rounded-full text-xs font-bold bg-sky-50 text-sky-700 border-sky-200"
              >
                Même catégorie
              </Badge>
            ) : null}
          </div>

          <div>
            <CardTitle className="font-heading text-lg md:text-xl font-bold text-slate-900 group-hover:text-primary transition-colors line-clamp-2">
              {opportunity.title}
            </CardTitle>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 font-medium">
              {opportunity.company_name && (
                <span className="inline-flex items-center gap-1 text-slate-700 font-semibold">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  {opportunity.company_name}
                </span>
              )}
              {opportunity.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {opportunity.location}
                </span>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {opportunity.summary && (
            <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
              {opportunity.summary}
            </p>
          )}

          {/* Métadonnées contrat & niveau */}
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium">
              <Briefcase className="w-3 h-3 text-slate-500" />
              {opportunity.opportunity_type_label} • {opportunity.contract_type_label}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium">
              {opportunity.work_mode_label}
            </span>
            {opportunity.min_education_level_detail && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium">
                <GraduationCap className="w-3 h-3 text-slate-500" />
                {opportunity.min_education_level_detail.name}
              </span>
            )}
          </div>

          {salaryText && (
            <p className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-1.5 inline-block">
              {salaryText}
            </p>
          )}

          {/* Compétences */}
          {opportunity.skills && opportunity.skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {opportunity.skills.slice(0, 4).map((sk) => (
                <Badge
                  key={sk.id}
                  variant="outline"
                  className={`text-[11px] ${
                    sk.requirement_type === "required"
                      ? "border-primary/30 bg-primary/5 text-slate-800"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  {sk.skill_name}
                </Badge>
              ))}
              {opportunity.skills.length > 4 && (
                <Badge variant="outline" className="text-[11px] text-slate-500">
                  +{opportunity.skills.length - 4}
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </div>

      <CardFooter className="pt-2 pb-5 flex items-center justify-between gap-3 border-t border-slate-100 mt-2">
        <div className="text-xs text-slate-400 flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" />
          {opportunity.deadline
            ? `Clôture : ${new Date(opportunity.deadline).toLocaleDateString("fr-FR")}`
            : `Publiée le ${new Date(opportunity.created_at).toLocaleDateString("fr-FR")}`}
        </div>
        <Button
          id={`opportunity-detail-btn-${opportunity.id}`}
          name={`opportunity_detail_${opportunity.id}`}
          type="button"
          size="sm"
          variant={variant === "recommended" ? "default" : "outline"}
          onClick={() => onSelect(opportunity)}
          className="rounded-xl font-semibold"
        >
          Voir détails
        </Button>
      </CardFooter>
    </Card>
  );
};

export default OpportunityCard;
