from django.contrib import admin
from .models import Event


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ['title', 'location', 'start_date', 'end_date', 'status', 'participant_count']
    list_filter = ['status', 'start_date']
    search_fields = ['title', 'location']
    ordering = ['-start_date']
