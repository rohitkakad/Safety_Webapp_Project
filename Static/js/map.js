document.addEventListener('DOMContentLoaded', function() {
    // Initialize the map
    const map = L.map('safetyMap').setView([19.0760, 72.8777], 13); // Default to Mumbai
    
    // Add base tile layer (OpenStreetMap)
    const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    
    // Add satellite layer
    const satelliteLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
    });

    // Layer groups
    const safeLayer = L.layerGroup();
    const riskyLayer = L.layerGroup();
    const alertsLayer = L.layerGroup();

    // Function to calculate distance between two points (Haversine formula)
    function calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371e3; // Earth radius in meters
        const φ1 = lat1 * Math.PI/180;
        const φ2 = lat2 * Math.PI/180;
        const Δφ = (lat2-lat1) * Math.PI/180;
        const Δλ = (lon2-lon1) * Math.PI/180;

        const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
                  Math.cos(φ1) * Math.cos(φ2) *
                  Math.sin(Δλ/2) * Math.sin(Δλ/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

        return R * c; // Distance in meters
    }

    // Fetch safety zones from backend
    async function fetchSafetyZones(lat, lng) {
        try {
            const response = await fetch(`/api/safety-zones/?lat=${lat}&lng=${lng}&radius=5000`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching safety zones:', error);
            return { zones: [] };
        }
    }

    // Fetch incidents from backend
    async function fetchIncidents(lat, lng) {
        try {
            const response = await fetch(`/api/incidents/?lat=${lat}&lng=${lng}&radius=5000`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching incidents:', error);
            return { incidents: [] };
        }
    }

    // Add safety zones to map
    async function addSafetyZones(lat, lng) {
        const { zones } = await fetchSafetyZones(lat, lng);
        
        safeLayer.clearLayers();
        riskyLayer.clearLayers();
        
        zones.forEach(zone => {
            const circle = L.circle([zone.latitude, zone.longitude], {
                radius: zone.radius,
                color: zone.zone_type === 'safe' ? '#43a047' : '#e53935',
                fillColor: zone.zone_type === 'safe' ? '#43a047' : '#e53935',
                fillOpacity: 0.2
            }).bindPopup(`
                <b>${zone.name}</b><br>
                Type: ${zone.zone_type}<br>
                Radius: ${zone.radius}m
            `);
            
            if (zone.zone_type === 'safe') {
                circle.addTo(safeLayer);
            } else {
                circle.addTo(riskyLayer);
            }
        });
    }

    // Add incidents to map
    async function addIncidents(lat, lng) {
        const { incidents } = await fetchIncidents(lat, lng);
        
        alertsLayer.clearLayers();
        document.getElementById('alertList').innerHTML = '';
        
        incidents.forEach(incident => {
            const marker = L.circleMarker([incident.latitude, incident.longitude], {
                radius: 8,
                color: '#fb8c00',
                fillColor: '#fb8c00',
                fillOpacity: 0.7
            }).bindPopup(`
                <b>${incident.incident_type}</b><br>
                Reported: ${new Date(incident.created_at).toLocaleString()}
            `);
            
            marker.addTo(alertsLayer);
            
            // Add to alert list
            const alertItem = document.createElement('div');
            alertItem.className = 'alert-item';
            alertItem.innerHTML = `
                <div class="alert-icon">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
                <div class="alert-details">
                    <h4>${incident.incident_type}</h4>
                    <p>${Math.round(incident.distance)}m away</p>
                </div>
            `;
            
            alertItem.addEventListener('click', () => {
                map.setView([incident.latitude, incident.longitude], 15);
                marker.openPopup();
            });
            
            document.getElementById('alertList').appendChild(alertItem);
        });
    }

    // Initial data load
    addSafetyZones(19.0760, 72.8777);
    addIncidents(19.0760, 72.8777);

    // Add layers to map
    safeLayer.addTo(map);
    riskyLayer.addTo(map);
    alertsLayer.addTo(map);
    
    // Map controls
    document.getElementById('zoomIn').addEventListener('click', () => {
        map.zoomIn();
    });
    
    document.getElementById('zoomOut').addEventListener('click', () => {
        map.zoomOut();
    });
    
    document.getElementById('locateMe').addEventListener('click', () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(position => {
                const { latitude, longitude } = position.coords;
                map.flyTo([latitude, longitude], 15);
                
                // Add user location marker
                L.circleMarker([latitude, longitude], {
                    color: '#1a73e8',
                    fillColor: '#1a73e8',
                    fillOpacity: 1,
                    radius: 8
                }).bindPopup("<b>Your Location</b>").addTo(map);
                
                // Refresh data for new location
                addSafetyZones(latitude, longitude);
                addIncidents(latitude, longitude);
            }, error => {
                alert("Unable to get your location: " + error.message);
            });
        } else {
            alert("Geolocation is not supported by your browser");
        }
    });
    
    document.getElementById('mapStyle').addEventListener('click', () => {
        if (map.hasLayer(osmLayer)) {
            map.removeLayer(osmLayer);
            satelliteLayer.addTo(map);
        } else {
            map.removeLayer(satelliteLayer);
            osmLayer.addTo(map);
        }
    });
    
    // Filter controls
    document.querySelectorAll('.filter-checkbox input').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const filter = this.dataset.filter;
            
            switch(filter) {
                case 'safe':
                    if (this.checked) {
                        safeLayer.addTo(map);
                    } else {
                        map.removeLayer(safeLayer);
                    }
                    break;
                case 'risky':
                    if (this.checked) {
                        riskyLayer.addTo(map);
                    } else {
                        map.removeLayer(riskyLayer);
                    }
                    break;
                case 'alerts':
                    if (this.checked) {
                        alertsLayer.addTo(map);
                    } else {
                        map.removeLayer(alertsLayer);
                    }
                    break;
            }
        });
    });
    
    // SOS Button
    document.getElementById('sosBtn').addEventListener('click', function() {
        if (confirm("Are you in an emergency situation? This will alert authorities and nearby users.")) {
            alert("Emergency alert sent! Help is on the way.");
            // In a real app, this would trigger your emergency protocol
        }
    });
    
    // Mobile sidebar toggle
    if (window.innerWidth < 768) {
        const sidebar = document.querySelector('.map-sidebar');
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'sidebar-toggle';
        toggleBtn.innerHTML = '<i class="fas fa-bars"></i>';
        document.querySelector('.map-container').appendChild(toggleBtn);
        
        toggleBtn.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
    }
});