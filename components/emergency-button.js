class EmergencyButton extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
        .emergency-container {
          position: fixed;
          bottom: 30px;
          right: 30px;
          z-index: 999;
        }
        
        .main-button {
          width: 70px;
          height: 70px;
          border-radius: 50%;
          background: linear-gradient(135deg, #ff3b30, #d70015);
          color: white;
          border: 4px solid white;
          box-shadow: 0 8px 25px rgba(255, 59, 48, 0.5), 0 0 0 6px rgba(255, 59, 48, 0.2);
          font-size: 1.5rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
          animation: emergencyPulse 1.5s infinite;
          position: relative;
        }
        
        .main-button:hover {
          transform: scale(1.15);
          box-shadow: 0 10px 30px rgba(255, 59, 48, 0.6), 0 0 0 8px rgba(255, 59, 48, 0.25);
        }
        
        .main-button::before {
          content: '';
          position: absolute;
          top: -8px;
          left: -8px;
          right: -8px;
          bottom: -8px;
          border-radius: 50%;
          background: linear-gradient(45deg, #ff3b30, #d70015);
          z-index: -1;
          opacity: 0.4;
          animation: emergencyRotate 2s linear infinite;
        }
        
        .main-button::after {
          content: 'Emergency';
          position: absolute;
          bottom: -28px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 0.7rem;
          font-weight: bold;
          color: #ff3b30;
          background: white;
          padding: 2px 8px;
          border-radius: 10px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        }
        
        @keyframes emergencyPulse {
          0%, 100% { 
            transform: scale(1);
            box-shadow: 0 8px 25px rgba(255, 59, 48, 0.5), 0 0 0 6px rgba(255, 59, 48, 0.2);
          }
          50% { 
            transform: scale(1.1);
            box-shadow: 0 12px 35px rgba(255, 59, 48, 0.7), 0 0 0 10px rgba(255, 59, 48, 0.3);
          }
        }
        
        @keyframes emergencyRotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        .menu {
          position: absolute;
          bottom: 70px;
          right: 0;
          width: 200px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          padding: 1rem;
          display: none;
          flex-direction: column;
          gap: 0.5rem;
        }
        
        .menu.show {
          display: flex;
          animation: fadeIn 0.2s ease;
        }
        
        .menu-item {
          display: flex;
          align-items: center;
          padding: 0.8rem;
          border-radius: 8px;
          cursor: pointer;
          transition: background 0.2s ease;
        }
        
        .menu-item:hover {
          background: #f5f5f5;
        }
        
        .menu-item i {
          margin-right: 0.8rem;
          font-size: 1.2rem;
        }
        
        .sos-button {
          background: #ff3b30;
          color: white;
          margin-top: 0.5rem;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      </style>
      
      <div class="emergency-container">
        <div class="menu" id="emergencyMenu">
          <div class="menu-item" id="callAmbulance">
            <i class="fas fa-ambulance"></i>
            <span>Call Ambulance (108)</span>
          </div>
          <div class="menu-item" id="callPolice">
            <i class="fas fa-shield-alt"></i>
            <span>Call Police (100)</span>
          </div>
          <div class="menu-item" id="nearbyHospitals">
            <i class="fas fa-hospital"></i>
            <span>Nearby Hospitals</span>
          </div>
          <div class="menu-item sos-button" id="sosButton">
            <i class="fas fa-bell"></i>
            <span>SOS Alert</span>
          </div>
        </div>
        <button class="main-button" id="emergencyButton" aria-label="Emergency actions" title="Emergency actions">
          <i class="fas fa-life-ring"></i>
        </button>
      </div>
    `;

    this.setupEventListeners();
  }

  setupEventListeners() {
    const emergencyButton = this.shadowRoot.getElementById('emergencyButton');
    const emergencyMenu = this.shadowRoot.getElementById('emergencyMenu');
    const callAmbulance = this.shadowRoot.getElementById('callAmbulance');
    const callPolice = this.shadowRoot.getElementById('callPolice');
    const nearbyHospitals = this.shadowRoot.getElementById('nearbyHospitals');
    const sosButton = this.shadowRoot.getElementById('sosButton');

    emergencyButton.addEventListener('click', () => {
      emergencyMenu.classList.toggle('show');
      emergencyButton.querySelector('i').classList.toggle('fa-plus');
      emergencyButton.querySelector('i').classList.toggle('fa-times');
    });

    callAmbulance.addEventListener('click', () => {
      window.location.href = 'tel:108';
    });

    callPolice.addEventListener('click', () => {
      window.location.href = 'tel:100';
    });

    nearbyHospitals.addEventListener('click', () => {
      window.open('https://www.google.com/maps/search/hospitals+near+me', '_blank');
    });

    sosButton.addEventListener('click', () => {
      this.sendSOSAlert();
    });
  }

  async sendSOSAlert() {
    try {
      // Get current location
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject);
      });
      
      const { latitude, longitude } = position.coords;
      const locationUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;
      
      // In a real app, this would send to your backend which would notify emergency contacts
      // For demo, we'll just show an alert with the location
      alert(`SOS ALERT!\n\nMy current location: ${locationUrl}\n\nThis would be sent to your emergency contacts.`);
      
      // You could also use the Web Share API if available
      if (navigator.share) {
        await navigator.share({
          title: 'SOS Alert',
          text: `I need help! My location: ${locationUrl}`,
          url: locationUrl
        });
      }
    } catch (error) {
      console.error('Error sending SOS:', error);
      alert('Could not get your location. Please try again or call emergency services directly.');
    }
  }
}

customElements.define('emergency-button', EmergencyButton);