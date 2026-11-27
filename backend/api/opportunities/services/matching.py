"""
Algorithme pur de scoring de compatibilité (0 - 100%) entre un profil candidat
et une opportunité.

Barème total = 100 points :
- Catégorie & Sous-catégorie : 35 pts
- Diplôme (EducationLevel rank 0..6) : 25 pts
- Compétences (required / preferred pondérées) : 35 pts
- Formations & Certifications : 5 pts
"""

from dataclasses import dataclass, field
from typing import Dict, List, Optional, Set

CATEGORY_MAX_POINTS = 35.0
EDUCATION_MAX_POINTS = 25.0
SKILLS_MAX_POINTS = 35.0
TRAINING_MAX_POINTS = 5.0


@dataclass(frozen=True)
class OpportunitySkillSpec:
    skill_id: int
    skill_name: str
    requirement_type: str  # 'required' | 'preferred'
    weight: int = 1


@dataclass(frozen=True)
class CandidateMatchContext:
    primary_category_id: Optional[int] = None
    secondary_category_ids: Set[int] = field(default_factory=set)
    subcategory_ids: Set[int] = field(default_factory=set)
    subcategory_parent_category_ids: Set[int] = field(default_factory=set)
    education_rank: Optional[int] = None
    skill_proficiencies: Dict[int, int] = field(default_factory=dict)
    training_category_ids: Set[int] = field(default_factory=set)
    training_skill_ids: Set[int] = field(default_factory=set)
    trainings_count: int = 0


@dataclass(frozen=True)
class OpportunityMatchContext:
    opportunity_id: int
    category_id: Optional[int]
    subcategory_id: Optional[int] = None
    min_education_rank: Optional[int] = None
    requires_training_certification: bool = False
    skills: List[OpportunitySkillSpec] = field(default_factory=list)


def build_candidate_context(profile) -> CandidateMatchContext:
    """Extrait un contexte immuable depuis une instance CandidateProfile."""
    secondary_ids = set(profile.secondary_categories.values_list('id', flat=True))
    sub_rows = list(profile.subcategories.values_list('id', 'category_id'))
    subcategory_ids = {sub_id for sub_id, _ in sub_rows}
    subcategory_parent_ids = {cat_id for _, cat_id in sub_rows if cat_id is not None}

    skill_proficiencies = {
        ps.skill_id: ps.proficiency for ps in profile.profile_skills.all()
    }

    training_category_ids = set()
    training_skill_ids = set()
    trainings = list(profile.trainings.all())
    for training in trainings:
        if training.category_id is not None:
            training_category_ids.add(training.category_id)
        for sk in training.skills.all():
            training_skill_ids.add(sk.id)

    education_rank = (
        profile.education_level.rank if profile.education_level is not None else None
    )

    return CandidateMatchContext(
        primary_category_id=profile.primary_category_id,
        secondary_category_ids=secondary_ids,
        subcategory_ids=subcategory_ids,
        subcategory_parent_category_ids=subcategory_parent_ids,
        education_rank=education_rank,
        skill_proficiencies=skill_proficiencies,
        training_category_ids=training_category_ids,
        training_skill_ids=training_skill_ids,
        trainings_count=len(trainings),
    )


def build_opportunity_context(opportunity) -> OpportunityMatchContext:
    """Extrait un contexte immuable depuis une instance Opportunity."""
    skills = [
        OpportunitySkillSpec(
            skill_id=os.skill_id,
            skill_name=os.skill.name,
            requirement_type=os.requirement_type,
            weight=os.weight,
        )
        for os in opportunity.opportunity_skills.all()
    ]
    min_rank = (
        opportunity.min_education_level.rank
        if opportunity.min_education_level is not None
        else None
    )
    return OpportunityMatchContext(
        opportunity_id=opportunity.id,
        category_id=opportunity.category_id,
        subcategory_id=opportunity.subcategory_id,
        min_education_rank=min_rank,
        requires_training_certification=opportunity.requires_training_certification,
        skills=skills,
    )


def _score_category(
    candidate: CandidateMatchContext, opportunity: OpportunityMatchContext
) -> dict:
    cat_id = opportunity.category_id
    sub_id = opportunity.subcategory_id

    if cat_id is not None and cat_id == candidate.primary_category_id:
        if sub_id is None or sub_id in candidate.subcategory_ids:
            return {
                'score': CATEGORY_MAX_POINTS,
                'max': int(CATEGORY_MAX_POINTS),
                'matched': True,
                'reason': 'primary_category_and_subcategory',
            }
        return {
            'score': 28.0,
            'max': int(CATEGORY_MAX_POINTS),
            'matched': True,
            'reason': 'primary_category',
        }

    if cat_id is not None and cat_id in candidate.secondary_category_ids:
        if sub_id is not None and sub_id in candidate.subcategory_ids:
            return {
                'score': 26.0,
                'max': int(CATEGORY_MAX_POINTS),
                'matched': True,
                'reason': 'secondary_category_and_subcategory',
            }
        return {
            'score': 22.0,
            'max': int(CATEGORY_MAX_POINTS),
            'matched': True,
            'reason': 'secondary_category',
        }

    if sub_id is not None and sub_id in candidate.subcategory_ids:
        return {
            'score': 20.0,
            'max': int(CATEGORY_MAX_POINTS),
            'matched': True,
            'reason': 'subcategory_only',
        }

    if cat_id is not None and cat_id in candidate.subcategory_parent_category_ids:
        return {
            'score': 16.0,
            'max': int(CATEGORY_MAX_POINTS),
            'matched': True,
            'reason': 'sibling_subcategory_category',
        }

    if cat_id is not None and cat_id in candidate.training_category_ids:
        return {
            'score': 10.0,
            'max': int(CATEGORY_MAX_POINTS),
            'matched': False,
            'reason': 'training_category_affinity',
        }

    return {
        'score': 0.0,
        'max': int(CATEGORY_MAX_POINTS),
        'matched': False,
        'reason': 'no_match',
    }


