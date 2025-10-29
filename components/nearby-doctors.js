class NearbyDoctors extends HTMLElement {
  constructor() {
    super();
    this.userLocation = null;
    this.doctors = [];
  }

  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
    this.setupEventListeners();
    this.loadMockDoctorData();
    this.checkForLocation();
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

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      </style>

      <div class="nearby-doctors">
        <div class="doctors-header">
          <i class="fas fa-user-md doctors-icon"></i>
          <div>
            <div class="doctors-title">Nearby Doctors</div>
            <div class="doctors-subtitle" id="locationInfo">Finding doctors near you...</div>
          </div>
        </div>
        <div id="doctorsList">
          <div class="loading">
            <i class="fas fa-spinner"></i>
            <p>Loading nearby doctors...</p>
          </div>
        </div>
      </div>
    `;
  }

  setupEventListeners() {
    // Listen for location enabled event
    document.addEventListener('locationEnabled', (e) => {
      this.userLocation = e.detail.location;
      this.findNearbyDoctors();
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
