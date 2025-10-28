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
                    background: var(--primary);
                    color: white;
                    border: none;
                    border-radius: 6px;
                    padding: 0.4rem 0.8rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }

                .language-select:hover {
                    background: var(--primary-dark);
                }

                .language-container {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    margin-left: 1.5rem;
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
                        <a href="/" class="nav-link" data-i18n="home">Home</a>
                        <a href="/symptom-checker.html" class="nav-link" data-i18n="symptom_checker">Symptom Checker</a>
                        <a href="/prescription.html" class="nav-link" data-i18n="prescription">Prescription</a>
                        <a href="/health-records.html" class="nav-link" data-i18n="health_records">Health Records</a>
                        <a href="/about" class="nav-link" data-i18n="about">About</a>
                        <a href="/login" class="cta-button" data-i18n="login">Login</a>

                        <div class="language-container">
                            <i class="fas fa-globe"></i>
                            <select class="language-select" id="languageSelect">
                                <option value="en">English</option>
                                <option value="hi">Hindi</option>
                                <option value="bn">Bengali</option>
                                <option value="ta">Tamil</option>
                                <option value="te">Telugu</option>
                                <option value="mr">Marathi</option>
                            </select>
                        </div>
                    </div>
                    <button class="mobile-menu-button">
                        <i class="fas fa-bars"></i>
                    </button>
                </div>
            </nav>
        `;

        // Handle language change
        this.shadowRoot.querySelector("#languageSelect").addEventListener("change", (e) => {
            const lang = e.target.value;
            localStorage.setItem("preferredLanguage", lang);
            window.dispatchEvent(new CustomEvent("languageChange", { detail: lang }));
        });
    }
}

customElements.define("custom-navbar", CustomNavbar);