def _score_education(
    candidate: CandidateMatchContext, opportunity: OpportunityMatchContext
) -> dict:
    required_rank = opportunity.min_education_rank
    candidate_rank = candidate.education_rank

    if required_rank is None:
        return {
            'score': EDUCATION_MAX_POINTS,
            'max': int(EDUCATION_MAX_POINTS),
            'matched': True,
            'candidate_rank': candidate_rank,
            'required_rank': None,
        }

    if candidate_rank is None:
        return {
            'score': 0.0,
            'max': int(EDUCATION_MAX_POINTS),
            'matched': False,
            'candidate_rank': None,
            'required_rank': required_rank,
        }

    gap = required_rank - candidate_rank
    if gap <= 0:
        score = EDUCATION_MAX_POINTS
        matched = True
    elif gap == 1:
        score = 15.0
        matched = False
    elif gap == 2:
        score = 7.0
        matched = False
    else:
        score = 0.0
        matched = False

    return {
        'score': score,
        'max': int(EDUCATION_MAX_POINTS),
        'matched': matched,
        'candidate_rank': candidate_rank,
        'required_rank': required_rank,
    }


def _score_skills(
    candidate: CandidateMatchContext, opportunity: OpportunityMatchContext
) -> dict:
    opp_skills = opportunity.skills
    if not opp_skills:
        return {
            'score': SKILLS_MAX_POINTS,
            'max': int(SKILLS_MAX_POINTS),
            'matched_count': 0,
            'total_count': 0,
            'matched_skills': [],
            'missing_required_skills': [],
            'missing_preferred_skills': [],
        }

    total_weight = 0.0
    earned_weight = 0.0
    matched_skills = []
    missing_required = []
    missing_preferred = []

    for spec in opp_skills:
        multiplier = 2.0 if spec.requirement_type == 'required' else 1.0
        effective_weight = multiplier * max(1, spec.weight)
        total_weight += effective_weight

        if spec.skill_id in candidate.skill_proficiencies:
            earned_weight += effective_weight
            matched_skills.append(spec.skill_name)
        else:
            if spec.requirement_type == 'required':
                missing_required.append(spec.skill_name)
            else:
                missing_preferred.append(spec.skill_name)

    ratio = (earned_weight / total_weight) if total_weight > 0 else 1.0
    score = round(SKILLS_MAX_POINTS * ratio, 2)

    return {
        'score': score,
        'max': int(SKILLS_MAX_POINTS),
        'matched_count': len(matched_skills),
        'total_count': len(opp_skills),
        'matched_skills': matched_skills,
        'missing_required_skills': missing_required,
        'missing_preferred_skills': missing_preferred,
    }


def _score_training(
    candidate: CandidateMatchContext, opportunity: OpportunityMatchContext
) -> dict:
    opp_skill_ids = {spec.skill_id for spec in opportunity.skills}
    has_category_match = (
        opportunity.category_id is not None
        and opportunity.category_id in candidate.training_category_ids
    )
    has_skill_match = bool(opp_skill_ids & candidate.training_skill_ids)

    if has_category_match or has_skill_match:
        score = TRAINING_MAX_POINTS
        matched = True
        reason = 'relevant_training'
    elif candidate.trainings_count > 0:
        score = 2.0
        matched = False
        reason = 'general_training'
    else:
        score = 0.0
        matched = False
        reason = 'no_training'

    return {
        'score': score,
        'max': int(TRAINING_MAX_POINTS),
        'matched': matched,
        'reason': reason,
        'trainings_count': candidate.trainings_count,
    }


def calculate_match_score(
    candidate: CandidateMatchContext, opportunity: OpportunityMatchContext
) -> dict:
    """
    Calcule le score pur de matching (0..100%) avec détail par critère.
    """
    category_bd = _score_category(candidate, opportunity)
    education_bd = _score_education(candidate, opportunity)
    skills_bd = _score_skills(candidate, opportunity)
    training_bd = _score_training(candidate, opportunity)

    raw_total = (
        category_bd['score']
        + education_bd['score']
        + skills_bd['score']
        + training_bd['score']
    )
    clamped_score = max(0, min(100, round(raw_total)))

    return {
        'score': clamped_score,
        'raw_score': round(raw_total, 2),
        'breakdown': {
            'category': category_bd,
            'education': education_bd,
            'skills': skills_bd,
            'training': training_bd,
        },
    }


def score_opportunity(profile, opportunity) -> dict:
    """Helper pratique acceptant directement des instances CandidateProfile et Opportunity."""
    return calculate_match_score(
        build_candidate_context(profile),
        build_opportunity_context(opportunity),
    )
