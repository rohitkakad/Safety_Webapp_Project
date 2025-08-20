from django.contrib import admin
from django import forms
from django.utils.html import format_html
from django.utils import timezone
from .models import SafetyZone, IncidentReport, EmergencyContact, UserProfile, SOSAlert, ContactMessage


class SafetyZoneForm(forms.ModelForm):
    class Meta:
        model = SafetyZone
        fields = '__all__'
        widgets = {
            'latitude': forms.NumberInput(attrs={'step': "0.000001", 'placeholder': 'e.g., 19.0760'}),
            'longitude': forms.NumberInput(attrs={'step': "0.000001", 'placeholder': 'e.g., 72.8777'}),
            'radius': forms.NumberInput(attrs={'min': '10', 'step': '1', 'placeholder': 'Radius in meters'}),
            'description': forms.Textarea(attrs={'rows': 3}),
        }

@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'phone', 'subject', 'user', 'created_at')
    search_fields = ('name', 'email', 'phone', 'subject', 'message', 'user__username')
    list_filter = ('subject', 'created_at')
    ordering = ('-created_at',)
    readonly_fields = ('created_at',)
    
@admin.register(SafetyZone)
class SafetyZoneAdmin(admin.ModelAdmin):
    form = SafetyZoneForm
    list_display = ('name', 'zone_type', 'latitude', 'longitude', 'radius', 'is_active', 'created_at')
    list_editable = ('is_active',)
    list_filter = ('zone_type', 'is_active', 'created_at', 'created_by')
    search_fields = ('name', 'description')
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        (None, {
            'fields': ('name', 'zone_type', 'description', 'is_active')
        }),
        ('Location', {
            'fields': ('latitude', 'longitude', 'radius'),
            'classes': ('wide',),
        }),
        ('Metadata', {
            'fields': ('created_by', 'created_at', 'updated_at'),
            'classes': ('collapse',),
        }),
    )
    
    def save_model(self, request, obj, form, change):
        if not change:  # If creating new object
            obj.created_by = request.user
        super().save_model(request, obj, form, change)

@admin.register(IncidentReport)
class IncidentReportAdmin(admin.ModelAdmin):
    list_display = ('incident_type', 'severity', 'reported_by', 'is_verified', 'is_active', 'created_at')
    list_filter = ('incident_type', 'severity', 'is_verified', 'is_active', 'created_at')
    search_fields = ('description', 'reported_by__username')
    readonly_fields = ('created_at', 'updated_at', 'location_link')
    list_editable = ('is_verified', 'is_active')
    
    fieldsets = (
        (None, {
            'fields': ('incident_type', 'severity', 'description', 'is_verified', 'is_active')
        }),
        ('Location', {
            'fields': ('latitude', 'longitude', 'location_link'),
            'classes': ('wide',),
        }),
        ('Metadata', {
            'fields': ('reported_by', 'created_at', 'updated_at'),
            'classes': ('collapse',),
        }),
    )
    
    def location_link(self, obj):
        if obj.latitude and obj.longitude:
            return format_html(
                '<a href="https://www.google.com/maps?q={},{}" target="_blank">View on Map</a>',
                obj.latitude, obj.longitude
            )
        return "No location"
    location_link.short_description = "Map Link"

@admin.register(EmergencyContact)
class EmergencyContactAdmin(admin.ModelAdmin):
    list_display = ('name', 'contact_type', 'phone', 'is_active', 'created_at')
    list_filter = ('contact_type', 'is_active', 'created_at')
    search_fields = ('name', 'phone', 'address')
    readonly_fields = ('created_at', 'location_link')
    list_editable = ('is_active',)
    
    fieldsets = (
        (None, {
            'fields': ('name', 'contact_type', 'phone', 'description', 'address', 'is_active')
        }),
        ('Location', {
            'fields': ('latitude', 'longitude', 'location_link'),
            'classes': ('wide',),
        }),
        ('Metadata', {
            'fields': ('created_at',),
            'classes': ('collapse',),
        }),
    )
    
    def location_link(self, obj):
        if obj.latitude and obj.longitude:
            return format_html(
                '<a href="https://www.google.com/maps?q={},{}" target="_blank">View on Map</a>',
                obj.latitude, obj.longitude
            )
        return "No location"
    location_link.short_description = "Map Link"

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'full_name', 'phone_number', 'gender', 'emergency_contact')
    search_fields = ('user__username', 'user__email', 'full_name', 'phone_number')
    list_filter = ('gender', 'blood_group')
    readonly_fields = ('user',)
    
    fieldsets = (
        ('User Info', {
            'fields': ('user', 'profilephoto', 'full_name', 'phone_number', 'gender', 'dob')
        }),
        ('Additional Details', {
            'fields': ('address', 'blood_group'),
            'classes': ('collapse',),
        }),
        ('Emergency Contact', {
            'fields': ('emergency_contact_name', 'emergency_contact'),
            'classes': ('wide',),
        }),
    )

@admin.register(SOSAlert)
class SOSAlertAdmin(admin.ModelAdmin):
    list_display = ('user', 'status', 'message_preview', 'emergency_contact', 'is_public', 'created_at', 'location_link')
    list_filter = ('status', 'is_public', 'created_at')
    search_fields = ('user__username', 'message', 'emergency_contact_name')
    readonly_fields = ('created_at', 'location_link', 'time_elapsed')
    list_editable = ('status', 'is_public')
    
    fieldsets = (
        ('Alert Info', {
            'fields': ('user', 'message', 'status', 'is_public')
        }),
        ('Location', {
            'fields': ('latitude', 'longitude', 'location_link'),
            'classes': ('wide',),
        }),
        ('Emergency Contact', {
            'fields': ('emergency_contact_name', 'emergency_contact'),
            'classes': ('wide',),
        }),
        ('Timestamps', {
            'fields': ('created_at', 'resolved_at', 'time_elapsed'),
            'classes': ('collapse',),
        }),
    )
    
    def message_preview(self, obj):
        return obj.message[:50] + "..." if len(obj.message) > 50 else obj.message
    message_preview.short_description = "Message"
    
    def location_link(self, obj):
        if obj.latitude and obj.longitude:
            return format_html(
                '<a href="https://www.google.com/maps?q={},{}" target="_blank">View on Map</a>',
                obj.latitude, obj.longitude
            )
        return "No location"
    location_link.short_description = "Map Link"
    
    def time_elapsed(self, obj):
        if obj.created_at:
            elapsed = timezone.now() - obj.created_at
            hours = elapsed.total_seconds() // 3600
            minutes = (elapsed.total_seconds() % 3600) // 60
            
            if hours > 0:
                return f"{int(hours)}h {int(minutes)}m ago"
            else:
                return f"{int(minutes)}m ago"
        return "Unknown"
    time_elapsed.short_description = "Time Elapsed"
    
    def save_model(self, request, obj, form, change):
        if obj.status == 'resolved' and not obj.resolved_at:
            obj.resolved_at = timezone.now()
        super().save_model(request, obj, form, change)

# Custom admin site header
admin.site.site_header = "Safety WebApp Administration"
admin.site.site_title = "Safety WebApp Admin"
admin.site.index_title = "Welcome to Safety WebApp Administration"