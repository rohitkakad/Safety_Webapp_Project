// Map Initialization
let map;
let userMarker;
let alertMarkers = [];
let safetyZoneCircles = [];
let routePolyline = null;
let sosActive = false;
let panelVisible = false;

// Default center coordinates (Mumbai)
const defaultCenter = { lat: 19.0760, lng: 72.8777 };

document.addEventListener('DOMContentLoaded', function() {
    initMap();
    initEventListeners();
    handleMobilePanel();
});

function initMap() {
    map = new google.maps.Map(document.getElementById('safetyMap'), {
        center: defaultCenter,
        zoom: 13,
        mapTypeId: 'roadmap',
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false,
        zoomControl: true,
        zoomControlOptions: {
            position: google.maps.ControlPosition.RIGHT_TOP
        }
    });

    // Try to get user's current location
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            position => {
                const userLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                map.setCenter(userLocation);
                addUserMarker(userLocation);
                fetchAndDisplaySafetyData(userLocation);
            },
            error => {
                console.error("Geolocation error:", error);
                addUserMarker(defaultCenter);
                fetchAndDisplaySafetyData(defaultCenter);
            }
        );
    } else {
        alert("Geolocation is not supported by this browser.");
        addUserMarker(defaultCenter);
        fetchAndDisplaySafetyData(defaultCenter);
    }
}

async function fetchAndDisplaySafetyData(userLocation) {
    try {
        const [zones, incidents, contacts] = await Promise.all([
            fetchSafetyZones(userLocation),
            fetchIncidents(userLocation),
            fetchEmergencyContacts(userLocation)
        ]);
        
        clearSafetyData();
        
        zones.forEach(zone => {
            addSafetyZoneToMap(zone);
        });
        
        incidents.forEach(incident => {
            addIncidentToMap(incident);
            addIncidentToList(incident);
        });
        
        contacts.forEach(contact => {
            addContactToList(contact);
        });
    } catch (error) {
        console.error("Error fetching safety data:", error);
        alert("Failed to load safety data. Please try again.");
    }
}

function clearSafetyData() {
    alertMarkers.forEach(marker => marker.setMap(null));
    alertMarkers = [];
    
    safetyZoneCircles.forEach(circle => circle.setMap(null));
    safetyZoneCircles = [];
    
    document.getElementById('alertList').innerHTML = '';
    document.getElementById('contactList').innerHTML = '';
}

// API Functions
async function fetchSafetyZones(userLocation) {
    try {
        const response = await fetch(`/api/safety-zones/?lat=${userLocation.lat}&lng=${userLocation.lng}&radius=2000`);
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        return data.zones || [];
    } catch (error) {
        console.error("Error fetching safety zones:", error);
        return [];
    }
}

async function fetchIncidents(userLocation) {
    try {
        const response = await fetch(`/api/incidents/?lat=${userLocation.lat}&lng=${userLocation.lng}&radius=2000`);
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        return data.incidents || [];
    } catch (error) {
        console.error("Error fetching incidents:", error);
        return [];
    }
}

async function fetchEmergencyContacts(userLocation) {
    try {
        const response = await fetch(`/api/emergency-contacts/?lat=${userLocation.lat}&lng=${userLocation.lng}&radius=5000`);
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        return data.contacts || [];
    } catch (error) {
        console.error("Error fetching emergency contacts:", error);
        return [];
    }
}

function addUserMarker(position) {
    if (userMarker) {
        userMarker.setMap(null);
    }
    
    userMarker = new google.maps.Marker({
        position: position,
        map: map,
        icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: '#1a73e8',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2
        },
        title: "Your location"
    });
    
    // Add info window
    const infoWindow = new google.maps.InfoWindow({
        content: "You are here"
    });
    
    userMarker.addListener('click', () => {
        infoWindow.open(map, userMarker);
    });
    
    // Open info window by default
    infoWindow.open(map, userMarker);
}

