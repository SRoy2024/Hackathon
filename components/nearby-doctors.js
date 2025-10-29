class NearbyDoctors extends HTMLElement {
  constructor() {
    super();
    this.userLocation = null;
    this.doctors = [];
    this.map = null;
    this.mapMarkers = [];
  }

  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
    this.setupEventListeners();
    this.loadMockDoctorData();
    this.checkForLocation();
    this.loadLeafletCSS();
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        .nearby-doctors {
          background: white;
          border-radius: 15px;
          padding: 1.5rem;
          margin: 1rem 0;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
          border-left: 4px solid #4CAF50;
        }

        .doctors-header {
          display: flex;
          align-items: center;
          margin-bottom: 1rem;
        }

        .doctors-icon {
          font-size: 1.5rem;
          color: #4CAF50;
          margin-right: 0.5rem;
        }

        .doctors-title {
          font-size: 1.2rem;
          font-weight: 600;
          color: #333;
        }

        .doctors-subtitle {
          font-size: 0.9rem;
          color: #666;
          margin-left: 2rem;
        }

        .view-toggle {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .toggle-btn {
          padding: 0.5rem 1rem;
          border: 2px solid #4CAF50;
          background: white;
          color: #4CAF50;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
          font-weight: 600;
        }

        .toggle-btn.active {
          background: #4CAF50;
          color: white;
        }

        .toggle-btn:hover {
          transform: translateY(-2px);
        }

        .map-container {
          height: 500px;
          width: 100%;
          border-radius: 10px;
          overflow: hidden;
          margin-bottom: 1rem;
          border: 2px solid #e9ecef;
          position: relative;
          background: #f8f9fa;
        }

        .map-container .leaflet-container {
          height: 100% !important;
          width: 100% !important;
          border-radius: 10px;
          z-index: 1;
        }

        .map-container .leaflet-control-container {
          z-index: 2;
        }

        .map-container .leaflet-popup-pane {
          z-index: 3;
        }

        /* Ensure map tiles load properly */
        .map-container .leaflet-tile {
          opacity: 1;
        }

        .doctor-card {
          background: #f8f9fa;
          border-radius: 10px;
          padding: 1rem;
          margin: 0.5rem 0;
          border: 1px solid #e9ecef;
          transition: all 0.3s ease;
        }

        .doctor-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
          border-color: #4CAF50;
        }

        .doctor-info {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }

        .doctor-details h4 {
          margin: 0 0 0.5rem 0;
          color: #333;
          font-size: 1.1rem;
        }

        .doctor-specialty {
          color: #4CAF50;
          font-weight: 600;
          font-size: 0.9rem;
          margin-bottom: 0.3rem;
        }

        .doctor-distance {
          color: #666;
          font-size: 0.8rem;
          margin-bottom: 0.5rem;
        }

        .doctor-rating {
          display: flex;
          align-items: center;
          margin-bottom: 0.5rem;
        }

        .stars {
          color: #ffc107;
          margin-right: 0.5rem;
        }

        .rating-text {
          color: #666;
          font-size: 0.9rem;
        }

        .doctor-actions {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .action-btn {
          padding: 0.5rem 1rem;
          border: none;
          border-radius: 6px;
          font-size: 0.8rem;
          cursor: pointer;
          transition: all 0.3s ease;
          text-decoration: none;
          text-align: center;
        }

        .btn-call {
          background: #4CAF50;
          color: white;
        }

        .btn-call:hover {
          background: #45a049;
          transform: scale(1.05);
        }

        .btn-directions {
          background: #2196f3;
          color: white;
        }

        .btn-directions:hover {
          background: #1976d2;
          transform: scale(1.05);
        }

        .no-doctors {
          text-align: center;
          color: #666;
          padding: 2rem;
          font-style: italic;
        }

        .location-prompt {
          background: #e3f2fd;
          border: 1px solid #2196f3;
          border-radius: 10px;
          padding: 1rem;
          text-align: center;
          margin: 1rem 0;
        }

        .location-prompt i {
          color: #2196f3;
          font-size: 1.5rem;
          margin-bottom: 0.5rem;
        }

        .location-prompt p {
          margin: 0.5rem 0;
          color: #1976d2;
        }

        .enable-location-btn {
          background: #2196f3;
          color: white;
          border: none;
          padding: 0.8rem 1.5rem;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
        }

        .enable-location-btn:hover {
          background: #1976d2;
          transform: translateY(-2px);
        }

        .loading {
          text-align: center;
          padding: 2rem;
          color: #666;
        }

        .loading i {
          animation: spin 1s linear infinite;
        }

        .data-source {
          font-size: 0.8rem;
          color: #999;
          text-align: center;
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid #eee;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .hidden {
          display: none;
        }
      </style>

      <div class="nearby-doctors">
        <div class="doctors-header">
          <i class="fas fa-user-md doctors-icon"></i>
          <div>
            <div class="doctors-title">Nearby Doctors & Hospitals</div>
            <div class="doctors-subtitle" id="locationInfo">Finding medical facilities near you...</div>
          </div>
        </div>
        
        <div class="view-toggle">
          <button class="toggle-btn active" id="listView">
            <i class="fas fa-list"></i> List View
          </button>
          <button class="toggle-btn" id="mapView">
            <i class="fas fa-map"></i> Map View
          </button>
        </div>

        <div id="mapContainer" class="map-container hidden"></div>
        
        <div id="doctorsList">
          <div class="loading">
            <i class="fas fa-spinner"></i>
            <p>Loading nearby medical facilities...</p>
          </div>
        </div>

        <div class="data-source">
          <i class="fas fa-map-marked-alt"></i> Data provided by OpenStreetMap
        </div>
      </div>
    `;
  }

  loadLeafletCSS() {
    // Load Leaflet CSS
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);

    // Load Leaflet JS
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => {
      console.log('Leaflet loaded successfully');
    };
    document.head.appendChild(script);
  }

  setupEventListeners() {
    // Listen for location enabled event
    document.addEventListener('locationEnabled', (e) => {
      this.userLocation = e.detail.location;
      this.findNearbyDoctors();
    });

    // Setup view toggle buttons
    const listViewBtn = this.shadowRoot.getElementById('listView');
    const mapViewBtn = this.shadowRoot.getElementById('mapView');
    const mapContainer = this.shadowRoot.getElementById('mapContainer');
    const doctorsList = this.shadowRoot.getElementById('doctorsList');

    listViewBtn.addEventListener('click', () => {
      listViewBtn.classList.add('active');
      mapViewBtn.classList.remove('active');
      mapContainer.classList.add('hidden');
      doctorsList.classList.remove('hidden');
    });

    mapViewBtn.addEventListener('click', () => {
      mapViewBtn.classList.add('active');
      listViewBtn.classList.remove('active');
      mapContainer.classList.remove('hidden');
      doctorsList.classList.add('hidden');
      this.initializeMap();
      
      // Force map resize after view change
      setTimeout(() => {
        if (this.map) {
          this.map.invalidateSize();
        }
      }, 200);
    });
  }

  async findNearbyDoctors(specialty = null) {
    if (!this.userLocation) {
      this.showLocationPrompt();
      return;
    }

    const doctorsList = this.shadowRoot.getElementById('doctorsList');
    const locationInfo = this.shadowRoot.getElementById('locationInfo');
    
    // Show loading state
    doctorsList.innerHTML = `
      <div class="loading">
        <i class="fas fa-spinner"></i>
        <p>Searching for nearby medical facilities...</p>
      </div>
    `;
    
    try {
      // Try to get real data from OpenStreetMap first
      console.log('Attempting to fetch real data...');
      const realDoctors = await this.fetchRealDoctors(specialty);
      
      if (realDoctors && realDoctors.length > 0) {
        console.log('Found real doctors:', realDoctors.length);
        this.doctors = realDoctors;
        locationInfo.textContent = `Found ${realDoctors.length} medical facilities within 10km (Real Data)`;
        this.displayDoctors(realDoctors);
      } else {
        // Fallback to mock data
        console.log('No real data found, using mock data as fallback');
        this.useMockData(specialty);
      }
    } catch (error) {
      console.error('Error fetching real data:', error);
      // Fallback to mock data
      console.log('API error, using mock data as fallback');
      this.useMockData(specialty);
    }
  }

  async fetchRealDoctors(specialty = null) {
    const { latitude, longitude } = this.userLocation;
    const radius = 10000; // 10km in meters
    
    console.log('Fetching real doctors for location:', { latitude, longitude, specialty });
    
    // Simplified Overpass API query - more reliable
    const overpassQuery = `
      [out:json][timeout:25];
      (
        node["amenity"~"^(hospital|clinic|doctors)$"](around:${radius},${latitude},${longitude});
        way["amenity"~"^(hospital|clinic|doctors)$"](around:${radius},${latitude},${longitude});
      );
      out center meta;
    `;

    try {
      console.log('Sending Overpass query:', overpassQuery);
      
      const response = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `data=${encodeURIComponent(overpassQuery)}`
      });

      console.log('Overpass API response status:', response.status);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Overpass API response data:', data);
      
      const processedData = this.processOSMData(data.elements);
      console.log('Processed OSM data:', processedData);
      
      return processedData;
    } catch (error) {
      console.error('Overpass API error:', error);
      throw error;
    }
  }

  processOSMData(elements) {
    console.log('Processing OSM elements:', elements);
    
    if (!elements || elements.length === 0) {
      console.log('No OSM elements found');
      return [];
    }

    return elements.map((element, index) => {
      const lat = element.lat || element.center?.lat;
      const lon = element.lon || element.center?.lon;
      
      if (!lat || !lon) {
        console.log('Skipping element without coordinates:', element);
        return null;
      }

      const tags = element.tags || {};
      const name = tags.name || tags['name:en'] || `Medical Facility ${index + 1}`;
      const amenity = tags.amenity || 'medical_facility';
      
      // Determine specialty based on tags
      let specialty = 'General Medical Facility';
      if (tags['healthcare:speciality']) {
        specialty = tags['healthcare:speciality'];
      } else if (amenity === 'hospital') {
        specialty = 'Hospital';
      } else if (amenity === 'clinic') {
        specialty = 'Clinic';
      } else if (amenity === 'doctors') {
        specialty = 'General Physician';
      }

      const doctor = {
        id: element.id,
        name: name,
        specialty: specialty,
        rating: 4.0 + Math.random() * 1.0, // Mock rating
        reviews: Math.floor(Math.random() * 200) + 10, // Mock reviews
        phone: tags.phone || tags['contact:phone'] || '+91-XXXX-XXXXXX',
        address: tags['addr:full'] || tags['addr:street'] || 'Address not available',
        latitude: lat,
        longitude: lon,
        experience: `${Math.floor(Math.random() * 20) + 5} years`,
        languages: ['Hindi', 'English'],
        opening_hours: tags.opening_hours || 'Hours not specified',
        website: tags.website || tags['contact:website'] || null,
        amenity: amenity,
        distance: this.calculateDistance(
          this.userLocation.latitude,
          this.userLocation.longitude,
          lat,
          lon
        )
      };
      
      console.log('Processed doctor:', doctor);
      return doctor;
    }).filter(doctor => doctor !== null)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 10); // Limit to top 10
  }

  useMockData(specialty) {
    const doctorsList = this.shadowRoot.getElementById('doctorsList');
    const locationInfo = this.shadowRoot.getElementById('locationInfo');
    
    console.log('Using mock data, user location:', this.userLocation);
    console.log('Mock doctors available:', this.doctors.length);
    
    // Calculate distances and filter doctors
    const nearbyDoctors = this.doctors
      .map(doctor => ({
        ...doctor,
        distance: this.calculateDistance(
          this.userLocation.latitude,
          this.userLocation.longitude,
          doctor.latitude,
          doctor.longitude
        )
      }))
      .filter(doctor => doctor.distance <= 50) // Increased radius to 50km for testing
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 8); // Show more doctors

    console.log('Nearby doctors after filtering:', nearbyDoctors.length);

    // Filter by specialty if provided
    const filteredDoctors = specialty 
      ? nearbyDoctors.filter(doctor => 
          doctor.specialty.toLowerCase().includes(specialty.toLowerCase())
        )
      : nearbyDoctors;

    console.log('Filtered doctors by specialty:', filteredDoctors.length);

    locationInfo.textContent = `Found ${filteredDoctors.length} medical facilities within 50km (Sample Data)`;
    this.displayDoctors(filteredDoctors);
  }

  displayDoctors(doctors) {
    const doctorsList = this.shadowRoot.getElementById('doctorsList');

    if (doctors.length === 0) {
      doctorsList.innerHTML = `
        <div class="no-doctors">
          <i class="fas fa-search"></i>
          <p>No medical facilities found nearby for this specialty.</p>
          <p>Try searching for a different specialty or check back later.</p>
        </div>
      `;
      return;
    }

    doctorsList.innerHTML = doctors.map(doctor => `
      <div class="doctor-card">
        <div class="doctor-info">
          <div class="doctor-details">
            <h4>${doctor.name}</h4>
            <div class="doctor-specialty">${doctor.specialty}</div>
            <div class="doctor-distance">
              <i class="fas fa-map-marker-alt"></i> ${doctor.distance.toFixed(1)} km away
            </div>
            <div class="doctor-rating">
              <div class="stars">${'★'.repeat(Math.floor(doctor.rating))}${'☆'.repeat(5 - Math.floor(doctor.rating))}</div>
              <span class="rating-text">${doctor.rating.toFixed(1)} (${doctor.reviews} reviews)</span>
            </div>
            <div style="font-size: 0.8rem; color: #666; margin-top: 0.5rem;">
              <i class="fas fa-clock"></i> ${doctor.experience} experience
            </div>
            ${doctor.opening_hours ? `<div style="font-size: 0.8rem; color: #666; margin-top: 0.3rem;">
              <i class="fas fa-clock"></i> ${doctor.opening_hours}
            </div>` : ''}
          </div>
          <div class="doctor-actions">
            ${doctor.phone ? `<a href="tel:${doctor.phone}" class="action-btn btn-call">
              <i class="fas fa-phone"></i> Call
            </a>` : ''}
            <button class="action-btn btn-directions" onclick="this.getDirections(${doctor.latitude}, ${doctor.longitude})">
              <i class="fas fa-directions"></i> Directions
            </button>
            ${doctor.website ? `<a href="${doctor.website}" target="_blank" class="action-btn" style="background: #ff9800; color: white;">
              <i class="fas fa-globe"></i> Website
            </a>` : ''}
          </div>
        </div>
      </div>
    `).join('');

    // Add event listeners for direction buttons
    this.shadowRoot.querySelectorAll('.btn-directions').forEach((btn, index) => {
      btn.addEventListener('click', () => {
        const doctor = doctors[index];
        this.getDirections(doctor.latitude, doctor.longitude);
      });
    });

    // Update map if it exists
    if (this.map) {
      this.updateMapMarkers(doctors);
    }
  }

  initializeMap() {
    if (!this.map && window.L && this.userLocation) {
      const mapContainer = this.shadowRoot.getElementById('mapContainer');
      
      // Wait a bit for the container to be visible
      setTimeout(() => {
        try {
          // Create map
          this.map = L.map(mapContainer, {
            zoomControl: true,
            scrollWheelZoom: true,
            doubleClickZoom: true,
            boxZoom: true,
            keyboard: true,
            dragging: true,
            attributionControl: true
          }).setView([this.userLocation.latitude, this.userLocation.longitude], 13);
          
          // Add OpenStreetMap tiles
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
          }).addTo(this.map);
          
          // Add user location marker
          const userIcon = L.divIcon({
            className: 'user-location-marker',
            html: '<div style="background: #4CAF50; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 10px rgba(0,0,0,0.3);"></div>',
            iconSize: [20, 20],
            iconAnchor: [10, 10]
          });
          
          L.marker([this.userLocation.latitude, this.userLocation.longitude], { icon: userIcon })
            .addTo(this.map)
            .bindPopup('Your Location')
            .openPopup();
          
          // Add doctor markers if we have data
          if (this.doctors && this.doctors.length > 0) {
            this.updateMapMarkers(this.doctors);
          }
          
          // Force map to resize
          setTimeout(() => {
            if (this.map) {
              this.map.invalidateSize();
            }
          }, 100);
          
          console.log('Map initialized successfully');
        } catch (error) {
          console.error('Error initializing map:', error);
        }
      }, 100);
    }
  }

  updateMapMarkers(doctors) {
    if (!this.map) return;
    
    // Clear existing markers
    this.mapMarkers.forEach(marker => this.map.removeLayer(marker));
    this.mapMarkers = [];
    
    // Add doctor markers
    doctors.forEach(doctor => {
      const doctorIcon = L.divIcon({
        className: 'doctor-marker',
        html: `<div style="background: #2196f3; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      });
      
      const marker = L.marker([doctor.latitude, doctor.longitude], { icon: doctorIcon })
        .addTo(this.map)
        .bindPopup(`
          <div style="min-width: 200px;">
            <h4 style="margin: 0 0 0.5rem 0; color: #333;">${doctor.name}</h4>
            <p style="margin: 0 0 0.3rem 0; color: #4CAF50; font-weight: 600;">${doctor.specialty}</p>
            <p style="margin: 0 0 0.3rem 0; color: #666; font-size: 0.9rem;">${doctor.distance.toFixed(1)} km away</p>
            <p style="margin: 0 0 0.3rem 0; color: #666; font-size: 0.9rem;">⭐ ${doctor.rating.toFixed(1)} (${doctor.reviews} reviews)</p>
            ${doctor.phone ? `<p style="margin: 0 0 0.3rem 0; color: #666; font-size: 0.9rem;">📞 ${doctor.phone}</p>` : ''}
            <div style="margin-top: 0.5rem;">
              <a href="tel:${doctor.phone}" style="background: #4CAF50; color: white; padding: 0.3rem 0.8rem; border-radius: 4px; text-decoration: none; font-size: 0.8rem; margin-right: 0.5rem;">Call</a>
              <button onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${doctor.latitude},${doctor.longitude}', '_blank')" style="background: #2196f3; color: white; padding: 0.3rem 0.8rem; border-radius: 4px; border: none; font-size: 0.8rem; cursor: pointer;">Directions</button>
            </div>
          </div>
        `);
      
      this.mapMarkers.push(marker);
    });
  }

  checkForLocation() {
    const savedLocation = localStorage.getItem('healiaUserLocation');
    if (savedLocation) {
      this.userLocation = JSON.parse(savedLocation);
      this.findNearbyDoctors();
    } else {
      this.showLocationPrompt();
    }
  }

  showLocationPrompt() {
    const doctorsList = this.shadowRoot.getElementById('doctorsList');
    const locationInfo = this.shadowRoot.getElementById('locationInfo');
    
    locationInfo.textContent = 'Location not enabled';
    
    doctorsList.innerHTML = `
      <div class="location-prompt">
        <i class="fas fa-map-marker-alt"></i>
        <h4>Enable Location to Find Nearby Doctors</h4>
        <p>Allow location access to get personalized doctor recommendations based on your area.</p>
        <button class="enable-location-btn" id="enableLocation">
          <i class="fas fa-location-arrow"></i> Enable Location
        </button>
      </div>
    `;

    const enableBtn = this.shadowRoot.getElementById('enableLocation');
    enableBtn.addEventListener('click', () => {
      // Trigger location popup
      const locationPopup = document.querySelector('location-popup');
      if (locationPopup) {
        locationPopup.showPopup();
      }
    });
  }

  loadMockDoctorData() {
    // Mock doctor database with various specialties
    this.doctors = [
      {
        id: 1,
        name: "Dr. Priya Sharma",
        specialty: "General Physician",
        rating: 4.8,
        reviews: 156,
        phone: "+91-9876543210",
        address: "123 Medical Center, Sector 15",
        latitude: 28.6139 + (Math.random() - 0.5) * 0.01,
        longitude: 77.2090 + (Math.random() - 0.5) * 0.01,
        experience: "12 years",
        languages: ["Hindi", "English"]
      },
      {
        id: 2,
        name: "Dr. Rajesh Kumar",
        specialty: "Cardiologist",
        rating: 4.9,
        reviews: 203,
        phone: "+91-9876543211",
        address: "456 Heart Care Clinic, Sector 22",
        latitude: 28.6139 + (Math.random() - 0.5) * 0.01,
        longitude: 77.2090 + (Math.random() - 0.5) * 0.01,
        experience: "15 years",
        languages: ["Hindi", "English"]
      },
      {
        id: 3,
        name: "Dr. Anjali Singh",
        specialty: "Neurologist",
        rating: 4.7,
        reviews: 98,
        phone: "+91-9876543212",
        address: "789 Brain Health Center, Sector 8",
        latitude: 28.6139 + (Math.random() - 0.5) * 0.01,
        longitude: 77.2090 + (Math.random() - 0.5) * 0.01,
        experience: "10 years",
        languages: ["Hindi", "English"]
      },
      {
        id: 4,
        name: "Dr. Vikram Mehta",
        specialty: "Psychiatrist",
        rating: 4.6,
        reviews: 87,
        phone: "+91-9876543213",
        address: "321 Mental Wellness Clinic, Sector 12",
        latitude: 28.6139 + (Math.random() - 0.5) * 0.01,
        longitude: 77.2090 + (Math.random() - 0.5) * 0.01,
        experience: "8 years",
        languages: ["Hindi", "English"]
      },
      {
        id: 5,
        name: "Dr. Sunita Gupta",
        specialty: "Gastroenterologist",
        rating: 4.8,
        reviews: 134,
        phone: "+91-9876543214",
        address: "654 Digestive Health Center, Sector 18",
        latitude: 28.6139 + (Math.random() - 0.5) * 0.01,
        longitude: 77.2090 + (Math.random() - 0.5) * 0.01,
        experience: "11 years",
        languages: ["Hindi", "English"]
      },
      {
        id: 6,
        name: "Dr. Amit Patel",
        specialty: "Pulmonologist",
        rating: 4.7,
        reviews: 112,
        phone: "+91-9876543215",
        address: "987 Lung Care Center, Sector 25",
        latitude: 28.6139 + (Math.random() - 0.5) * 0.01,
        longitude: 77.2090 + (Math.random() - 0.5) * 0.01,
        experience: "9 years",
        languages: ["Hindi", "English"]
      }
    ];
  }

  findNearbyDoctors(specialty = null) {
    if (!this.userLocation) {
      this.showLocationPrompt();
      return;
    }

    const doctorsList = this.shadowRoot.getElementById('doctorsList');
    const locationInfo = this.shadowRoot.getElementById('locationInfo');
    
    // Calculate distances and filter doctors
    const nearbyDoctors = this.doctors
      .map(doctor => ({
        ...doctor,
        distance: this.calculateDistance(
          this.userLocation.latitude,
          this.userLocation.longitude,
          doctor.latitude,
          doctor.longitude
        )
      }))
      .filter(doctor => doctor.distance <= 10) // Within 10km
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 5); // Top 5 nearest

    // Filter by specialty if provided
    const filteredDoctors = specialty 
      ? nearbyDoctors.filter(doctor => 
          doctor.specialty.toLowerCase().includes(specialty.toLowerCase())
        )
      : nearbyDoctors;

    locationInfo.textContent = `Found ${filteredDoctors.length} doctors within 10km`;

    if (filteredDoctors.length === 0) {
      doctorsList.innerHTML = `
        <div class="no-doctors">
          <i class="fas fa-search"></i>
          <p>No doctors found nearby for this specialty.</p>
          <p>Try searching for a different specialty or check back later.</p>
        </div>
      `;
      return;
    }

    doctorsList.innerHTML = filteredDoctors.map(doctor => `
      <div class="doctor-card">
        <div class="doctor-info">
          <div class="doctor-details">
            <h4>${doctor.name}</h4>
            <div class="doctor-specialty">${doctor.specialty}</div>
            <div class="doctor-distance">
              <i class="fas fa-map-marker-alt"></i> ${doctor.distance.toFixed(1)} km away
            </div>
            <div class="doctor-rating">
              <div class="stars">${'★'.repeat(Math.floor(doctor.rating))}${'☆'.repeat(5 - Math.floor(doctor.rating))}</div>
              <span class="rating-text">${doctor.rating} (${doctor.reviews} reviews)</span>
            </div>
            <div style="font-size: 0.8rem; color: #666; margin-top: 0.5rem;">
              <i class="fas fa-clock"></i> ${doctor.experience} experience
            </div>
          </div>
          <div class="doctor-actions">
            <a href="tel:${doctor.phone}" class="action-btn btn-call">
              <i class="fas fa-phone"></i> Call
            </a>
            <button class="action-btn btn-directions" onclick="this.getDirections(${doctor.latitude}, ${doctor.longitude})">
              <i class="fas fa-directions"></i> Directions
            </button>
          </div>
        </div>
      </div>
    `).join('');

    // Add event listeners for direction buttons
    this.shadowRoot.querySelectorAll('.btn-directions').forEach((btn, index) => {
      btn.addEventListener('click', () => {
        const doctor = filteredDoctors[index];
        this.getDirections(doctor.latitude, doctor.longitude);
      });
    });
  }

  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  deg2rad(deg) {
    return deg * (Math.PI/180);
  }

  getDirections(latitude, longitude) {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
    window.open(url, '_blank');
  }

  // Method to filter doctors by specialty
  filterBySpecialty(specialty) {
    this.findNearbyDoctors(specialty);
  }

  
}

customElements.define('nearby-doctors', NearbyDoctors);

