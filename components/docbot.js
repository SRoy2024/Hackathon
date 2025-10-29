class DocBot extends HTMLElement {
  constructor() {
    super();
    this.messages = [];
    this.userId = null; // Would be set from auth in real app
    this.isListening = false;
    this.recognition = null;
  }

  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
    this.setupEventListeners();
    this.loadChatHistory();
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        .chatbot-container {
          position: fixed;
          bottom: 100px;
          right: 30px;
          width: 350px;
          background: white;
          border-radius: 15px;
          box-shadow: 0 5px 25px rgba(0,0,0,0.2);
          z-index: 1000;
          font-family: 'Segoe UI', sans-serif;
          overflow: hidden;
          display: none;
        }

        .chatbot-container.open {
          display: block;
          animation: slideUp 0.3s ease;
        }

        .chatbot-header {
          background: var(--primary);
          color: white;
          padding: 15px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .chatbot-title {
          font-weight: 600;
          font-size: 1.1rem;
        }

        .chatbot-close {
          background: none;
          border: none;
          color: white;
          font-size: 1.2rem;
          cursor: pointer;
        }

        .chatbot-messages {
          height: 400px;
          overflow-y: auto;
          padding: 15px;
          background: #f9f9f9;
        }

        .message {
          margin-bottom: 15px;
          max-width: 80%;
          padding: 10px 15px;
          border-radius: 18px;
          line-height: 1.4;
          font-size: 0.95rem;
        }

        .user-message {
          background: var(--primary);
          color: white;
          margin-left: auto;
          border-bottom-right-radius: 5px;
        }

        .bot-message {
          background: white;
          color: var(--dark);
          margin-right: auto;
          border-bottom-left-radius: 5px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }

        .chatbot-input {
          display: flex;
          padding: 10px;
          border-top: 1px solid #eee;
          background: white;
        }

        .chatbot-input textarea {
          flex: 1;
          border: 1px solid #ddd;
          border-radius: 20px;
          padding: 10px 15px;
          resize: none;
          font-family: inherit;
          font-size: 0.95rem;
          outline: none;
          height: 40px;
          max-height: 120px;
        }

        .chatbot-input button {
          background: none;
          border: none;
          color: var(--primary);
          font-size: 1.2rem;
          margin-left: 10px;
          cursor: pointer;
        }

        .voice-btn.listening {
          color: #ff3b30;
          animation: pulse 1.5s infinite;
        }

        .toggle-btn {
          position: fixed;
          bottom: 170px;
          right: 30px;
          width: 65px;
          height: 65px;
          border-radius: 50%;
          background: linear-gradient(135deg, #4CAF50, #45a049);
          color: white;
          border: 3px solid white;
          box-shadow: 0 6px 20px rgba(76, 175, 80, 0.4), 0 0 0 4px rgba(76, 175, 80, 0.1);
          font-size: 1.4rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 999;
          transition: all 0.3s ease;
          animation: gentlePulse 2s infinite;
        }
        
        .toggle-btn:hover {
          transform: scale(1.1);
          box-shadow: 0 8px 25px rgba(76, 175, 80, 0.5), 0 0 0 6px rgba(76, 175, 80, 0.15);
        }
        
        .toggle-btn::before {
          content: '';
          position: absolute;
          top: -5px;
          left: -5px;
          right: -5px;
          bottom: -5px;
          border-radius: 50%;
          background: linear-gradient(45deg, #4CAF50, #45a049);
          z-index: -1;
          opacity: 0.3;
          animation: rotate 3s linear infinite;
        }
        
        @keyframes gentlePulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        
        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }

        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
      </style>

      <button class="toggle-btn" id="toggleChatbot">
        <i class="fas fa-comment-medical"></i>
      </button>

      <div class="chatbot-container" id="chatbotContainer">
        <div class="chatbot-header">
          <span class="chatbot-title">DocBot - Your AI Doctor</span>
          <button class="chatbot-close" id="closeChatbot">&times;</button>
        </div>
        <div class="chatbot-messages" id="chatMessages"></div>
        <div class="chatbot-input">
          <textarea id="userInput" placeholder="Ask a health question..."></textarea>
          <button class="voice-btn" id="voiceBtn">
            <i class="fas fa-microphone"></i>
          </button>
          <button id="sendBtn">
            <i class="fas fa-paper-plane"></i>
          </button>
        </div>
      </div>
    `;
  }

  setupEventListeners() {
    const toggleBtn = this.shadowRoot.getElementById('toggleChatbot');
    const closeBtn = this.shadowRoot.getElementById('closeChatbot');
    const sendBtn = this.shadowRoot.getElementById('sendBtn');
    const voiceBtn = this.shadowRoot.getElementById('voiceBtn');
    const userInput = this.shadowRoot.getElementById('userInput');
    const chatContainer = this.shadowRoot.getElementById('chatbotContainer');

    toggleBtn.addEventListener('click', () => {
      chatContainer.classList.toggle('open');
    });

    closeBtn.addEventListener('click', () => {
      chatContainer.classList.remove('open');
    });

    sendBtn.addEventListener('click', () => {
      this.handleUserMessage();
    });

    userInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.handleUserMessage();
      }
    });

    voiceBtn.addEventListener('click', () => {
      this.toggleVoiceInput();
    });

    // Initialize with welcome message
    this.addBotMessage("Hi! I'm DocBot, your AI health assistant. How can I help you today?");
  }

  async handleUserMessage() {
    const userInput = this.shadowRoot.getElementById('userInput');
    const message = userInput.value.trim();
    
    if (!message) return;

    this.addUserMessage(message);
    userInput.value = '';
    
    try {
      const response = await this.generateAIResponse(message);
      this.addBotMessage(response);
    } catch (error) {
      console.error('Error generating response:', error);
      this.addBotMessage("I'm having trouble connecting to the AI service. Please try again later.");
    }
  }

  async generateAIResponse(message) {
    // In a real implementation, this would call your backend which:
    // 1. Gets user medical history from MongoDB
    // 2. Calls Gemini API with context
    // 3. Returns formatted response
    
    // Mock implementation
    return new Promise(resolve => {
      setTimeout(() => {
        const responses = [
          "Based on your symptoms, it could be a mild viral infection. Rest and hydration are recommended.",
          "Your recent health history shows similar symptoms responded well to over-the-counter pain relief.",
          "For persistent symptoms beyond 3 days, I recommend consulting with your primary care physician.",
          "Based on your profile, you might be experiencing seasonal allergies. Try antihistamines if approved by your doctor."
        ];
        resolve(responses[Math.floor(Math.random() * responses.length)]);
      }, 1000);
    });
  }

  toggleVoiceInput() {
    if (this.isListening) {
      this.stopVoiceRecognition();
      return;
    }

    this.startVoiceRecognition();
  }

  startVoiceRecognition() {
    const voiceBtn = this.shadowRoot.getElementById('voiceBtn');
    const userInput = this.shadowRoot.getElementById('userInput');
    
    this.recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    this.recognition.lang = 'en-US';
    this.recognition.interimResults = false;
    this.recognition.maxAlternatives = 1;

    voiceBtn.classList.add('listening');
    this.isListening = true;

    this.recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      userInput.value = transcript;
    };

    this.recognition.onerror = (event) => {
      console.error('Speech recognition error', event.error);
      this.stopVoiceRecognition();
    };

    this.recognition.onend = () => {
      this.stopVoiceRecognition();
    };

    this.recognition.start();
  }

  stopVoiceRecognition() {
    if (!this.recognition) return;
    
    const voiceBtn = this.shadowRoot.getElementById('voiceBtn');
    this.recognition.stop();
    voiceBtn.classList.remove('listening');
    this.isListening = false;
    this.recognition = null;
  }

  addUserMessage(text) {
    this.messages.push({ sender: 'user', text });
    this.renderMessages();
  }

  addBotMessage(text) {
    this.messages.push({ sender: 'bot', text });
    this.renderMessages();
  }

  renderMessages() {
    const chatMessages = this.shadowRoot.getElementById('chatMessages');
    chatMessages.innerHTML = this.messages
      .map(msg => `
        <div class="message ${msg.sender}-message">
          ${msg.text}
        </div>
      `)
      .join('');
    
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  async loadChatHistory() {
    if (!this.userId) return;
    
    // In a real implementation, this would fetch chat history from MongoDB
    // Mock implementation
    setTimeout(() => {
      this.addBotMessage("Welcome back! Your last query was about headache remedies. How are you feeling now?");
    }, 1500);
  }
}

customElements.define('doc-bot', DocBot);