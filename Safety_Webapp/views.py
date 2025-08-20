from django.shortcuts import render, redirect, get_object_or_404
from django.http import JsonResponse
from django.contrib.auth import authenticate, login, logout
from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.contrib.auth.models import User
from django.utils import timezone
from django.db.models import Q
from django.conf import settings
from django.core.paginator import Paginator
from .models import SafetyZone, IncidentReport, EmergencyContact, UserProfile, SOSAlert ,ContactMessage
from .forms import SimpleRegisterForm
import json
import math
from django.views.decorators.csrf import csrf_exempt
from datetime import timedelta

def calculate_distance(lat1, lon1, lat2, lon2):
    """
    Calculate the great circle distance between two points 
    on the earth (specified in decimal degrees)
    Returns distance in meters
    """
    lat1, lon1, lat2, lon2 = map(math.radians, [lat1, lon1, lat2, lon2])
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon/2)**2
    c = 2 * math.asin(math.sqrt(a))
    r = 6371000 
    return c * r


# View Functions
def saferoute(request):
    return render(request,'saferoute.html')

def terms(request):
    return render(request,'terms.html')

def privacypolicy(request):
    return render(request,'privacypolicy.html')

def security(request):
    return render(request,'security.html')

def safetytips(request):
    return render(request,'safetytips.html')


def index(request):
    """Home page"""
    return render(request, 'index.html')

@login_required(login_url='login')
def navbar(request):
    """Navigation bar"""
    return render(request, 'navbar.html')

@login_required(login_url='login')
def footer(request):
    """Footer"""
    return render(request, 'footer.html')

@login_required(login_url='login')
def features(request):
    """Features page"""
    return render(request, 'features.html')

@login_required(login_url='login')
def safety_map(request):
    """Main safety map page"""
    return render(request, 'Safety_Map.html')


def public_alerts(request):
    """Public SOS alerts page"""
    # Get active SOS alerts from last 24 hours
    alerts = SOSAlert.objects.filter(
        status='active',
        is_public=True,
        created_at__gte=timezone.now() - timedelta(hours=24)
    ).order_by('-created_at')
    
    # Pagination
    paginator = Paginator(alerts, 10)
    page_number = request.GET.get('page')
    page_alerts = paginator.get_page(page_number)

    # Counts
    total_alerts = SOSAlert.objects.count()  # total from all records
    active_alerts = SOSAlert.objects.filter(status="active").count()

    context = {
        "alerts": page_alerts,
        "total_alerts": total_alerts,
        "active_alerts": active_alerts,
    }
    
    return render(request, 'public_alerts.html', context)


def register(request):
    if request.method == 'POST':
        form = SimpleRegisterForm(request.POST)
        if form.is_valid():
            user = form.save()
            # Create user profile
            UserProfile.objects.create(user=user)
            messages.success(request, 'Registration successful! Please login.')
            return redirect('login')
        else:
            messages.error(request, 'Please correct the errors below.')
    else:
        form = SimpleRegisterForm()
    return render(request, 'register.html', {'form': form})



@login_required(login_url='login')
def about(request):
    """About page with dynamic stats"""

    total_users = User.objects.count()
    total_zones = SafetyZone.objects.count()
    total_alerts = SOSAlert.objects.count()
    resolved_incidents = SOSAlert.objects.filter(status="resolved").count()

    context = {
        "total_users": total_users,
        "total_zones": total_zones,
        "total_alerts": total_alerts,
        "resolved_incidents": resolved_incidents,
    }
    return render(request, 'about.html', context)



def login_page(request):
    """User login"""
    if request.method == 'POST':
        email = request.POST.get('emailid', '').strip()
        password = request.POST.get('password', '').strip()
        
        if not email or not password:
            messages.error(request, 'Please provide both email and password.')
            return render(request, 'login.html')
        
        try:
            user_obj = User.objects.get(email=email)
            user = authenticate(request, username=user_obj.username, password=password)
            if user is not None:
                login(request, user)
                # Ensure user has a profile
                UserProfile.objects.get_or_create(user=user)
                return redirect('profile')
            else:
                messages.error(request, 'Invalid email or password.')
        except User.DoesNotExist:
            messages.error(request, 'Email not registered. Please register first.')
    
    return render(request, 'login.html')

