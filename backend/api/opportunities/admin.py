from django.contrib import admin

from .models import Opportunity, OpportunitySkill


class OpportunitySkillInline(admin.TabularInline):
    model = OpportunitySkill
    extra = 1


@admin.register(Opportunity)
class OpportunityAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'company_name',
        'category',
        'min_education_level',
        'opportunity_type',
        'status',
        'is_featured',
        'created_at',
    )
    list_filter = ('status', 'opportunity_type', 'contract_type', 'work_mode', 'category', 'is_featured')
    search_fields = ('title', 'company_name', 'summary', 'location')
    inlines = [OpportunitySkillInline]
