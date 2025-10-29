class AuthManager extends HTMLElement {
  constructor() {
    super();
    this.user = null;
    this.isGoogleLoaded = false;
  }

  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
    this.setupEventListeners();
    this.loadGoogleAuth();
    this.checkAuthStatus();
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        .auth-container {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10000;
          opacity: 0;
          visibility: hidden;
          transition: all 0.3s ease;
        }

        .auth-container.show {
          opacity: 1;
          visibility: visible;
        }

        .auth-modal {
          background: white;
          border-radius: 15px;
          padding: 2rem;
          max-width: 400px;
          width: 90%;
          text-align: center;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
          transform: scale(0.9);
          transition: transform 0.3s ease;
        }

        .auth-container.show .auth-modal {
          transform: scale(1);
        }

        .auth-header {
          margin-bottom: 2rem;
        }

        .auth-header h2 {
          color: #333;
          margin: 0 0 0.5rem 0;
          font-size: 1.8rem;
        }

        .auth-header p {
          color: #666;
          margin: 0;
          font-size: 1rem;
        }

        .auth-buttons {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .auth-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem 1.5rem;
          border: none;
          border-radius: 10px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          text-decoration: none;
          gap: 0.8rem;
        }

        .google-btn {
          background: #4285f4;
          color: white;
          border: 2px solid #4285f4;
        }

        .google-btn:hover {
          background: #3367d6;
          border-color: #3367d6;
          transform: translateY(-2px);
        }

        .google-btn:disabled {
          background: #ccc;
          border-color: #ccc;
          cursor: not-allowed;
          transform: none;
        }

        .guest-btn {
          background: #f8f9fa;
          color: #333;
          border: 2px solid #e9ecef;
        }

        .guest-btn:hover {
          background: #e9ecef;
          border-color: #dee2e6;
          transform: translateY(-2px);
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
          padding: 0.5rem;
          border-radius: 50%;
          transition: all 0.3s ease;
        }

        .close-btn:hover {
          background: #f8f9fa;
          color: #333;
        }

        .user-profile {
          display: none;
          align-items: center;
          gap: 1rem;
          padding: 0.5rem 1rem;
          background: #f8f9fa;
          border-radius: 25px;
          border: 1px solid #e9ecef;
        }

        .user-profile.show {
          display: flex;
        }

        .user-avatar {
          width: 35px;
          height: 35px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid #4CAF50;
        }

        .user-info {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }

        .user-name {
          font-weight: 600;
          color: #333;
          font-size: 0.9rem;
          margin: 0;
        }

        .user-email {
          color: #666;
          font-size: 0.8rem;
          margin: 0;
        }

        .logout-btn {
          background: #ff4444;
          color: white;
          border: none;
          border-radius: 15px;
          padding: 0.3rem 0.8rem;
          font-size: 0.8rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .logout-btn:hover {
          background: #cc0000;
          transform: scale(1.05);
        }

        .loading-spinner {
          display: inline-block;
          width: 20px;
          height: 20px;
          border: 2px solid #ffffff;
          border-radius: 50%;
          border-top-color: transparent;
          animation: spin 1s ease-in-out infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .auth-error {
          background: #ffebee;
          color: #c62828;
          padding: 1rem;
          border-radius: 8px;
          margin: 1rem 0;
          border: 1px solid #ffcdd2;
        }

        .auth-success {
          background: #e8f5e8;
          color: #2e7d32;
          padding: 1rem;
          border-radius: 8px;
          margin: 1rem 0;
          border: 1px solid #c8e6c9;
        }
      </style>

      <div class="auth-container" id="authModal">
        <div class="auth-modal">
          <button class="close-btn" id="closeAuth">&times;</button>
          <div class="auth-header">
            <h2>Welcome to Healia</h2>
            <p>Sign in to access personalized health features</p>
          </div>
          <div class="auth-buttons">
            <button class="auth-btn google-btn" id="googleSignIn" disabled>
              <i class="fab fa-google"></i>
              <span>Continue with Google</span>
              <div class="loading-spinner" id="googleLoading"></div>
            </button>
            <button class="auth-btn guest-btn" id="guestSignIn">
              <i class="fas fa-user"></i>
              <span>Continue as Guest</span>
            </button>
          </div>
          <div id="authMessage"></div>
        </div>
      </div>

      <div class="user-profile" id="userProfile">
        <img class="user-avatar" id="userAvatar" src="" alt="User Avatar">
        <div class="user-info">
          <p class="user-name" id="userName"></p>
          <p class="user-email" id="userEmail"></p>
        </div>
        <button class="logout-btn" id="logoutBtn">Logout</button>
      </div>
    `;
  }

  setupEventListeners() {
    const authModal = this.shadowRoot.getElementById('authModal');
    const closeBtn = this.shadowRoot.getElementById('closeAuth');
    const googleSignIn = this.shadowRoot.getElementById('googleSignIn');
    const guestSignIn = this.shadowRoot.getElementById('guestSignIn');
    const logoutBtn = this.shadowRoot.getElementById('logoutBtn');

    // Close modal
    closeBtn.addEventListener('click', () => this.hideAuthModal());
    
    // Close on backdrop click
    authModal.addEventListener('click', (e) => {
      if (e.target === authModal) {
        this.hideAuthModal();
      }
    });

    // Google Sign In
    googleSignIn.addEventListener('click', () => this.signInWithGoogle());

    // Guest Sign In
    guestSignIn.addEventListener('click', () => this.signInAsGuest());

    // Logout
    logoutBtn.addEventListener('click', () => this.signOut());

    // Listen for login button clicks from navbar
    document.addEventListener('loginRequested', () => {
      this.showAuthModal();
    });
  }

  loadGoogleAuth() {
    // Load Google Identity Services
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      this.initializeGoogleAuth();
    };
    document.head.appendChild(script);
  }

  initializeGoogleAuth() {
    try {
      google.accounts.id.initialize({
        client_id: 'YOUR_GOOGLE_CLIENT_ID', // Replace with your actual client ID
        callback: this.handleGoogleResponse.bind(this),
        auto_select: false,
        cancel_on_tap_outside: false
      });

      this.isGoogleLoaded = true;
      const googleBtn = this.shadowRoot.getElementById('googleSignIn');
      const loadingSpinner = this.shadowRoot.getElementById('googleLoading');
      
      googleBtn.disabled = false;
      loadingSpinner.style.display = 'none';
      
      console.log('Google Auth initialized successfully');
    } catch (error) {
      console.error('Error initializing Google Auth:', error);
      this.showAuthMessage('Failed to load Google authentication. Please try again.', 'error');
    }
  }

  handleGoogleResponse(response) {
    try {
      const payload = this.parseJwt(response.credential);
      console.log('Google Auth response:', payload);
      
      this.user = {
        id: payload.sub,
        name: payload.name,
        email: payload.email,
        picture: payload.picture,
        provider: 'google'
      };

      this.saveUserData();
      this.updateUI();
      this.hideAuthModal();
      this.showAuthMessage('Successfully signed in with Google!', 'success');
      
      // Dispatch custom event
      this.dispatchEvent(new CustomEvent('userSignedIn', { 
        detail: { user: this.user } 
      }));
      
    } catch (error) {
      console.error('Error handling Google response:', error);
      this.showAuthMessage('Authentication failed. Please try again.', 'error');
    }
  }

  parseJwt(token) {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  }

  signInWithGoogle() {
    if (!this.isGoogleLoaded) {
      this.showAuthMessage('Google authentication is still loading. Please wait.', 'error');
      return;
    }

    try {
      google.accounts.id.prompt();
    } catch (error) {
      console.error('Error with Google Sign In:', error);
      this.showAuthMessage('Failed to start Google authentication.', 'error');
    }
  }

  signInAsGuest() {
    this.user = {
      id: 'guest_' + Date.now(),
      name: 'Guest User',
      email: 'guest@healia.com',
      picture: 'https://via.placeholder.com/150/4CAF50/FFFFFF?text=G',
      provider: 'guest'
    };

    this.saveUserData();
    this.updateUI();
    this.hideAuthModal();
    this.showAuthMessage('Signed in as guest!', 'success');
    
    // Dispatch custom event
    this.dispatchEvent(new CustomEvent('userSignedIn', { 
      detail: { user: this.user } 
    }));
  }

  signOut() {
    this.user = null;
    localStorage.removeItem('healiaUser');
    this.updateUI();
    this.showAuthMessage('Successfully signed out!', 'success');
    
    // Dispatch custom event
    this.dispatchEvent(new CustomEvent('userSignedOut'));
  }

  checkAuthStatus() {
    const savedUser = localStorage.getItem('healiaUser');
    if (savedUser) {
      try {
        this.user = JSON.parse(savedUser);
        this.updateUI();
      } catch (error) {
        console.error('Error parsing saved user data:', error);
        localStorage.removeItem('healiaUser');
      }
    }
  }

  saveUserData() {
    if (this.user) {
      localStorage.setItem('healiaUser', JSON.stringify(this.user));
    }
  }

  updateUI() {
    const userProfile = this.shadowRoot.getElementById('userProfile');
    const userName = this.shadowRoot.getElementById('userName');
    const userEmail = this.shadowRoot.getElementById('userEmail');
    const userAvatar = this.shadowRoot.getElementById('userAvatar');

    if (this.user) {
      userProfile.classList.add('show');
      userName.textContent = this.user.name;
      userEmail.textContent = this.user.email;
      userAvatar.src = this.user.picture;
    } else {
      userProfile.classList.remove('show');
    }
  }

  showAuthModal() {
    const authModal = this.shadowRoot.getElementById('authModal');
    authModal.classList.add('show');
    document.body.style.overflow = 'hidden';
  }

  hideAuthModal() {
    const authModal = this.shadowRoot.getElementById('authModal');
    authModal.classList.remove('show');
    document.body.style.overflow = '';
  }

  showAuthMessage(message, type) {
    const messageDiv = this.shadowRoot.getElementById('authMessage');
    messageDiv.innerHTML = `<div class="auth-${type}">${message}</div>`;
    
    setTimeout(() => {
      messageDiv.innerHTML = '';
    }, 3000);
  }

  // Public methods
  getCurrentUser() {
    return this.user;
  }

  isAuthenticated() {
    return this.user !== null;
  }
}

customElements.define('auth-manager', AuthManager);
