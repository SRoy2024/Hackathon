
class LanguageToggle extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
        .language-toggle {
          position: relative;
          display: inline-block;
        }
        
        .language-dropdown-btn {
          background: none;
          border: none;
          color: var(--dark);
          font-weight: 600;
          cursor: pointer;
          padding: 0.5rem 1rem;
          border-radius: var(--radius);
          display: flex;
          align-items: center;
          gap: 0.5rem;
          transition: all 0.2s ease;
        }
        
        .language-dropdown-btn:hover {
          background: rgba(58, 134, 255, 0.1);
        }
        
        .language-dropdown-btn.active {
          background: var(--primary);
          color: white;
        }
        
        .language-dropdown-content {
          display: none;
          position: absolute;
          right: 0;
          background-color: white;
          min-width: 120px;
          box-shadow: 0 8px 16px rgba(0,0,0,0.1);
          border-radius: var(--radius);
          z-index: 1;
          overflow: hidden;
        }
        
        .language-toggle:hover .language-dropdown-content {
          display: block;
        }
        
        .language-option {
          color: var(--dark);
          padding: 0.8rem 1rem;
          text-decoration: none;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          transition: all 0.2s ease;
        }
        
        .language-option:hover {
          background: rgba(58, 134, 255, 0.1);
          color: var(--primary);
        }
        
        .current-lang {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
      </style>
      
      <div class="language-toggle">
        <button class="language-dropdown-btn">
          <span class="current-lang">
            <span class="flag-icon">${this.getFlagIcon('en')}</span>
            <span>EN</span>
            <i class="fas fa-chevron-down"></i>
          </span>
        </button>
        <div class="language-dropdown-content">
          <a href="#" class="language-option" data-lang="en">
            <span class="flag-icon">${this.getFlagIcon('en')}</span>
            <span>English</span>
          </a>
          <a href="#" class="language-option" data-lang="hi">
            <span class="flag-icon">${this.getFlagIcon('hi')}</span>
            <span>हिंदी</span>
          </a>
          <a href="#" class="language-option" data-lang="bn">
            <span class="flag-icon">${this.getFlagIcon('bn')}</span>
            <span>বাংলা</span>
          </a>
        </div>
      </div>
    `;

    this.shadowRoot.querySelectorAll('.language-option').forEach(option => {
      option.addEventListener('click', (e) => {
        e.preventDefault();
        const lang = option.dataset.lang;
        this.updateCurrentLanguage(lang);
        this.dispatchEvent(new CustomEvent('language-change', { 
          detail: { lang },
          bubbles: true,
          composed: true 
        }));
      });
    });
  }

  getFlagIcon(lang) {
    const flags = {
      en: '🇬🇧',
      hi: '🇮🇳',
      bn: '🇧🇩'
    };
    return flags[lang] || '🌐';
  }

  updateCurrentLanguage(lang) {
    const currentLang = this.shadowRoot.querySelector('.current-lang');
    currentLang.innerHTML = `
      <span class="flag-icon">${this.getFlagIcon(lang)}</span>
      <span>${lang.toUpperCase()}</span>
      <i class="fas fa-chevron-down"></i>
    `;
  }
}
customElements.define('language-toggle', LanguageToggle);