def logoutbutton(request):
    """User logout"""
    logout(request)
    messages.success(request, 'You have been logged out successfully.')
    return redirect('login')

@login_required(login_url='login')
def profile(request):
    """User profile page with emergency contact management"""
    userprofile, created = UserProfile.objects.get_or_create(user=request.user)
    
    if request.method == 'POST':
        # Update profile information
        userprofile.full_name = request.POST.get('full_name', '').strip()
        userprofile.phone_number = request.POST.get('phone_number', '').strip()
        userprofile.gender = request.POST.get('gender', '')
        userprofile.address = request.POST.get('address', '').strip()
        userprofile.blood_group = request.POST.get('blood_group', '')
        userprofile.emergency_contact = request.POST.get('emergency_contact', '').strip()
        userprofile.emergency_contact_name = request.POST.get('emergency_contact_name', '').strip()
        
        # Handle date of birth
        dob = request.POST.get('dob')
        if dob:
            userprofile.dob = dob
        
        userprofile.save()
        messages.success(request, 'Profile updated successfully!')
        return redirect('profile')
    
    return render(request, 'profile.html', {'userprofile': userprofile})

@login_required(login_url='login')
def upload_photo(request):
    """Upload profile photo"""
    if request.method == 'POST':
        if 'profilephoto' in request.FILES:
            profilephoto = request.FILES['profilephoto']
            userprofile, created = UserProfile.objects.get_or_create(user=request.user)
            userprofile.profilephoto = profilephoto
            userprofile.save()
            messages.success(request, 'Profile photo updated successfully!')
        else:
            messages.error(request, 'Please select a photo to upload.')
        return redirect('profile')
    else:
        return render(request, 'upload.html')


@login_required(login_url='login')
def contact_view(request):
    if request.method == "POST":
        ContactMessage.objects.create(
            user=request.user,
            name=request.POST.get("name"),
            email=request.POST.get("email"),
            phone=request.POST.get("phone"),
            subject=request.POST.get("subject"),
            message=request.POST.get("message")
        )
        messages.success(request, "Your message has been sent successfully!")
        return redirect('contact')

    return render(request, 'contact.html')


# API Views
@csrf_exempt
def nearby_safety_zones(request):
    """API to get nearby safety zones"""
    if request.method == 'GET':
        lat = request.GET.get('lat')
        lng = request.GET.get('lng')
        radius = float(request.GET.get('radius', 5000))  # Default 5km radius
        
        if not lat or not lng:
            return JsonResponse({
                'success': False,
                'error': 'Latitude and longitude parameters are required'
            }, status=400)
        
        try:
            user_lat = float(lat)
            user_lng = float(lng)
            
            zones = []
            for zone in SafetyZone.objects.filter(is_active=True):
                distance = calculate_distance(user_lat, user_lng, zone.latitude, zone.longitude)
                
                if distance <= radius:
                    zones.append({
                        'id': zone.id,
                        'name': zone.name,
                        'zone_type': zone.zone_type,
                        'latitude': zone.latitude,
                        'longitude': zone.longitude,
                        'radius': zone.radius,
                        'description': zone.description,
                        'distance': round(distance, 2),
                        'created_at': zone.created_at.isoformat()
                    })
            
            # Sort by distance
            zones.sort(key=lambda x: x['distance'])
            
            return JsonResponse({
                'success': True,
                'zones': zones,
                'count': len(zones)
            })
            
        except Exception as e:
            return JsonResponse({
                'success': False,
                'error': f'Server error: {str(e)}'
            }, status=500)

