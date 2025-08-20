from django.urls import path
from . import views
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    # Main pages
    path('', views.index, name='index'),
    path('navbar/', views.navbar, name='navbar'),
    path('footer/', views.footer, name='footer'),
    path('features/', views.features, name='features'),
    path('safety_map/', views.safety_map, name='safety_map'),
    path('about/', views.about, name='about'),
    path('contact/', views.contact_view, name='contact'),
    path('saferoute/',views.saferoute,name='saferoute'),
    path('terms/',views.terms,name='terms'),
    path('privacypolicy/',views.privacypolicy,name='privacypolicy'),
    path('security/',views.security,name='security'),
    path('safetytips/',views.safetytips,name='safetytips'),

    # Authentication
    path('register/', views.register, name='register'),
    path('login/', views.login_page, name='login'),
    path('logout/', views.logoutbutton, name='logout'),
    
    # User profile
    path('profile/', views.profile, name='profile'),
    path('upload/', views.upload_photo, name='upload'),
    
    # SOS and alerts
    path('public_alerts/', views.public_alerts, name='public_alerts'),
    
    # API endpoints
    path('api/safety-zones/', views.nearby_safety_zones, name='api_safety_zones'),
    path('api/incidents/', views.nearby_incidents, name='api_incidents'),
    path('api/report-incident/', views.report_incident, name='api_report_incident'),
    path('api/emergency-contacts/', views.nearby_emergency_contacts, name='api_emergency_contacts'),
    path('api/send-sos/', views.send_sos_alert, name='api_send_sos'),
    path('api/public-sos/', views.get_public_sos_alerts, name='api_public_sos'),
]

# for media file
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)