function addSafetyZoneToMap(zone) {
    let zoneColor;
    let fillOpacity;
    
    switch(zone.zone_type) {
        case 'safe':
            zoneColor = '#43a047'; // Green
            fillOpacity = 0.2;
            break;
        case 'risky':
            zoneColor = '#e53935'; // Red
            fillOpacity = 0.2;
            break;
        default:
            zoneColor = '#1e88e5'; // Blue
            fillOpacity = 0.1;
    }
    
    const circle = new google.maps.Circle({
        strokeColor: zoneColor,
        strokeOpacity: 0.8,
        strokeWeight: 2,
        fillColor: zoneColor,
        fillOpacity: fillOpacity,
        map: map,
        center: {
            lat: zone.latitude,
            lng: zone.longitude
        },
        radius: zone.radius,
        zoneId: zone.id
    });
    
    // Add info window
    const infoWindow = new google.maps.InfoWindow({
        content: `
            <h4>${zone.name}</h4>
            <p><strong>Type:</strong> ${zone.zone_type}</p>
            <p><strong>Radius:</strong> ${zone.radius}m</p>
            <p>${zone.description || 'No description available'}</p>
        `
    });
    
    google.maps.event.addListener(circle, 'click', function() {
        infoWindow.setPosition(this.getCenter());
        infoWindow.open(map);
    });
    
    // Store reference to circle
    safetyZoneCircles.push(circle);
}

function addIncidentToMap(incident) {
    let iconColor;
    
    switch(incident.incident_type) {
        case 'crime':
        case 'theft':
        case 'robbery':
            iconColor = '#d32f2f'; // Red
            break;
        case 'harassment':
            iconColor = '#f57c00'; // Orange
            break;
        case 'accident':
            iconColor = '#fbc02d'; // Yellow
            break;
        case 'hazard':
            iconColor = '#ffeb3b'; // Yellow light
            break;
        case 'medical':
            iconColor = '#e91e63'; // Pink
            break;
        default:
            iconColor = '#9e9e9e'; // Gray
    }
    
    const marker = new google.maps.Marker({
        position: {
            lat: incident.latitude,
            lng: incident.longitude
        },
        map: map,
        icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: iconColor,
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2
        },
        title: incident.incident_type
    });
    
    // Format time
    const reportedTime = new Date(incident.created_at).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
    });
    
    // Add info window
    const infoWindow = new google.maps.InfoWindow({
        content: `
            <h4>${incident.incident_type}</h4>
            <p><strong>Severity:</strong> ${incident.severity}</p>
            <p>${incident.description}</p>
            <p><small>Reported at ${reportedTime} by ${incident.reported_by || 'Anonymous'}</small></p>
        `
    });
    
    marker.addListener('click', () => {
        infoWindow.open(map, marker);
    });
    
    // Store reference to marker
    alertMarkers.push({
        marker: marker,
        type: 'incident',
        incidentType: incident.incident_type
    });
}

function addIncidentToList(incident) {
    const alertList = document.getElementById('alertList');
    
    let iconClass;
    let icon;
    
    switch(incident.incident_type) {
        case 'crime':
            iconClass = 'crime';
            icon = 'fa-user-secret';
            break;
        case 'theft':
        case 'robbery':
            iconClass = 'crime';
            icon = 'fa-lock';
            break;
        case 'harassment':
            iconClass = 'crime';
            icon = 'fa-exclamation-triangle';
            break;
        case 'accident':
            iconClass = 'accident';
            icon = 'fa-car-crash';
            break;
        case 'hazard':
            iconClass = 'hazard';
            icon = 'fa-triangle-exclamation';
            break;
        case 'medical':
            iconClass = 'medical';
            icon = 'fa-briefcase-medical';
            break;
        default:
            iconClass = 'default';
            icon = 'fa-exclamation';
    }
    
    // Format distance
    const distance = incident.distance < 1000 ? 
        `${Math.round(incident.distance)}m away` : 
        `${(incident.distance / 1000).toFixed(1)}km away`;
    
    // Format time
    const reportedTime = new Date(incident.created_at).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
    });
    
    const alertItem = document.createElement('div');
    alertItem.className = 'alert-item';
    alertItem.dataset.type = incident.incident_type;
    alertItem.innerHTML = `
        <div class="alert-icon ${iconClass}">
            <i class="fas ${icon}"></i>
        </div>
        <div class="alert-details">
            <h4>${incident.incident_type}</h4>
            <p>${distance} - ${reportedTime}</p>
        </div>
    `;
    
    alertItem.addEventListener('click', function() {
        // Center map on this alert
        map.setCenter({ lat: incident.latitude, lng: incident.longitude });
        map.setZoom(17);
        
        // Find and open the marker's info window
        const markerObj = alertMarkers.find(m => 
            m.marker.getPosition().lat() === incident.latitude && 
            m.marker.getPosition().lng() === incident.longitude
        );
        
        if (markerObj) {
            google.maps.event.trigger(markerObj.marker, 'click');
        }
    });
    
    alertList.appendChild(alertItem);
}

