class CustomNavbar extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
        nav {
          background: white;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          position: sticky;
          top: 0;
          z-index: 100;
          padding: 1rem 8%;
        }

        .navbar-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          max-width: 1400px;
          margin: 0 auto;
        }

        .logo {
          display: flex;
          align-items: center;
          text-decoration: none;
        }

        .logo-icon {
          width: 40px;
          height: 40px;
          background: var(--primary);
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 0.8rem;
        }

        .logo-text {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--dark);
        }

        .nav-links {
          display: flex;
          align-items: center;
          gap: 2rem;
        }

        .nav-link {
          color: var(--dark);
          text-decoration: none;
          font-weight: 500;
          transition: color 0.3s ease;
          position: relative;
        }

        .nav-link:hover {
          color: var(--primary);
        }

        .nav-link.active::after {
          content: '';
          position: absolute;
          bottom: -5px;
          left: 0;
          width: 100%;
          height: 2px;
          background: var(--primary);
        }

        .cta-button {
          background: var(--primary);
          color: white;
          padding: 0.6rem 1.5rem;
          border-radius: var(--radius);
          font-weight: 600;
          transition: all 0.3s ease;
        }

        .cta-button:hover {
          background: var(--primary-dark);
          transform: translateY(-2px);
        }

        .language-select {
          padding: 0.4rem 0.8rem;
          border: 1px solid #ddd;
          border-radius: var(--radius);
          font-weight: 500;
          background: white;
          cursor: pointer;
        }

        .location-btn {
          background: #4CAF50;
          color: white;
          border: none;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s ease;
          margin-right: 0.5rem;
        }

        .location-btn:hover {
          background: #45a049;
          transform: scale(1.1);
        }

        .location-btn.disabled {
          background: #ccc;
          cursor: not-allowed;
        }

        .mobile-menu-button {
          display: none;
          background: none;
          border: none;
          font-size: 1.5rem;
          color: var(--dark);
          cursor: pointer;
        }

        @media (max-width: 992px) {
          .nav-links {
            display: none;
          }

          .mobile-menu-button {
            display: block;
          }
        }
      </style>

      <nav>
        <div class="navbar-container">
          <a href="/" class="logo">
            <div class="logo-icon">
              <i class="fas fa-heartbeat"></i>
            </div>
            <span class="logo-text">Healia</span>
          </a>
          <div class="nav-links">
            <a href="/" class="nav-link" data-i18n="Home">Home</a>
            <a href="/symptom-checker.html" class="nav-link" data-i18n="Symptom Checker">Symptom Checker</a>
            <a href="/prescription.html" class="nav-link" data-i18n="Prescription">Prescription</a>
            <a href="/health-records.html" class="nav-link" data-i18n="Health Records">Health Records</a>
            <a href="/about" class="nav-link" data-i18n="About">About</a>
            <a href="/login" class="cta-button" data-i18n="Login">Login</a>
            <button class="location-btn" id="locationBtn" title="Enable Location">
              <i class="fas fa-map-marker-alt"></i>
            </button>
            <select class="language-select" id="languageSelect">
              <option value="en">🌐 English</option>
              <option value="hi">🇮🇳 Hindi</option>
              <option value="bn">🇧🇩 Bengali</option>
            </select>
          </div>
          <button class="mobile-menu-button">
            <i class="fas fa-bars"></i>
          </button>
        </div>
      </nav>
    `;

    // Setup translation
    const languageSelect = this.shadowRoot.getElementById('languageSelect');
    const savedLang = localStorage.getItem('healiaLang') || 'en';
    languageSelect.value = savedLang;

    languageSelect.addEventListener('change', async (e) => {
      const selectedLang = e.target.value;
      localStorage.setItem('healiaLang', selectedLang);
      await this.translatePage(selectedLang);
    });

    // Setup location button
    const locationBtn = this.shadowRoot.getElementById('locationBtn');
    this.updateLocationButton();

    locationBtn.addEventListener('click', () => {
      this.triggerLocationPopup();
    });
  }

  updateLocationButton() {
    const locationBtn = this.shadowRoot.getElementById('locationBtn');
    const locationAllowed = localStorage.getItem('healiaLocationAllowed') === 'true';
    
    if (locationAllowed) {
      locationBtn.classList.add('disabled');
      locationBtn.title = 'Location enabled - Click to reset';
      locationBtn.innerHTML = '<i class="fas fa-check"></i>';
    } else {
      locationBtn.classList.remove('disabled');
      locationBtn.title = 'Enable Location Services';
      locationBtn.innerHTML = '<i class="fas fa-map-marker-alt"></i>';
    }
  }

  triggerLocationPopup() {
    const locationAllowed = localStorage.getItem('healiaLocationAllowed') === 'true';
    
    if (locationAllowed) {
      // Reset location permission
      localStorage.removeItem('healiaLocationAllowed');
      localStorage.removeItem('healiaUserLocation');
      this.updateLocationButton();
      
      // Trigger location popup
      const locationPopup = document.querySelector('location-popup');
      if (locationPopup) {
        locationPopup.showPopup();
      }
    } else {
      // Show location popup
      const locationPopup = document.querySelector('location-popup');
      if (locationPopup) {
        locationPopup.showPopup();
      }
    }
  }

  async translatePage(lang) {
    // Skip translation if English
    if (lang === 'en') {
      location.reload();
      return;
    }

    const allElements = document.querySelectorAll('[data-i18n]');
    for (const el of allElements) {
      const originalText = el.getAttribute('data-i18n');
      try {
        const translated = await this.fetchTranslation(originalText, lang);
        el.textContent = translated;
      } catch (err) {
        console.error('Translation failed for', originalText, err);
      }
    }
  }

  async fetchTranslation(text, lang) {
    const encodedText = encodeURIComponent(text);
    const url = `https://api.mymemory.translated.net/get?q=${encodedText}&langpair=en|${lang}`;
    const res = await fetch(url);
    const data = await res.json();
    return data.responseData.translatedText || text;
  }
}

customElements.define('custom-navbar', CustomNavbar);
