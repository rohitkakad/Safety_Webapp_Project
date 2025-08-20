from django.db import models
from django.contrib.auth.models import User
from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator, MaxValueValidator

User = get_user_model()

class Logins(models.Model):
    """Legacy login model - kept for compatibility"""
    emailid = models.EmailField(max_length=100, null=True, blank=True)
    password = models.CharField(max_length=100, null=True, blank=True)
    
    def __str__(self):
        return self.emailid or "No Email"
    

class ContactMessage(models.Model):
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    name = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(max_length=15, blank=True, null=True)
    subject = models.CharField(max_length=100)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.subject}"

class UserProfile(models.Model):
    """Extended user profile with emergency contact info"""
    user = models.OneToOneField(User, on_delete=models.CASCADE, null=True, blank=True)
    profilephoto = models.ImageField(upload_to='userprofile/', null=True, blank=True)
    full_name = models.CharField(max_length=100, null=True, blank=True)
    phone_number = models.CharField(max_length=15, null=True, blank=True)
    gender = models.CharField(max_length=10, choices=[
        ('male', 'Male'),
        ('female', 'Female'),
        ('other', 'Other')
    ], null=True, blank=True)
    dob = models.DateField(null=True, blank=True)
    address = models.TextField(null=True, blank=True)
    blood_group = models.CharField(max_length=5, choices=[
        ('A+', 'A+'), ('A-', 'A-'),
        ('B+', 'B+'), ('B-', 'B-'),
        ('AB+', 'AB+'), ('AB-', 'AB-'),
        ('O+', 'O+'), ('O-', 'O-')
    ], null=True, blank=True)
    emergency_contact = models.CharField(max_length=50, null=True, blank=True, 
                                       help_text="Emergency contact phone number")
    emergency_contact_name = models.CharField(max_length=100, null=True, blank=True,
                                            help_text="Emergency contact person name")

    def __str__(self):
        return self.user.username if self.user else "No User"

class SafetyZone(models.Model):
    """Safety zones that can be marked as safe or risky areas"""
    ZONE_TYPE_CHOICES = [
        ('safe', 'Safe Zone'),
        ('risky', 'Risky Zone'),
        ('neutral', 'Neutral Zone'),
    ]
    
    name = models.CharField(max_length=255, help_text="Name of the safety zone")
    zone_type = models.CharField(max_length=10, choices=ZONE_TYPE_CHOICES, default='neutral')
    latitude = models.FloatField(validators=[MinValueValidator(-90), MaxValueValidator(90)])
    longitude = models.FloatField(validators=[MinValueValidator(-180), MaxValueValidator(180)])
    radius = models.FloatField(help_text="Radius in meters", validators=[MinValueValidator(10)])
    description = models.TextField(blank=True, help_text="Description of the zone")
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.get_zone_type_display()}: {self.name}"

class IncidentReport(models.Model):
    """User-reported incidents for community awareness"""
    INCIDENT_TYPE_CHOICES = [
        ('crime', 'Crime Report'),
        ('theft', 'Theft'),
        ('robbery', 'Robbery'),
        ('harassment', 'Harassment'),
        ('accident', 'Traffic Accident'),
        ('hazard', 'Road Hazard'),
        ('medical', 'Medical Emergency'),
        ('other', 'Other'),
    ]
    
    SEVERITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('critical', 'Critical'),
    ]
    
    incident_type = models.CharField(max_length=20, choices=INCIDENT_TYPE_CHOICES)
    severity = models.CharField(max_length=10, choices=SEVERITY_CHOICES, default='medium')
    latitude = models.FloatField(validators=[MinValueValidator(-90), MaxValueValidator(90)])
    longitude = models.FloatField(validators=[MinValueValidator(-180), MaxValueValidator(180)])
    description = models.TextField(help_text="Describe what happened")
    reported_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_verified = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.get_incident_type_display()} at {self.created_at.strftime('%Y-%m-%d %H:%M')}"

class EmergencyContact(models.Model):
    """Public emergency contacts (hospitals, police stations, etc.)"""
    CONTACT_TYPE_CHOICES = [
        ('police', 'Police Station'),
        ('hospital', 'Hospital'),
        ('fire', 'Fire Department'),
        ('ambulance', 'Ambulance Service'),
        ('other', 'Other Emergency Service'),
    ]
    
    name = models.CharField(max_length=255)
    contact_type = models.CharField(max_length=10, choices=CONTACT_TYPE_CHOICES)
    phone = models.CharField(max_length=20)
    latitude = models.FloatField(validators=[MinValueValidator(-90), MaxValueValidator(90)])
    longitude = models.FloatField(validators=[MinValueValidator(-180), MaxValueValidator(180)])
    description = models.TextField(blank=True)
    address = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['contact_type', 'name']
    
    def __str__(self):
        return f"{self.get_contact_type_display()}: {self.name}"

class SOSAlert(models.Model):
    """SOS emergency alerts sent by users"""
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('resolved', 'Resolved'),
        ('cancelled', 'Cancelled'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    latitude = models.FloatField(validators=[MinValueValidator(-90), MaxValueValidator(90)])
    longitude = models.FloatField(validators=[MinValueValidator(-180), MaxValueValidator(180)])
    message = models.TextField(blank=True, default="Emergency help needed!")
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='active')
    created_at = models.DateTimeField(auto_now_add=True)
    resolved_at = models.DateTimeField(null=True, blank=True)
    emergency_contact = models.CharField(max_length=50, blank=True)
    emergency_contact_name = models.CharField(max_length=100, blank=True)
    is_public = models.BooleanField(default=True, help_text="Show this alert publicly")
    
    # Automatically expire alerts after 2 hours
    @property
    def is_expired(self):
        from django.utils import timezone
        from datetime import timedelta
        return self.created_at < timezone.now() - timedelta(hours=2)

    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        username = self.user.username if self.user else 'Anonymous'
        return f"SOS Alert by {username} at {self.created_at.strftime('%Y-%m-%d %H:%M')}"

    def save(self, *args, **kwargs):
        # Auto-populate emergency contact from user profile if available
        if self.user and not self.emergency_contact:
            try:
                profile = self.user.userprofile
                self.emergency_contact = profile.emergency_contact or ''
                self.emergency_contact_name = profile.emergency_contact_name or ''
            except:
                pass
        super().save(*args, **kwargs)