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
          background: #fff;
          color: #0d6efd;
          border: 2px solid #0d6efd;
          border-radius: 12px;
          height: 40px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 0 10px;
          cursor: pointer;
          transition: all 0.25s ease;
          margin-right: 0.5rem;
          font-weight: 600;
        }

        .location-btn i { font-size: 1rem; }
        .loc-text { font-size: 0.85rem; display: none; }

        @media (min-width: 992px) {
          .loc-text { display: inline; }
        }

        .location-btn:hover {
          background: #0d6efd;
          color: #fff;
          transform: translateY(-1px);
        }

        .location-btn.disabled {
          background: #f1f3f5;
          color: #94a3b8;
          border-color: #e9ecef;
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
            <a href="/future-vision.html" class="nav-link" data-i18n="Future Vision">Future Vision</a>
            <a href="/about.html" class="nav-link" data-i18n="About">About</a>
            <button class="cta-button" id="loginBtn" data-i18n="Login">Login</button>
            <button class="location-btn" id="locationBtn" title="Enable Location" aria-label="Enable Location">
              <i class="fas fa-location-dot"></i>
              <span class="loc-text">Location</span>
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

    // Setup login button
    const loginBtn = this.shadowRoot.getElementById('loginBtn');
    loginBtn.addEventListener('click', () => {
      this.handleLoginClick();
    });

    // Listen for authentication events
    document.addEventListener('userSignedIn', (e) => {
      this.updateLoginButton(e.detail.user);
    });

    document.addEventListener('userSignedOut', () => {
      this.updateLoginButton(null);
    });
  }

  updateLocationButton() {
    const locationBtn = this.shadowRoot.getElementById('locationBtn');
    const locationAllowed = localStorage.getItem('healiaLocationAllowed') === 'true';
    
    if (locationAllowed) {
      locationBtn.classList.add('disabled');
      locationBtn.title = 'Location enabled - Click to reset';
      locationBtn.innerHTML = '<i class="fas fa-location-arrow"></i><span class="loc-text">Enabled</span>';
    } else {
      locationBtn.classList.remove('disabled');
      locationBtn.title = 'Enable Location Services';
      locationBtn.innerHTML = '<i class="fas fa-location-dot"></i><span class="loc-text">Location</span>';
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

  handleLoginClick() {
    // Dispatch event to show auth modal
    document.dispatchEvent(new CustomEvent('loginRequested'));
  }

  updateLoginButton(user) {
    const loginBtn = this.shadowRoot.getElementById('loginBtn');
    
    if (user) {
      loginBtn.innerHTML = `
        <i class="fas fa-user-circle"></i>
        <span>${user.name}</span>
      `;
      loginBtn.title = `Signed in as ${user.name}`;
      loginBtn.style.background = '#4CAF50';
    } else {
      loginBtn.innerHTML = `
        <i class="fas fa-sign-in-alt"></i>
        <span data-i18n="Login">Login</span>
      `;
      loginBtn.title = 'Sign in to Healia';
      loginBtn.style.background = '';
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
