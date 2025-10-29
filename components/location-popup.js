class LocationPopup extends HTMLElement {
  constructor() {
    super();
    this.userLocation = null;
    this.isLocationEnabled = false;
  }

  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
    this.setupEventListeners();
    this.checkLocationPermission();
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        .location-popup {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10000;
          opacity: 0;
          visibility: hidden;
          transition: all 0.3s ease;
        }

        .location-popup.show {
          opacity: 1;
          visibility: visible;
        }

        .popup-content {
          background: white;
          border-radius: 20px;
          padding: 2rem;
          max-width: 400px;
          width: 90%;
          text-align: center;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
          transform: scale(0.8);
          transition: transform 0.3s ease;
        }

        .location-popup.show .popup-content {
          transform: scale(1);
        }

        .location-icon {
          font-size: 3rem;
          color: #4CAF50;
          margin-bottom: 1rem;
          animation: bounce 2s infinite;
        }

        .popup-title {
          font-size: 1.5rem;
          font-weight: 600;
          color: #333;
          margin-bottom: 1rem;
        }

        .popup-description {
          color: #666;
          margin-bottom: 2rem;
          line-height: 1.5;
        }

        .popup-buttons {
          display: flex;
          gap: 1rem;
          justify-content: center;
        }

        .btn {
          padding: 0.8rem 1.5rem;
          border: none;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          font-size: 1rem;
        }

        .btn-primary {
          background: linear-gradient(135deg, #4CAF50, #45a049);
          color: white;
          box-shadow: 0 4px 15px rgba(76, 175, 80, 0.3);
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(76, 175, 80, 0.4);
        }

        .btn-secondary {
          background: #f5f5f5;
          color: #666;
          border: 2px solid #ddd;
        }

        .btn-secondary:hover {
          background: #e9e9e9;
          transform: translateY(-2px);
        }

        .location-status {
          margin-top: 1rem;
          padding: 1rem;
          border-radius: 10px;
          font-size: 0.9rem;
        }

        .location-success {
          background: #e8f5e8;
          color: #2e7d32;
          border: 1px solid #4CAF50;
        }

        .location-error {
          background: #ffebee;
          color: #c62828;
          border: 1px solid #f44336;
        }

        .location-loading {
          background: #e3f2fd;
          color: #1976d2;
          border: 1px solid #2196f3;
        }

        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% {
            transform: translateY(0);
          }
          40% {
            transform: translateY(-10px);
          }
          60% {
            transform: translateY(-5px);
          }
        }

        .close-btn {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: none;
          border: none;
          font-size: 1.5rem;
          color: #999;
          cursor: pointer;
          transition: color 0.3s ease;
        }

        .close-btn:hover {
          color: #333;
        }
      </style>

      <div class="location-popup" id="locationPopup">
        <div class="popup-content">
          <button class="close-btn" id="closePopup">&times;</button>
          <div class="location-icon">
            <i class="fas fa-map-marker-alt"></i>
          </div>
          <h2 class="popup-title">Enable Location Services</h2>
          <p class="popup-description">
            Allow Healia to access your location to find nearby doctors and specialists for better health recommendations.
          </p>
          <div class="popup-buttons">
            <button class="btn btn-primary" id="allowLocation">
              <i class="fas fa-check"></i> Allow Location
            </button>
            <button class="btn btn-secondary" id="skipLocation">
              <i class="fas fa-times"></i> Skip for Now
            </button>
          </div>
          <div class="location-status hidden" id="locationStatus"></div>
        </div>
      </div>
    `;
  }

  setupEventListeners() {
    const popup = this.shadowRoot.getElementById('locationPopup');
    const allowBtn = this.shadowRoot.getElementById('allowLocation');
    const skipBtn = this.shadowRoot.getElementById('skipLocation');
    const closeBtn = this.shadowRoot.getElementById('closePopup');
    const statusDiv = this.shadowRoot.getElementById('locationStatus');

    allowBtn.addEventListener('click', () => {
      this.requestLocationPermission();
    });

    skipBtn.addEventListener('click', () => {
      this.hidePopup();
    });

    closeBtn.addEventListener('click', () => {
      this.hidePopup();
    });

    // Close on background click
    popup.addEventListener('click', (e) => {
      if (e.target === popup) {
        this.hidePopup();
      }
    });
  }

  checkLocationPermission() {
    // Check if location was previously allowed
    const locationAllowed = localStorage.getItem('healiaLocationAllowed');
    if (locationAllowed === 'true') {
      this.isLocationEnabled = true;
      return;
    }

    // Show popup after a short delay
    setTimeout(() => {
      this.showPopup();
    }, 2000);
  }

  showPopup() {
    const popup = this.shadowRoot.getElementById('locationPopup');
    popup.classList.add('show');
  }

  hidePopup() {
    const popup = this.shadowRoot.getElementById('locationPopup');
    popup.classList.remove('show');
  }

  async requestLocationPermission() {
    const statusDiv = this.shadowRoot.getElementById('locationStatus');
    const allowBtn = this.shadowRoot.getElementById('allowLocation');
    
    // Show loading state
    statusDiv.className = 'location-status location-loading';
    statusDiv.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Getting your location...';
    statusDiv.classList.remove('hidden');
    allowBtn.disabled = true;

    try {
      const position = await this.getCurrentPosition();
      this.userLocation = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude
      };

      // Store location permission
      localStorage.setItem('healiaLocationAllowed', 'true');
      localStorage.setItem('healiaUserLocation', JSON.stringify(this.userLocation));

      // Show success
      statusDiv.className = 'location-status location-success';
      statusDiv.innerHTML = '<i class="fas fa-check-circle"></i> Location enabled! Finding nearby doctors...';
      
      this.isLocationEnabled = true;
      
      // Dispatch event for other components
      this.dispatchEvent(new CustomEvent('locationEnabled', {
        detail: { location: this.userLocation }
      }));

      // Hide popup after success
      setTimeout(() => {
        this.hidePopup();
      }, 2000);

    } catch (error) {
      console.error('Location error:', error);
      
      statusDiv.className = 'location-status location-error';
      statusDiv.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Could not get location. You can still use the app without location services.';
      
      allowBtn.disabled = false;
    }
  }

  getCurrentPosition() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        resolve,
        reject,
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      );
    });
  }

  // Method to get current location (for other components)
  getLocation() {
    return this.userLocation;
  }

  // Method to check if location is enabled
  isLocationAvailable() {
    return this.isLocationEnabled && this.userLocation !== null;
  }
}

customElements.define('location-popup', LocationPopup);