@csrf_exempt
def nearby_incidents(request):
    """API to get nearby incidents"""
    if request.method == 'GET':
        lat = request.GET.get('lat')
        lng = request.GET.get('lng')
        radius = float(request.GET.get('radius', 5000))  # Default 5km radius
        incident_type = request.GET.get('type')
        
        if not lat or not lng:
            return JsonResponse({
                'success': False,
                'error': 'Latitude and longitude parameters are required'
            }, status=400)
        
        try:
            user_lat = float(lat)
            user_lng = float(lng)
            
            incidents = IncidentReport.objects.filter(is_active=True)
            if incident_type and incident_type != 'all':
                incidents = incidents.filter(incident_type=incident_type)
                
            incident_list = []
            for incident in incidents:
                distance = calculate_distance(user_lat, user_lng, incident.latitude, incident.longitude)
                
                if distance <= radius:
                    incident_list.append({
                        'id': incident.id,
                        'incident_type': incident.incident_type,
                        'incident_type_display': incident.get_incident_type_display(),
                        'severity': incident.severity,
                        'severity_display': incident.get_severity_display(),
                        'latitude': incident.latitude,
                        'longitude': incident.longitude,
                        'description': incident.description,
                        'reported_by': incident.reported_by.username if incident.reported_by else 'Anonymous',
                        'created_at': incident.created_at.isoformat(),
                        'distance': round(distance, 2)
                    })
            
            # Sort by distance
            incident_list.sort(key=lambda x: x['distance'])
            
            return JsonResponse({
                'success': True,
                'incidents': incident_list,
                'count': len(incident_list)
            })
            
        except Exception as e:
            return JsonResponse({
                'success': False,
                'error': f'Server error: {str(e)}'
            }, status=500)

@csrf_exempt
def report_incident(request):
    """API to report new incident"""
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            user = request.user if request.user.is_authenticated else None
            
            # Validate required fields
            required_fields = ['incident_type', 'latitude', 'longitude']
            for field in required_fields:
                if not data.get(field):
                    return JsonResponse({
                        'success': False,
                        'error': f'Field {field} is required'
                    }, status=400)
            
            incident = IncidentReport.objects.create(
                incident_type=data.get('incident_type'),
                severity=data.get('severity', 'medium'),
                latitude=float(data['latitude']),
                longitude=float(data['longitude']),
                description=data.get('description', ''),
                reported_by=user
            )
            
            return JsonResponse({
                'success': True,
                'id': incident.id,
                'message': 'Incident reported successfully',
                'data': {
                    'id': incident.id,
                    'incident_type': incident.incident_type,
                    'severity': incident.severity,
                    'created_at': incident.created_at.isoformat()
                }
            })
            
        except json.JSONDecodeError:
            return JsonResponse({
                'success': False,
                'error': 'Invalid JSON data'
            }, status=400)
        except Exception as e:
            return JsonResponse({
                'success': False,
                'error': f'Server error: {str(e)}'
            }, status=500)
    
    return JsonResponse({
        'success': False,
        'error': 'Invalid request method'
    }, status=405)

@csrf_exempt
def nearby_emergency_contacts(request):
    """API to get nearby emergency contacts"""
    if request.method == 'GET':
        lat = request.GET.get('lat')
        lng = request.GET.get('lng')
        radius = float(request.GET.get('radius', 10000))  # Default 10km radius
        contact_type = request.GET.get('type')
        
        if not lat or not lng:
            return JsonResponse({
                'success': False,
                'error': 'Latitude and longitude parameters are required'
            }, status=400)
        
        try:
            user_lat = float(lat)
            user_lng = float(lng)
            
            contacts = EmergencyContact.objects.filter(is_active=True)
            if contact_type and contact_type != 'all':
                contacts = contacts.filter(contact_type=contact_type)
                
            contact_list = []
            for contact in contacts:
                distance = calculate_distance(user_lat, user_lng, contact.latitude, contact.longitude)
                
                if distance <= radius:
                    contact_list.append({
                        'id': contact.id,
                        'name': contact.name,
                        'contact_type': contact.contact_type,
                        'contact_type_display': contact.get_contact_type_display(),
                        'phone': contact.phone,
                        'latitude': contact.latitude,
                        'longitude': contact.longitude,
                        'description': contact.description,
                        'address': contact.address,
                        'distance': round(distance, 2)
                    })
            
            # Sort by distance
            contact_list.sort(key=lambda x: x['distance'])
            
            return JsonResponse({
                'success': True,
                'contacts': contact_list,
                'count': len(contact_list)
            })
            
        except Exception as e:
            return JsonResponse({
                'success': False,
                'error': f'Server error: {str(e)}'
            }, status=500)

