"""
Service de partitionnement du feed d'opportunités en 3 sections :
1. 'recommended' : score >= 60%
2. 'similar' : même catégorie / sous-catégories proches / score 35-59% (sans doublon avec recommended)
3. 'catalog' : catalogue complet pour le ruban "Afficher tout"
"""

from typing import Optional

from api.opportunities.models import Opportunity
from .matching import (
    build_candidate_context,
    build_opportunity_context,
    calculate_match_score,
)

RECOMMENDED_MIN_SCORE = 60
SIMILAR_MIN_SCORE = 35


def get_published_opportunities_queryset():
    return (
        Opportunity.objects.filter(status='published')
        .select_related('category', 'subcategory', 'min_education_level')
        .prefetch_related('opportunity_skills__skill')
    )


def build_opportunities_feed(
    profile=None,
    queryset=None,
    recommended_limit: Optional[int] = 12,
    similar_limit: Optional[int] = 12,
    catalog_limit: Optional[int] = 24,
) -> dict:
    """
    Partitionne les opportunités publiées en :
      - recommended (score >= 60)
      - similar (35 <= score < 60 ou même catégorie / sous-catégories proches, sans doublon)
      - catalog (catalogue complet trié par mise en avant + date)
    """
    qs = queryset if queryset is not None else get_published_opportunities_queryset()
    opportunities = list(qs)

    if profile is None:
        catalog_entries = [
            {'opportunity': opp, 'match': None}
            for opp in opportunities
        ]
        sliced_catalog = (
            catalog_entries[:catalog_limit] if catalog_limit is not None else catalog_entries
        )
        return {
            'has_profile': False,
            'recommended': [],
            'similar': [],
            'catalog': sliced_catalog,
            'counts': {
                'recommended': 0,
                'similar': 0,
                'catalog_total': len(catalog_entries),
            },
        }

    cand_ctx = build_candidate_context(profile)
    candidate_category_ids = set(cand_ctx.secondary_category_ids)
    if cand_ctx.primary_category_id is not None:
        candidate_category_ids.add(cand_ctx.primary_category_id)
    candidate_category_ids |= cand_ctx.subcategory_parent_category_ids

    scored_entries = []
    for opp in opportunities:
        opp_ctx = build_opportunity_context(opp)
        match = calculate_match_score(cand_ctx, opp_ctx)
        scored_entries.append({'opportunity': opp, 'match': match})

    # Section 1 : Recommandées (score >= 60%)
    recommended_all = [
        entry for entry in scored_entries if entry['match']['score'] >= RECOMMENDED_MIN_SCORE
    ]
    recommended_all.sort(
        key=lambda e: (
            e['match']['score'],
            1 if e['opportunity'].is_featured else 0,
            e['opportunity'].created_at.timestamp(),
        ),
        reverse=True,
    )
    recommended_ids = {entry['opportunity'].id for entry in recommended_all}

    # Section 2 : Similaires (score 35-59% OU même catégorie / sous-catégories proches, sans doublon)
    similar_all = []
    for entry in scored_entries:
        opp = entry['opportunity']
        if opp.id in recommended_ids:
            continue
        score = entry['match']['score']
        in_score_band = SIMILAR_MIN_SCORE <= score < RECOMMENDED_MIN_SCORE
        same_category_or_close_sub = (
            opp.category_id in candidate_category_ids
            or opp.subcategory_id in cand_ctx.subcategory_ids
        )
        if in_score_band or same_category_or_close_sub:
            similar_all.append(entry)

    similar_all.sort(
        key=lambda e: (
            e['match']['score'],
            1 if e['opportunity'].is_featured else 0,
            e['opportunity'].created_at.timestamp(),
        ),
        reverse=True,
    )

    # Section 3 : Catalogue complet (toutes opportunités publiées)
    catalog_all = sorted(
        scored_entries,
        key=lambda e: (
            1 if e['opportunity'].is_featured else 0,
            e['opportunity'].created_at.timestamp(),
        ),
        reverse=True,
    )

    return {
        'has_profile': True,
        'recommended': (
            recommended_all[:recommended_limit]
            if recommended_limit is not None
            else recommended_all
        ),
        'similar': (
            similar_all[:similar_limit]
            if similar_limit is not None
            else similar_all
        ),
        'catalog': (
            catalog_all[:catalog_limit]
            if catalog_limit is not None
            else catalog_all
        ),
        'counts': {
            'recommended': len(recommended_all),
            'similar': len(similar_all),
            'catalog_total': len(catalog_all),
        },
    }
