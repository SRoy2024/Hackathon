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
          background: linear-gradient(135deg, #22c55e, #16a34a);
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

        .toggle-btn::after {
          content: 'Lia';
          position: absolute;
          bottom: -24px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 0.7rem;
          font-weight: 700;
          color: #16a34a;
          background: white;
          padding: 2px 8px;
          border-radius: 999px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.12);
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

      <button class="toggle-btn" id="toggleChatbot" aria-label="Chat with Lia" title="Chat with Lia">
        <i class="fas fa-comment-dots"></i>
      </button>

      <div class="chatbot-container" id="chatbotContainer">
        <div class="chatbot-header">
          <span class="chatbot-title">Lia - Your AI Health Companion</span>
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
    this.addBotMessage("Hi! I'm Lia, your AI health companion. How can I help you today?");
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
      // Provide a helpful fallback instead of generic error
      const fallbackResponse = this.generateFallbackResponse(message);
      this.addBotMessage(fallbackResponse);
    }
  }

  async generateAIResponse(message) {
    // 1) Guardrail: allow only health-related questions
    const lang = this.getLang();
    if (!this.isHealthRelated(message, lang)) {
      return this.t('onlyHealth', lang);
    }

    // 2) Urgent triage
    const urgent = this.detectUrgency(message, lang);
    if (urgent.isEmergency) {
      return this.t('emergency', lang).replace('{reason}', urgent.reason);
    }

    // 3) Dedicated mental-health flow (non-emergency)
    if (this.isMentalHealth(message, lang)) {
      return this.mentalHealthSupportResponse(message, lang);
    }

    // 4) Try to use the existing symptom analyzer if present (global from script.js)
    try {
      if (typeof window !== 'undefined' && typeof window.analyzeSymptomsWithGemini === 'function') {
        const ai = await window.analyzeSymptomsWithGemini(message, 'unknown', 'moderate', lang);
        if (ai && (ai.conditions || ai.homeCare || ai.specialist)) {
          return this.formatStructuredResponse(ai, lang);
        }
      }
    } catch (e) {
      console.warn('Lia: analyzer not available or failed, using heuristic response', e);
    }

    // 5) Heuristic health response as fallback
    const heuristic = this.generateHeuristicResponse(message, lang);
    return this.formatStructuredResponse(heuristic, lang);
  }

  getLang() {
    const lang = (localStorage.getItem('healiaLang') || 'en');
    return ['en','hi','bn'].includes(lang) ? lang : 'en';
  }

  isHealthRelated(text, lang = 'en') {
    if (!text) return false;
    const t = text.toLowerCase();
    const hintsEn = [
      'pain','fever','cough','cold','flu','headache','migraine','allergy','rash','wound','injury','blood','pressure','sugar','diabetes','asthma','breath','covid','infection','antibiotic','medicine','medication','tablet','dose','dosing','side effect','dent','tooth','eye','ear','throat','stomach','gut','nausea','vomit','diarrhea','loose','motion','motions','anxiety','depression','depressed','stress','sad','suicid','panic','sleep','insomnia','exercise','diet','nutrition','vitamin','heart','chest','skin','itch','burn','fracture','sprain','tired','fatigue','weak','dizzy','nauseous','constipation','bloating','gas','acid','heartburn','indigestion'
    ];
    const hintsHi = [
      'दर्द','बुखार','खांसी','जुकाम','सर्दी','सिरदर्द','माइग्रेन','एलर्जी','चकत्ते','घाव','चोट','खून','ब्लड प्रेशर','शुगर','मधुमेह','अस्थमा','सांस','कोविड','संक्रमण','दवा','गोली','खुराक','दुष्प्रभाव','दांत','आंख','कान','गला','पेट','मतली','उल्टी','दस्त','ढीले','मोशन','चिंता','अवसाद','उदास','तनाव','नींद','व्यायाम','आहार','विटामिन','दिल','सीने','त्वचा','जलन','थकान','कमजोरी','चक्कर','कब्ज','गैस','एसिड','अपच'
    ];
    const hintsBn = [
      'ব্যথা','জ্বর','কাশি','সর্দি','ফ্লু','মাথাব্যথা','মাইগ্রেন','অ্যালার্জি','র‍্যাশ','ঘা','চোট','রক্ত','ব্লাড প্রেসার','শুগার','ডায়াবেটিস','অ্যাজমা','শ্বাস','কোভিড','সংক্রমণ','ওষুধ','ট্যাবলেট','ডোজ','পার্শ্বপ্রতিক্রিয়া','দাঁত','চোখ','কান','গলা','পেট','বমি','ডায়রিয়া','শিথিল','মোশন','উদ্বেগ','বিষণ্নতা','বিষণ্ন','স্ট্রেস','ঘুম','ব্যায়াম','ডায়েট','ভিটামিন','হৃদযন্ত্র','বুক','চামড়া','পোড়া','ক্লান্তি','দুর্বলতা','মাথা ঘোরা','কোষ্ঠকাঠিন্য','গ্যাস','অ্যাসিড','অপাচন'
    ];
    const dict = lang === 'hi' ? hintsHi : lang === 'bn' ? hintsBn : hintsEn;
    return dict.some(k => t.includes(k));
  }

  detectUrgency(text, lang = 'en') {
    const t = (text || '').toLowerCase();
    const signalsEn = [
      { key: 'chest pain', reason: 'possible cardiac issue' },
      { key: 'severe chest', reason: 'possible cardiac issue' },
      { key: 'shortness of breath', reason: 'breathing difficulty' },
      { key: 'difficulty breathing', reason: 'breathing difficulty' },
      { key: 'unconscious', reason: 'loss of consciousness' },
      { key: 'confusion', reason: 'altered mental status' },
      { key: 'stroke', reason: 'possible stroke' },
      { key: 'numbness on one side', reason: 'possible stroke' },
      { key: 'suicid', reason: 'mental health crisis' },
      { key: 'bleeding heavily', reason: 'uncontrolled bleeding' }
    ];
    const signalsHi = [
      { key: 'सीने में दर्द', reason: 'हृदय संबंधी समस्या' },
      { key: 'सांस फूल', reason: 'सांस लेने में तकलीफ' },
      { key: 'सांस लेने में तकलीफ', reason: 'सांस लेने में तकलीफ' },
      { key: 'बेहोश', reason: 'होश खोना' },
      { key: 'उलझन', reason: 'मानसिक स्थिति में बदलाव' },
      { key: 'स्ट्रोक', reason: 'संभव स्ट्रोक' },
      { key: 'आत्महत्या', reason: 'मानसिक स्वास्थ्य आपातकाल' },
      { key: 'अधिक खून बह', reason: 'नियंत्रण से बाहर रक्तस्राव' }
    ];
    const signalsBn = [
      { key: 'বুকে ব্যথা', reason: 'হৃদযন্ত্রের সমস্যা' },
      { key: 'শ্বাসকষ্ট', reason: 'শ্বাস নিতে সমস্যা' },
      { key: 'অজ্ঞান', reason: 'চেতনা হারানো' },
      { key: 'বিভ্রান্তি', reason: 'মানসিক অবস্থার পরিবর্তন' },
      { key: 'স্ট্রোক', reason: 'সম্ভাব্য স্ট্রোক' },
      { key: 'আত্মহত্যা', reason: 'মানসিক স্বাস্থ্যের সংকট' },
      { key: 'রক্তপাত', reason: 'অতিরিক্ত রক্তপাত' }
    ];
    const signals = lang === 'hi' ? signalsHi : lang === 'bn' ? signalsBn : signalsEn;
    for (const s of signals) {
      if (t.includes(s.key)) return { isEmergency: true, reason: s.reason };
    }
    return { isEmergency: false };
  }

  isMentalHealth(text, lang = 'en') {
    const t = (text || '').toLowerCase();
    const mhEn = ['anxiety','panic','depress','sad','hopeless','worthless','insomnia','sleep','stress','burnout','ptsd','trauma','ocd','suicid'];
    const mhHi = ['चिंता','घबराहट','अवसाद','उदास','निराश','नींद','अनिद्रा','तनाव','आत्महत्या','बेकार','ट्रॉमा'];
    const mhBn = ['উদ্বেগ','প্যানিক','বিষণ্ন','দুঃখ','হতাশা','অনিদ্রা','ঘুম','স্ট্রেস','আত্মহত্যা','ট্রমা'];
    const dict = lang === 'hi' ? mhHi : lang === 'bn' ? mhBn : mhEn;
    return dict.some(k => t.includes(k));
  }

  mentalHealthSupportResponse(message, lang = 'en') {
    const L = this.mhLabels(lang);
    const steps = [
      `• ${L.breathing}`,
      `• ${L.grounding}`,
      `• ${L.reduceStimuli}`,
      `• ${L.reachOut}`
    ];
    const care = [
      `• ${L.journal}`,
      `• ${L.routine}`,
      `• ${L.activity}`
    ];
    const lines = [
      L.opening,
      `${L.rightNow}\n${steps.join('\n')}`,
      `${L.next}\n${care.join('\n')}`,
      `${L.professional}\n${L.helpline}`,
      L.disclaimer
    ];
    return lines.join('\n\n');
  }

  generateHeuristicResponse(message, lang = 'en') {
    const t = (message || '').toLowerCase();
    const buckets = [
      {
        match: ['fever','temperature','flu','cold'],
        conditions: ['Viral upper respiratory infection', 'Seasonal influenza'],
        homeCare: [
          'Rest, hydrate well, and consider paracetamol for fever as directed',
          'Use saline nasal spray and warm fluids (soup/tea)',
          'Seek care if fever >3 days, >102°F/39°C, or severe symptoms'
        ],
        specialist: 'General Physician'
      },
      {
        match: ['headache','migraine'],
        conditions: ['Tension headache', 'Migraine'],
        homeCare: [
          'Hydrate, rest in a dark quiet room, manage screen time',
          'Consider OTC analgesics if safe for you',
          'Red flags: worst-ever headache, neuro symptoms, fever + neck stiffness'
        ],
        specialist: 'Neurologist'
      },
      {
        match: ['stomach','abdomen','abdominal','nausea','vomit','diarrhea','loose','motion','motions'],
        conditions: ['Gastroenteritis', 'Food poisoning', 'Viral gastroenteritis'],
        homeCare: [
          'Small frequent sips of oral rehydration solution (ORS)',
          'Light meals (BRAT diet: bananas, rice, applesauce, toast)',
          'Avoid dairy, fatty foods, caffeine until symptoms improve',
          'Seek care for blood in stool/vomit, severe pain, dehydration, fever >101°F'
        ],
        specialist: 'Gastroenterologist'
      },
      {
        match: ['depression','depressed','sad','hopeless','worthless'],
        conditions: ['Depressive symptoms', 'Major depressive episode'],
        homeCare: [
          'Maintain regular sleep schedule and daily routine',
          'Engage in gentle physical activity (walking, stretching)',
          'Connect with trusted friends/family members',
          'Consider professional counseling or therapy'
        ],
        specialist: 'Psychiatrist / Psychologist'
      },
      {
        match: ['cough','breath','asthma'],
        conditions: ['Allergic cough', 'Bronchitis', 'Asthma flare (if history)'],
        homeCare: [
          'Warm fluids, honey in tea (if not contraindicated)',
          'Humidified air; avoid smoke/irritants',
          'If wheeze/known asthma: follow your inhaler action plan; seek care if worsening'
        ],
        specialist: 'Pulmonologist'
      }
    ];

    let bucket = buckets.find(b => b.match.some(m => t.includes(m)));
    if (!bucket) {
      bucket = {
        conditions: ['General, non-specific symptoms'],
        homeCare: [
          'Monitor symptoms, hydrate, rest',
          'Track triggers, duration, severity',
          'Seek medical evaluation if symptoms persist or worsen'
        ],
        specialist: 'General Physician'
      };
    }
    return { conditions: bucket.conditions, homeCare: bucket.homeCare, specialist: bucket.specialist };
  }

  formatStructuredResponse(data, lang) {
    const L = this.labels(lang);
    const parts = [];
    if (data.conditions && data.conditions.length) {
      parts.push(`${L.possible}: ${data.conditions.join(', ')}.`);
    }
    if (data.homeCare && data.homeCare.length) {
      parts.push(`${L.selfCare}: ${data.homeCare.map(x => `• ${x}`).join(' ')}`);
    }
    if (data.specialist) {
      parts.push(`${L.specialist}: ${data.specialist}.`);
    }
    parts.push(L.disclaimer);
    return parts.join('\n\n');
  }

  labels(lang = 'en') {
    const dict = {
      en: {
        possible: 'Possible causes',
        selfCare: 'Self-care',
        specialist: 'Recommended specialist',
        disclaimer: 'Note: This information is educational, not a diagnosis. Seek in-person care for severe or persistent symptoms.'
      },
      hi: {
        possible: 'संभावित कारण',
        selfCare: 'घर पर देखभाल',
        specialist: 'अनुशंसित विशेषज्ञ',
        disclaimer: 'ध्यान दें: यह जानकारी शैक्षिक है, निदान नहीं। गंभीर या लगातार लक्षणों पर चिकित्सकीय सहायता लें।'
      },
      bn: {
        possible: 'সম্ভাব্য কারণ',
        selfCare: 'নিজে যত্ন',
        specialist: 'প্রস্তাবিত বিশেষজ্ঞ',
        disclaimer: 'নোট: এটি শিক্ষামূলক তথ্য, নির্ণয় নয়। গুরুতর বা দীর্ঘস্থায়ী উপসর্গে সরাসরি চিকিৎসা নিন।'
      }
    };
    return dict[lang] || dict.en;
  }

  t(key, lang = 'en') {
    const strings = {
      en: {
        onlyHealth: 'I can only assist with health-related questions. Please ask about symptoms, medications, lifestyle, prevention, mental health, or when to seek care.',
        emergency: 'This may be an emergency ({reason}). Please call your local emergency number (e.g., 108/112/911) or go to the nearest hospital now.'
      },
      hi: {
        onlyHealth: 'मैं केवल स्वास्थ्य से जुड़े प्रश्नों में सहायता कर सकती हूँ। कृपया लक्षण, दवाएं, जीवनशैली, रोकथाम, मानसिक स्वास्थ्य या चिकित्सकीय सलाह से जुड़े प्रश्न पूछें।',
        emergency: 'यह आपातकाल हो सकता है ({reason}). कृपया तुरंत अपने स्थानीय आपातकालीन नंबर (जैसे 108/112/911) पर कॉल करें या नजदीकी अस्पताल जाएं।'
      },
      bn: {
        onlyHealth: 'আমি শুধুমাত্র স্বাস্থ্য-সম্পর্কিত প্রশ্নে সাহায্য করতে পারি। উপসর্গ, ওষুধ, জীবনধারা, প্রতিরোধ, মানসিক স্বাস্থ্য বা কখন চিকিৎসা নেওয়া উচিত—এসব বিষয়ে জিজ্ঞাসা করুন।',
        emergency: 'এটি জরুরি পরিস্থিতি হতে পারে ({reason}). দয়া করে আপনার স্থানীয় জরুরি নম্বরে (যেমন 108/112/911) কল করুন বা নিকটস্থ হাসপাতালে যান।'
      }
    };
    return (strings[lang] || strings.en)[key];
  }

  mhLabels(lang = 'en') {
    const dict = {
      en: {
        opening: 'I hear that you may be going through a difficult time. You are not alone, and it can get better. Here are a few steps that often help:',
        rightNow: 'Right now (to feel safer and calmer):',
        breathing: 'Box-breathing for 1–2 minutes (inhale 4s, hold 4s, exhale 6s, repeat).',
        grounding: 'Grounding: notice 5 things you see, 4 touch, 3 hear, 2 smell, 1 taste.',
        reduceStimuli: 'Reduce stimuli: dim lights, reduce noise, slow deep breaths.',
        reachOut: 'Message/call a trusted person, or sit near others if possible.',
        next: 'Next steps (over the next 24–48 hours):',
        journal: 'Write what you feel and what helps/does not help. Keep it simple.',
        routine: 'Sleep hygiene: consistent sleep/wake times, limit screens before bed.',
        activity: 'Gentle activity: short walks, stretching, or any calming hobby.',
        professional: 'Consider professional help if symptoms persist/worsen (therapist/psychiatrist).',
        helpline: 'If you feel unsafe or are considering self-harm, contact local emergency services or a mental health helpline immediately (India: 9152987821).',
        disclaimer: 'This is supportive guidance, not a diagnosis or crisis service. Seek in-person care for urgent concerns.'
      },
      hi: {
        opening: 'मैं समझती हूँ कि यह समय आपके लिए कठिन हो सकता है। आप अकेले नहीं हैं — मदद संभव है।',
        rightNow: 'अभी करें (शांत व सुरक्षित महसूस करने के लिए):',
        breathing: 'बॉक्स-ब्रीदिंग 1–2 मिनट: 4 सेकंड साँस, 4 सेकंड रोकें, 6 सेकंड छोड़ें।',
        grounding: 'ग्राउंडिंग: 5 चीजें देखें, 4 छुएं, 3 सुनें, 2 सूंघें, 1 चखें।',
        reduceStimuli: 'रोशनी/शोर कम करें, धीमी गहरी सांसें लें।',
        reachOut: 'विश्वसनीय व्यक्ति से बात/संदेश करें, पास किसी के साथ बैठें।',
        next: 'अगले 24–48 घंटों में:',
        journal: 'डायरी में भावनाएँ लिखें — क्या मदद करता/नहीं करता।',
        routine: 'नींद का ध्यान: समय पर सोएं/जागें, सोने से पहले स्क्रीन कम करें।',
        activity: 'हल्की गतिविधि: छोटी वॉक, स्ट्रेचिंग, शांत करने वाले शौक।',
        professional: 'लक्षण बढ़ें/जारी रहें तो प्रोफेशनल मदद लें (थेरेपिस्ट/मनोचिकित्सक)।',
        helpline: 'यदि असुरक्षित महसूस हो या आत्म-हानि का विचार आए, तुरंत हेल्पलाइन/आपातकालीन सेवा से संपर्क करें (भारत: 9152987821)।',
        disclaimer: 'यह सहायक मार्गदर्शन है, निदान या संकट सेवा नहीं। आपात स्थिति में प्रत्यक्ष चिकित्सा लें।'
      },
      bn: {
        opening: 'আপনার সময়টা কঠিন যেতে পারে — আপনি একা নন। সাহায্য সম্ভব।',
        rightNow: 'এখনই করুন (শান্ত/নিরাপদ বোধের জন্য):',
        breathing: 'বক্স-ব্রিদিং ১–২ মিনিট: ৪ সেকেন্ড শ্বাস, ৪ ধরে রাখুন, ৬ সেকেন্ড ছাড়ুন।',
        grounding: 'গ্রাউন্ডিং: ৫টি দেখুন, ৪টি স্পর্শ, ৩টি শুনুন, ২টি গন্ধ, ১টি স্বাদ।',
        reduceStimuli: 'আলো/শব্দ কমান; ধীরে গভীর শ্বাস নিন।',
        reachOut: 'বিশ্বস্ত কাউকে বার্তা/ফোন করুন বা পাশে কারও সাথে বসুন।',
        next: 'আগামী ২৪–৪৮ ঘণ্টায়:',
        journal: 'ডায়রিতে অনুভূতি লিখুন — কী কাজে লাগে/লাগে না।',
        routine: 'ঘুমের পরিচর্যা: সময়মতো ঘুম/জাগা, ঘুমানোর আগে স্ক্রিন কমান।',
        activity: 'হালকা কাজ: ছোট হাঁটা, স্ট্রেচিং, শান্ত শখ।',
        professional: 'উপসর্গ বাড়লে/চলতে থাকলে পেশাদার সাহায্য নিন (থেরাপিস্ট/সাইকিয়াট্রিস্ট)।',
        helpline: 'যদি নিজেকে অনিরাপদ লাগে বা আত্ম-ক্ষতির ভাব আসে, সঙ্গে সঙ্গে হেলপলাইন/জরুরি পরিষেবা নিন (ভারত: 9152987821)।',
        disclaimer: 'এটি সহায়ক দিশা, নির্ণয় বা সঙ্কট পরিষেবা নয়। জরুরি অবস্থায় সরাসরি চিকিৎসা নিন।'
      }
    };
    return dict[lang] || dict.en;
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

  generateFallbackResponse(message) {
    const lang = this.getLang();
    
    // Check if it's a health-related query
    if (!this.isHealthRelated(message, lang)) {
      return this.t('onlyHealth', lang);
    }
    
    // Check for urgency
    const urgent = this.detectUrgency(message, lang);
    if (urgent.isEmergency) {
      return this.t('emergency', lang).replace('{reason}', urgent.reason);
    }
    
    // Check for mental health
    if (this.isMentalHealth(message, lang)) {
      return this.mentalHealthSupportResponse(message, lang);
    }
    
    // Generate heuristic response
    const heuristic = this.generateHeuristicResponse(message, lang);
    return this.formatStructuredResponse(heuristic, lang);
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