@csrf_exempt
def send_sos_alert(request):
    """API to send SOS emergency alert"""
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            user = request.user if request.user.is_authenticated else None
            
            # Validate required fields
            required_fields = ['latitude', 'longitude']
            for field in required_fields:
                if field not in data:
                    return JsonResponse({
                        'success': False,
                        'error': f'Field {field} is required'
                    }, status=400)
            
            # Check if user already has an active SOS alert (prevent spam)
            if user:
                active_alerts = SOSAlert.objects.filter(
                    user=user,
                    status='active',
                    created_at__gte=timezone.now() - timedelta(minutes=10)
                )
                if active_alerts.exists():
                    return JsonResponse({
                        'success': False,
                        'error': 'You already have an active SOS alert. Please wait 10 minutes before sending another.'
                    }, status=400)
            
            sos_alert = SOSAlert.objects.create(
                user=user,
                latitude=float(data['latitude']),
                longitude=float(data['longitude']),
                message=data.get('message', 'Emergency help needed!'),
                is_public=data.get('is_public', True)
            )
            
            response_data = {
                'success': True,
                'id': sos_alert.id,
                'message': 'SOS alert sent successfully',
                'data': {
                    'id': sos_alert.id,
                    'latitude': sos_alert.latitude,
                    'longitude': sos_alert.longitude,
                    'message': sos_alert.message,
                    'status': sos_alert.status,
                    'created_at': sos_alert.created_at.isoformat(),
                    'emergency_contact': sos_alert.emergency_contact,
                    'emergency_contact_name': sos_alert.emergency_contact_name
                }
            }
            
            return JsonResponse(response_data)
            
        except json.JSONDecodeError:
            return JsonResponse({
                'success': False,
                'error': 'Invalid JSON data'
            }, status=400)
        except Exception as e:
            return JsonResponse({
                'success': False,
                'error': f'Server error: {str(e)}'
            }, status=500)
    
    return JsonResponse({
        'success': False,
        'error': 'Invalid request method'
    }, status=405)

@csrf_exempt
def get_public_sos_alerts(request):
    """API to get public SOS alerts for map display"""
    if request.method == 'GET':
        lat = request.GET.get('lat')
        lng = request.GET.get('lng')
        radius = float(request.GET.get('radius', 10000))  # Default 10km radius
        
        if not lat or not lng:
            return JsonResponse({
                'success': False,
                'error': 'Latitude and longitude parameters are required'
            }, status=400)
        
        try:
            user_lat = float(lat)
            user_lng = float(lng)
            
            # Get active SOS alerts from last 2 hours
            alerts = SOSAlert.objects.filter(
                status='active',
                is_public=True,
                created_at__gte=timezone.now() - timedelta(hours=2)
            )
            
            alert_list = []
            for alert in alerts:
                distance = calculate_distance(user_lat, user_lng, alert.latitude, alert.longitude)
                
                if distance <= radius:
                    alert_list.append({
                        'id': alert.id,
                        'latitude': alert.latitude,
                        'longitude': alert.longitude,
                        'message': alert.message,
                        'status': alert.status,
                        'created_at': alert.created_at.isoformat(),
                        'emergency_contact': alert.emergency_contact,
                        'emergency_contact_name': alert.emergency_contact_name,
                        'distance': round(distance, 2),
                        'user': alert.user.username if alert.user else 'Anonymous'
                    })
            
            # Sort by creation time (newest first)
            alert_list.sort(key=lambda x: x['created_at'], reverse=True)
            
            return JsonResponse({
                'success': True,
                'alerts': alert_list,
                'count': len(alert_list)
            })
            
        except Exception as e:
            return JsonResponse({
                'success': False,
                'error': f'Server error: {str(e)}'
            }, status=500)