function addContactToList(contact) {
    const contactList = document.getElementById('contactList');
    
    let icon;
    
    switch(contact.contact_type) {
        case 'police':
            icon = 'fa-shield-alt';
            break;
        case 'hospital':
            icon = 'fa-hospital';
            break;
        case 'fire':
            icon = 'fa-fire-extinguisher';
            break;
        default:
            icon = 'fa-phone-alt';
    }
    
    // Format distance
    const distance = contact.distance < 1000 ? 
        `${Math.round(contact.distance)}m away` : 
        `${(contact.distance / 1000).toFixed(1)}km away`;
    
    const contactItem = document.createElement('div');
    contactItem.className = 'contact-item';
    contactItem.innerHTML = `
        <div class="contact-icon">
            <i class="fas ${icon}"></i>
        </div>
        <div class="contact-details">
            <h4>${contact.name}</h4>
            <p>${distance}</p>
            <a href="tel:${contact.phone}" class="contact-btn">Call ${contact.phone}</a>
        </div>
    `;
    
    contactItem.addEventListener('click', function() {
        map.setCenter({ lat: contact.latitude, lng: contact.longitude });
        map.setZoom(15);
    });
    
    contactList.appendChild(contactItem);
}

function initEventListeners() {
    // Locate me button
    document.getElementById('locateMe').addEventListener('click', function() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                position => {
                    const userLocation = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    };
                    map.setCenter(userLocation);
                    addUserMarker(userLocation);
                    fetchAndDisplaySafetyData(userLocation);
                },
                error => {
                    console.error("Geolocation error:", error);
                    alert("Unable to determine your current location.");
                }
            );
        } else {
            alert("Geolocation is not supported by this browser.");
        }
    });
    
    // Alert filter
    document.getElementById('alertFilter').addEventListener('change', function(e) {
        filterAlerts(e.target.value);
    });
    
    // SOS Button - Triple Click
    const sosButton = document.getElementById('sosButton');
    let clickCount = 0;
    let clickTimer;
    
    sosButton.addEventListener('click', function() {
        clickCount++;
        
        if (clickCount === 1) {
            clickTimer = setTimeout(() => {
                clickCount = 0;
                resetSOSButton();
            }, 3000);
            
            sosButton.innerHTML = '<i class="fas fa-bell"></i> <span class="sos-text">SOS (1/3)</span>';
            sosButton.style.backgroundColor = '#f57c00';
        } 
        else if (clickCount === 2) {
            sosButton.innerHTML = '<i class="fas fa-bell"></i> <span class="sos-text">SOS (2/3)</span>';
            sosButton.style.backgroundColor = '#ef6c00';
        } 
        else if (clickCount >= 3) {
            clearTimeout(clickTimer);
            clickCount = 0;
            activateSOS();
        }
    });
    
    // Modal close button
    document.querySelector('.close-modal').addEventListener('click', function() {
        document.getElementById('sosModal').style.display = 'none';
    });
    
    // Cancel SOS button
    document.getElementById('cancelSOS').addEventListener('click', function() {
        document.getElementById('sosModal').style.display = 'none';
        sosActive = false;
        resetSOSButton();
    });
    
    // Call emergency button
    document.getElementById('callEmergency').addEventListener('click', function() {
        alert("Calling emergency services...");
        window.location.href = "tel:100";
    });
    
    // Route calculation
    document.getElementById('getRoute').addEventListener('click', function() {
        calculateRoute();
    });
}

