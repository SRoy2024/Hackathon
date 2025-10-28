class SpeakButton extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
        .speak-btn {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: var(--primary);
          color: white;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
          margin-left: 0.5rem;
        }
        
        .speak-btn:hover {
          background: var(--primary-dark);
          transform: scale(1.1);
        }
        
        .speak-btn.listening {
          background: #ff3b30;
          animation: pulse 1.5s infinite;
        }
        
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
      </style>
      
      <button class="speak-btn" title="Speak">
        <i class="fas fa-volume-up"></i>
      </button>
    `;
    
    this.button = this.shadowRoot.querySelector('.speak-btn');
    this.button.addEventListener('click', () => this.speakText());
  }

  speakText() {
    const text = this.getAttribute('text') || '';
    if (!text) return;
    
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      const lang = document.documentElement.lang || 'en';
      utterance.lang = lang === 'en' ? 'en-IN' : 
                      lang === 'hi' ? 'hi-IN' : 'bn-IN';
      speechSynthesis.speak(utterance);
    }
  }
}

customElements.define('speak-button', SpeakButton);