function handleMobilePanel() {
    const toggleButton = document.getElementById('togglePanel');
    const panelContent = document.querySelector('.panel-content');
    
    if (toggleButton && panelContent) {
        toggleButton.addEventListener('click', function() {
            panelVisible = !panelVisible;
            
            if (panelVisible) {
                panelContent.classList.add('active');
                toggleButton.innerHTML = '<i class="fas fa-chevron-up"></i>';
            } else {
                panelContent.classList.remove('active');
                toggleButton.innerHTML = '<i class="fas fa-chevron-down"></i>';
            }
        });
    }
}

function filterAlerts(filterValue) {
    alertMarkers.forEach(markerObj => {
        if (filterValue === 'all' || markerObj.incidentType === filterValue) {
            markerObj.marker.setMap(map);
        } else {
            markerObj.marker.setMap(null);
        }
    });
    
    // Show/hide alerts in list
    const alertItems = document.querySelectorAll('.alert-item');
    alertItems.forEach(item => {
        const alertType = item.dataset.type;
        
        if (filterValue === 'all' || alertType === filterValue) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

function activateSOS() {
    sosActive = true;
    
    const sosButton = document.getElementById('sosButton');
    sosButton.innerHTML = '<i class="fas fa-bell"></i> <span class="sos-text">SOS ACTIVATED</span>';
    sosButton.style.backgroundColor = '#c62828';
    sosButton.style.animation = 'none';
    
    document.getElementById('sosModal').style.display = 'block';
    
    if (userMarker) {
        const userPosition = userMarker.getPosition();
        console.log("SOS activated at:", userPosition.lat(), userPosition.lng());
        
        // In a real app, send this to your backend
        const sosData = {
            latitude: userPosition.lat(),
            longitude: userPosition.lng(),
            timestamp: new Date().toISOString()
        };
        console.log("Sending SOS data:", sosData);
    }
}

function resetSOSButton() {
    const sosButton = document.getElementById('sosButton');
    sosButton.innerHTML = '<i class="fas fa-bell"></i> <span class="sos-text">SOS Emergency</span>';
    sosButton.style.backgroundColor = '';
    sosButton.style.animation = 'pulse 2s infinite';
}

function calculateRoute() {
    const destination = document.getElementById('destinationSelect').value;
    
    if (!destination) {
        alert("Please select a destination");
        return;
    }
    
    if (routePolyline) {
        routePolyline.setMap(null);
    }
    
    if (!userMarker) {
        alert("Cannot calculate route - user location not available");
        return;
    }
    
    const userPosition = userMarker.getPosition();
    
    // Sample route (in real app, use Directions API)
    const routeCoordinates = [
        { lat: userPosition.lat(), lng: userPosition.lng() },
        { lat: 19.0760, lng: 72.8777 }, // Marine Drive
    ];
    
    routePolyline = new google.maps.Polyline({
        path: routeCoordinates,
        geodesic: true,
        strokeColor: '#1a73e8',
        strokeOpacity: 0.7,
        strokeWeight: 5,
        map: map
    });
    
    const bounds = new google.maps.LatLngBounds();
    routeCoordinates.forEach(coord => {
        bounds.extend(coord);
    });
    map.fitBounds(bounds);
    
    const routeDetails = document.getElementById('routeDetails');
    routeDetails.innerHTML = `
        <p><strong>Destination:</strong> ${destination.charAt(0).toUpperCase() + destination.slice(1)}</p>
        <p><strong>Distance:</strong> 1.8 km</p>
        <p><strong>Estimated Time:</strong> 25 minutes (walking)</p>
        <p><strong>Safety Rating:</strong> <span style="color: var(--safe)">High</span></p>
        <div class="route-stats">
            <div class="route-stat">
                <i class="fas fa-lightbulb" style="color: #43a047;"></i>
                <span>Well-lit path</span>
            </div>
            <div class="route-stat">
                <i class="fas fa-users" style="color: #43a047;"></i>
                <span>High foot traffic</span>
            </div>
        </div>
    `;
}