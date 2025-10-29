
document.addEventListener('DOMContentLoaded', function() {
    // Initialize animations and event listeners
    initSmoothScrolling();
    initMobileMenu();
    
    // Load Font Awesome for DocBot
    const faScript = document.createElement('script');
    faScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/js/all.min.js';
    document.head.appendChild(faScript);
});
function initSmoothScrolling() {
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });
}

function initMobileMenu() {
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (mobileMenuButton && mobileMenu) {
        mobileMenuButton.addEventListener('click', function() {
            mobileMenu.classList.toggle('hidden');
        });
    }
}
// Translations dictionary
const translations = {
  en: {
    home: "Home",
    symptom_checker: "Symptom Checker",
    prescription: "Prescription",
    health_records: "Health Records",
    about: "About",
    login: "Login",
    analyze_symptoms: "Analyze Symptoms",
    describe_symptoms: "Describe your symptoms:",
    duration: "Duration:",
    severity: "Severity:",
    select_duration: "Select duration",
    select_severity: "Select severity",
    mild: "Mild",
    moderate: "Moderate",
    severe: "Severe",
    analysis_results: "Analysis Results",
    possible_conditions: "Possible Conditions",
    recommended_specialist: "Recommended Specialist",
    home_care_advice: "Home Care Advice",
    emergency_warning: "Based on your symptoms, we recommend seeking immediate medical attention.",
    analyzing_symptoms: "Analyzing your symptoms..."
  },
  hi: {
    home: "होम",
    symptom_checker: "लक्षण जांच",
    prescription: "प्रिस्क्रिप््शन",
    health_records: "स्वास्थ्य रिकॉर्र्ड",
    about: "हमारे बारे में",
    login: "लॉगिन",
    analyze_symptoms: "लक्षणों का विश्लेषण करें",
    describe_symptoms: "अपने लक्षणों का वर्णन करें:",
    duration: "अवधि:",
    severity: "गंभीरता:",
    select_duration: "अवधि चुनें",
    select_severity: "गंभीरता चुनें",
    mild: "हल्का",
    moderate: "मध्यम",
    severe: "गंभीर",
    analysis_results: "विश्लेषण परिणाम",
    possible_conditions: "संभावित स्थितियां",
    recommended_specialist: "अनुशंसित विशेषज्ञ",
    home_care_advice: "घरेलू देखभाल सलाह",
    emergency_warning: "आपके लक्षणों के आधार पर, हम तत्काल चिकित्सा सहायता लेने की सलाह देते हैं।",
    analyzing_symptoms: "आपके लक्षणों का विश्लेषण किया जा रहा है..."
  },
  bn: {
    home: "হোম",
    symptom_checker: "লক্ষণ পরীক্ষা",
    prescription: "প্রেসক্রিপশন",
    health_records: "স্বাস্থ্য রেকর্ড",
    about: "আমাদের সম্পর্কে",
    login: "লগইন",
    analyze_symptoms: "লক্ষণ বিশ্লেষণ করুন",
    describe_symptoms: "আপনার লক্ষণগুলি বর্ণনা করুন:",
    duration: "সময়কাল:",
    severity: "তীব্রতা:",
    select_duration: "সময়কাল নির্বাচন করুন",
    select_severity: "তীব্রতা নির্বাচন করুন",
    mild: "হালকা",
    moderate: "মাঝারি",
    severe: "তীব্র",
    analysis_results: "বিশ্লেষণ ফলাফল",
    possible_conditions: "সম্ভাব্য অবস্থা",
    recommended_specialist: "প্রস্তাবিত বিশেষজ্ঞ",
    home_care_advice: "বাড়ির যত্ন পরামর্শ",
    emergency_warning: "আপনার লক্ষণগুলির ভিত্তিতে, আমরা অবিলম্বে চিকিৎসা সহায়তা নেওয়ার পরামর্শ দিই।",
    analyzing_symptoms: "আপনার লক্ষণগুলি বিশ্লেষণ করা হচ্ছে..."
  }
};

// Initialize language from localStorage
let currentLang = localStorage.getItem('healiaLang') || 'en';
document.documentElement.lang = currentLang;

// Spelling correction system for symptoms
const symptomDictionary = {
    // Common misspellings and corrections
    'headch': 'headache',
    'hedache': 'headache',
    'hedach': 'headache',
    'headack': 'headache',
    'fever': 'fever',
    'fevr': 'fever',
    'fevar': 'fever',
    'cough': 'cough',
    'coff': 'cough',
    'cogh': 'cough',
    'stomach': 'stomach',
    'stomch': 'stomach',
    'stomack': 'stomach',
    'chest': 'chest',
    'chst': 'chest',
    'cheast': 'chest',
    'pain': 'pain',
    'pane': 'pain',
    'pian': 'pain',
    'nausea': 'nausea',
    'nausia': 'nausea',
    'nausa': 'nausea',
    'dizzy': 'dizzy',
    'dizzyness': 'dizziness',
    'dizzy': 'dizziness',
    'fatigue': 'fatigue',
    'fatige': 'fatigue',
    'fatig': 'fatigue',
    'depression': 'depression',
    'depresion': 'depression',
    'depresion': 'depression',
    'anxiety': 'anxiety',
    'anxity': 'anxiety',
    'anxiet': 'anxiety',
    'suicidal': 'suicidal',
    'suicidial': 'suicidal',
    'suicidle': 'suicidal',
    'breathing': 'breathing',
    'brething': 'breathing',
    'breathng': 'breathing',
    'shortness': 'shortness',
    'shortnes': 'shortness',
    'shortnes': 'shortness',
    'diarrhea': 'diarrhea',
    'diarhea': 'diarrhea',
    'diarea': 'diarrhea',
    'vomiting': 'vomiting',
    'vomitting': 'vomiting',
    'vomiting': 'vomiting',
    'rash': 'rash',
    'rash': 'rash',
    'rash': 'rash',
    'swelling': 'swelling',
    'sweling': 'swelling',
    'swellng': 'swelling',
    'muscle': 'muscle',
    'muscl': 'muscle',
    'musle': 'muscle',
    'joint': 'joint',
    'jont': 'joint',
    'joit': 'joint',
    'back': 'back',
    'bak': 'back',
    'bac': 'back',
    'neck': 'neck',
    'nek': 'neck',
    'nack': 'neck',
    'throat': 'throat',
    'throt': 'throat',
    'throa': 'throat',
    'ear': 'ear',
    'er': 'ear',
    'ear': 'ear',
    'nose': 'nose',
    'nos': 'nose',
    'nse': 'nose',
    'eye': 'eye',
    'ey': 'eye',
    'e': 'eye',
    'skin': 'skin',
    'skn': 'skin',
    'sin': 'skin',
    'heart': 'heart',
    'hart': 'heart',
    'hert': 'heart',
    'lung': 'lung',
    'lng': 'lung',
    'lun': 'lung',
    'kidney': 'kidney',
    'kidny': 'kidney',
    'kidne': 'kidney',
    'liver': 'liver',
    'livr': 'liver',
    'lver': 'liver',
    'blood': 'blood',
    'blod': 'blood',
    'bloo': 'blood',
    'pressure': 'pressure',
    'presure': 'pressure',
    'pressur': 'pressure',
    'sugar': 'sugar',
    'sugr': 'sugar',
    'suga': 'sugar',
    'diabetes': 'diabetes',
    'diabtes': 'diabetes',
    'diabete': 'diabetes',
    'allergy': 'allergy',
    'alergy': 'allergy',
    'allerg': 'allergy',
    'infection': 'infection',
    'infecton': 'infection',
    'infectin': 'infection',
    'inflammation': 'inflammation',
    'inflamation': 'inflammation',
    'inflamtion': 'inflammation',
    'arthritis': 'arthritis',
    'arthrits': 'arthritis',
    'arthrits': 'arthritis',
    'migraine': 'migraine',
    'migrane': 'migraine',
    'migran': 'migraine',
    'asthma': 'asthma',
    'asthma': 'asthma',
    'asthma': 'asthma',
    'bronchitis': 'bronchitis',
    'bronchits': 'bronchitis',
    'bronchit': 'bronchitis',
    'pneumonia': 'pneumonia',
    'pneumonia': 'pneumonia',
    'pneumonia': 'pneumonia',
    'flu': 'flu',
    'flue': 'flu',
    'fl': 'flu',
    'cold': 'cold',
    'col': 'cold',
    'cld': 'cold',
    'covid': 'covid',
    'covid': 'covid',
    'covid': 'covid',
    'corona': 'corona',
    'corona': 'corona',
    'corona': 'corona'
};

function correctSymptomSpelling(text) {
    if (!text || typeof text !== 'string') return text;
    
    const words = text.toLowerCase().split(/\s+/);
    const correctedWords = words.map(word => {
        // Remove punctuation for checking
        const cleanWord = word.replace(/[^\w]/g, '');
        
        // Check if word is in dictionary
        if (symptomDictionary[cleanWord]) {
            return symptomDictionary[cleanWord];
        }
        
        // Check for partial matches (fuzzy matching)
        for (const [misspelled, correct] of Object.entries(symptomDictionary)) {
            if (calculateSimilarity(cleanWord, misspelled) > 0.7) {
                return correct;
            }
        }
        
        return word; // Return original if no correction found
    });
    
    return correctedWords.join(' ');
}

function calculateSimilarity(str1, str2) {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const editDistance = levenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
}

function levenshteinDistance(str1, str2) {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
        matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
        matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
        for (let j = 1; j <= str1.length; j++) {
            if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1,
                    matrix[i][j - 1] + 1,
                    matrix[i - 1][j] + 1
                );
            }
        }
    }
    
    return matrix[str2.length][str1.length];
}

// Optimized translation system for smooth performance
let translationCache = new Map();
let isTranslating = false;

// Apply translations with smooth animation and caching
function applyTranslations() {
  if (isTranslating) return;
  isTranslating = true;
  
  // Use requestAnimationFrame for smooth updates
  requestAnimationFrame(() => {
    const elements = document.querySelectorAll('[data-i18n]');
    const fragment = document.createDocumentFragment();
    
    elements.forEach(el => {
      const key = el.getAttribute('data-i18n');
      const translation = translations[currentLang]?.[key] || key;
      
      // Only update if translation is different
      if (el.textContent !== translation) {
        el.style.opacity = '0.7'; // Smooth fade effect
        setTimeout(() => {
          el.textContent = translation;
          el.style.opacity = '1';
        }, 50);
      }
    });
    
    isTranslating = false;
  });
}

// Update active language buttons with smooth transition
function updateLanguageButtons() {
  document.querySelectorAll('.language-btn').forEach(btn => {
    const isActive = btn.dataset.lang === currentLang;
    btn.style.transition = 'all 0.3s ease';
    btn.classList.toggle('active', isActive);
    
    // Add visual feedback
    if (isActive) {
      btn.style.transform = 'scale(1.05)';
      btn.style.boxShadow = '0 4px 12px rgba(0,123,255,0.3)';
    } else {
      btn.style.transform = 'scale(1)';
      btn.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
    }
  });
}

// Optimized language change handler
function changeLanguage(lang) {
  if (lang === currentLang) return; // Prevent unnecessary updates
  
  // Add loading state
  const languageButtons = document.querySelectorAll('.language-btn');
  languageButtons.forEach(btn => {
    btn.style.pointerEvents = 'none';
    btn.style.opacity = '0.6';
  });
  
  currentLang = lang;
  localStorage.setItem('healiaLang', lang);
  document.documentElement.lang = lang;
  
  // Smooth transition
  setTimeout(() => {
    applyTranslations();
    updateLanguageButtons();
    
    // Re-enable buttons
    languageButtons.forEach(btn => {
      btn.style.pointerEvents = 'auto';
      btn.style.opacity = '1';
    });
  }, 100);
  
  // Async backend sync (non-blocking)
  if (localStorage.getItem('token')) {
    fetch('/api/user/language', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ language: lang })
    }).catch(err => console.log('Language sync failed:', err));
  }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  applyTranslations();
  updateLanguageButtons();
  
  document.querySelectorAll('.language-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      changeLanguage(btn.dataset.lang);
    });
  });
});

// Text-to-speech with language support
function speakText(text) {
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = currentLang === 'en' ? 'en-IN' : 
                    currentLang === 'hi' ? 'hi-IN' : 'bn-IN';
    speechSynthesis.speak(utterance);
  }
}

// Speech recognition with language detection
function recognizeSpeech() {
  return new Promise((resolve, reject) => {
    const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.lang = currentLang === 'en' ? 'en-IN' : 
                      currentLang === 'hi' ? 'hi-IN' : 'bn-IN';
    recognition.onresult = (event) => {
      resolve(event.results[0][0].transcript);
    };
    recognition.onerror = (event) => {
      reject(event.error);
    };
    recognition.start();
  });
}

// Add speak buttons to all result cards
function addSpeakButtons() {
  document.querySelectorAll('.result-card').forEach(card => {
    if (!card.querySelector('.speak-btn')) {
      const speakBtn = document.createElement('button');
      speakBtn.className = 'speak-btn';
      speakBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
      speakBtn.title = 'Speak Results';
      speakBtn.addEventListener('click', () => {
        const text = card.textContent;
        speakText(text);
      });
      card.appendChild(speakBtn);
    }
  });
}
// WORKING analyzeSymptomsWithGemini function - Using Hugging Face API (FREE)
async function analyzeSymptomsWithGemini(symptoms, duration, severity, lang) {
    console.log('Starting API call with:', { symptoms, duration, severity, lang });
    
    const languagePrompt = lang === 'hi' ? 
        `इन लक्षणों का विश्लेषण करें:\n\nलक्षण: ${symptoms}\nअवधि: ${duration}\nगंभीरता: ${severity}\n\nकृपया हिंदी में उत्तर दें। संभावित स्थितियां, अनुशंसित विशेषज्ञ, और घरेलू देखभाल सलाह प्रदान करें।` :
        `Analyze these symptoms:\n\nSymptoms: ${symptoms}\nDuration: ${duration}\nSeverity: ${severity}\n\nPlease provide response in ${lang === 'hi' ? 'Hindi' : 'English'} with possible conditions, recommended specialist, and home care advice.`;

    console.log('Sending prompt:', languagePrompt);

    try {
        // Using Hugging Face Inference API (FREE)
        const response = await fetch('https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                inputs: languagePrompt,
                parameters: {
                    max_length: 500,
                    temperature: 0.7
                }
            })
        });

        console.log('API Response status:', response.status);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('API Error:', response.status, errorText);
            
            // Fallback to mock response if API fails
            console.log('Using fallback response');
            return getFallbackResponse(symptoms, duration, severity, lang);
        }

        const data = await response.json();
        console.log('Raw API data:', data);
        
        const parsedResponse = parseHuggingFaceResponse(data, lang, languagePrompt);
        console.log('Parsed response:', parsedResponse);
        
        return parsedResponse;
        
    } catch (error) {
        console.error('Full error:', error);
        console.log('Using fallback response due to error');
        return getFallbackResponse(symptoms, duration, severity, lang);
    }
}

// Enhanced fallback response generator with mental health support
function getFallbackResponse(symptoms, duration, severity, lang) {
    const isHindi = lang === 'hi';
    const symptomKeywords = symptoms.toLowerCase();
    
    // Check for mental health conditions FIRST (highest priority)
    if (symptomKeywords.includes('suicidal') || symptomKeywords.includes('kill myself') || 
        symptomKeywords.includes('end my life') || symptomKeywords.includes('not want to live') ||
        symptomKeywords.includes('आत्महत्या') || symptomKeywords.includes('मरना चाहता') ||
        symptomKeywords.includes('जीना नहीं चाहता')) {
        
        return {
            conditions: isHindi ? 
                ['आत्महत्या के विचार', 'गंभीर अवसाद', 'मानसिक स्वास्थ्य संकट'] :
                ['Suicidal Ideation', 'Severe Depression', 'Mental Health Crisis'],
            specialist: isHindi ? 
                'तत्काल मनोचिकित्सक या मानसिक स्वास्थ्य विशेषज्ञ' :
                'Immediate Psychiatrist or Mental Health Specialist',
            homeCare: isHindi ? 
                'तत्काल सहायता लें। राष्ट्रीय आत्महत्या रोकथाम हेल्पलाइन: 9152987821' :
                'Seek immediate help. National Suicide Prevention Lifeline: 988',
            isEmergency: true
        };
    }
    
    // Check for depression and anxiety
    if (symptomKeywords.includes('depression') || symptomKeywords.includes('depressed') ||
        symptomKeywords.includes('sad') || symptomKeywords.includes('hopeless') ||
        symptomKeywords.includes('anxiety') || symptomKeywords.includes('anxious') ||
        symptomKeywords.includes('अवसाद') || symptomKeywords.includes('उदास') ||
        symptomKeywords.includes('चिंता') || symptomKeywords.includes('तनाव')) {
        
        return {
            conditions: isHindi ? 
                ['अवसाद', 'चिंता विकार', 'मानसिक स्वास्थ्य समस्या'] :
                ['Depression', 'Anxiety Disorder', 'Mental Health Issue'],
            specialist: isHindi ? 
                'मनोचिकित्सक या मनोवैज्ञानिक' :
                'Psychiatrist or Psychologist',
            homeCare: isHindi ? 
                'पेशेवर मदद लें, दोस्तों और परिवार से बात करें, नियमित व्यायाम करें' :
                'Seek professional help, talk to friends and family, regular exercise',
            isEmergency: severity === 'severe'
        };
    }
    
    // Physical symptoms
    if (symptomKeywords.includes('headache') || symptomKeywords.includes('सिरदर्द')) {
        return {
            conditions: isHindi ? 
                ['तनाव सिरदर्द', 'माइग्रेन', 'साइनस संक्रमण'] :
                ['Tension Headache', 'Migraine', 'Sinus Infection'],
            specialist: isHindi ? 'न्यूरोलॉजिस्ट या सामान्य चिकित्सक' : 'Neurologist or General Physician',
            homeCare: isHindi ? 
                'आराम करें, पर्याप्त पानी पिएं, तनाव कम करें' :
                'Rest, stay hydrated, reduce stress',
            isEmergency: severity === 'severe'
        };
    }
    
    if (symptomKeywords.includes('fever') || symptomKeywords.includes('बुखार')) {
        return {
            conditions: isHindi ? 
                ['वायरल संक्रमण', 'बैक्टीरियल संक्रमण', 'फ्लू'] :
                ['Viral Infection', 'Bacterial Infection', 'Flu'],
            specialist: isHindi ? 'सामान्य चिकित्सक या संक्रामक रोग विशेषज्ञ' : 'General Physician or Infectious Disease Specialist',
            homeCare: isHindi ? 
                'बुखार की दवा लें, आराम करें, तरल पदार्थ पिएं' :
                'Take fever medication, rest, stay hydrated',
            isEmergency: severity === 'severe'
        };
    }
    
    if (symptomKeywords.includes('cough') || symptomKeywords.includes('खांसी')) {
        return {
            conditions: isHindi ? 
                ['सामान्य सर्दी', 'ब्रोंकाइटिस', 'एलर्जी'] :
                ['Common Cold', 'Bronchitis', 'Allergy'],
            specialist: isHindi ? 'सामान्य चिकित्सक या पल्मोनोलॉजिस्ट' : 'General Physician or Pulmonologist',
            homeCare: isHindi ? 
                'गर्म पानी पिएं, आराम करें, नमक के पानी से गरारे करें' :
                'Drink warm water, rest, gargle with salt water',
            isEmergency: severity === 'severe'
        };
    }
    
    if (symptomKeywords.includes('chest pain') || symptomKeywords.includes('chest tightness') ||
        symptomKeywords.includes('छाती में दर्द') || symptomKeywords.includes('सीने में दर्द')) {
        return {
            conditions: isHindi ? 
                ['हृदय संबंधी समस्या', 'मांसपेशियों में तनाव', 'अस्थमा'] :
                ['Cardiac Issue', 'Muscle Tension', 'Asthma'],
            specialist: isHindi ? 'कार्डियोलॉजिस्ट या सामान्य चिकित्सक' : 'Cardiologist or General Physician',
            homeCare: isHindi ? 
                'तत्काल चिकित्सा सहायता लें, आराम करें' :
                'Seek immediate medical attention, rest',
            isEmergency: true
        };
    }
    
    if (symptomKeywords.includes('stomach') || symptomKeywords.includes('abdominal') ||
        symptomKeywords.includes('पेट') || symptomKeywords.includes('उदर')) {
        return {
            conditions: isHindi ? 
                ['गैस्ट्राइटिस', 'आईबीएस', 'भोजन विषाक्तता'] :
                ['Gastritis', 'IBS', 'Food Poisoning'],
            specialist: isHindi ? 'गैस्ट्रोएंटेरोलॉजिस्ट या सामान्य चिकित्सक' : 'Gastroenterologist or General Physician',
            homeCare: isHindi ? 
                'हल्का भोजन करें, पर्याप्त पानी पिएं, आराम करें' :
                'Eat light food, stay hydrated, rest',
            isEmergency: severity === 'severe'
        };
    }
    
    // Default response
    return {
        conditions: isHindi ? 
            ['सामान्य बीमारी', 'वायरल संक्रमण'] :
            ['General Illness', 'Viral Infection'],
        specialist: isHindi ? 'सामान्य चिकित्सक' : 'General Physician',
        homeCare: isHindi ? 
            'आराम करें, पर्याप्त पानी पिएं, स्वस्थ आहार लें' :
            'Rest, stay hydrated, eat healthy',
        isEmergency: severity === 'severe'
    };
}

// Parse Hugging Face response
function parseHuggingFaceResponse(data, lang, originalPrompt) {
    try {
        let responseText = '';
        
        if (Array.isArray(data) && data.length > 0) {
            responseText = data[0].generated_text || '';
        } else if (data.generated_text) {
            responseText = data.generated_text;
        }
        
        if (!responseText) {
            return getFallbackResponse('', '', '', lang);
        }
        
        // Simple parsing - split by common medical terms
        const lines = responseText.split('\n').filter(line => line.trim());
        
        return {
            conditions: lines.slice(0, 3).filter(line => line.trim()),
            specialist: lines.find(line => line.toLowerCase().includes('specialist') || line.toLowerCase().includes('doctor')) || 'General Physician',
            homeCare: lines.slice(-3).join('\n') || 'Please consult with a healthcare professional',
            isEmergency: responseText.toLowerCase().includes('emergency') || responseText.toLowerCase().includes('urgent')
        };
        
    } catch (error) {
        console.error('Error parsing response:', error);
        return getFallbackResponse('', '', '', lang);
    }
}
function parseGeminiResponse(data, lang) {
    try {
        // Extract text from OpenAI response
        const responseText = data.choices?.[0]?.message?.content || '';
        
        if (!responseText) {
            throw new Error('No response text received from API');
        }

        // Parse the response text to extract structured information
        const lines = responseText.split('\n').filter(line => line.trim());
        
        let conditions = [];
        let specialist = '';
        let homeCare = '';
        let isEmergency = false;

        let currentSection = '';
        
        for (const line of lines) {
            const lowerLine = line.toLowerCase();
            
            // Detect sections based on keywords
            if (lowerLine.includes('possible') || lowerLine.includes('condition') || 
                lowerLine.includes('संभावित') || lowerLine.includes('स्थिति')) {
                currentSection = 'conditions';
                continue;
            } else if (lowerLine.includes('specialist') || lowerLine.includes('doctor') ||
                      lowerLine.includes('विशेषज्ञ') || lowerLine.includes('डॉक्टर')) {
                currentSection = 'specialist';
                continue;
            } else if (lowerLine.includes('home care') || lowerLine.includes('advice') ||
                      lowerLine.includes('घरेलू') || lowerLine.includes('सलाह')) {
                currentSection = 'homecare';
                continue;
            } else if (lowerLine.includes('emergency') || lowerLine.includes('urgent') ||
                      lowerLine.includes('आपातकालीन') || lowerLine.includes('तत्काल')) {
                isEmergency = true;
                continue;
            }

            // Add content to appropriate section
            if (currentSection === 'conditions' && line.trim()) {
                // Extract conditions (usually bullet points or numbered lists)
                if (line.includes('•') || line.includes('-') || line.includes('*') || 
                    /^\d+\./.test(line.trim())) {
                    conditions.push(line.replace(/^[•\-\*\d+\.\s]+/, '').trim());
                }
            } else if (currentSection === 'specialist' && line.trim()) {
                specialist += line.trim() + ' ';
            } else if (currentSection === 'homecare' && line.trim()) {
                homeCare += line.trim() + '\n';
            }
        }

        // Fallback: if no structured data found, use the raw response
        if (conditions.length === 0 && !specialist && !homeCare) {
            // Split response into sections for display
            const sections = responseText.split(/\n\s*\n/);
            conditions = sections.slice(0, 2).map(s => s.trim()).filter(s => s);
            specialist = sections[2] || 'General Physician';
            homeCare = sections.slice(3).join('\n') || 'Please consult with a healthcare professional for proper diagnosis and treatment.';
        }

        return {
            conditions: conditions.length > 0 ? conditions : ['Please consult a healthcare professional for proper diagnosis'],
            specialist: specialist.trim() || 'General Physician',
            homeCare: homeCare.trim() || 'Please consult with a healthcare professional for proper diagnosis and treatment.',
            isEmergency: isEmergency
        };
    } catch (error) {
        console.error('Error parsing OpenAI response:', error);
        return {
            conditions: ['Error parsing response. Please try again.'],
            specialist: 'General Physician',
            homeCare: 'Please consult with a healthcare professional.',
            isEmergency: false
        };
    }
}

// Text-to-speech functionality with language support
function speakText(text, lang = currentLang) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang === 'en' ? 'en-US' : 
                        lang === 'hi' ? 'hi-IN' : 'bn-IN';
        speechSynthesis.speak(utterance);
    } else {
        console.warn('Text-to-speech not supported');
    }
}

// Setup speak results button
document.addEventListener('DOMContentLoaded', () => {
    const speakBtn = document.getElementById('speakResults');
    if (speakBtn) {
        speakBtn.addEventListener('click', () => {
            const resultsText = [
                ...Array.from(document.querySelectorAll('#possible-conditions li')).map(li => li.textContent),
                document.querySelector('#recommended-specialist').textContent,
                document.querySelector('#home-care').textContent
            ].join('. ');
            
            speakText(resultsText);
        });
    }
});
// Text-to-speech functionality
function speakText(text, lang = currentLang) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang === 'en' ? 'en-US' : 
                        lang === 'hi' ? 'hi-IN' : 'bn-IN';
        speechSynthesis.speak(utterance);
    }
}
// Symptom Checker Functionality - WORKING VERSION
if (document.getElementById('symptom-form')) {
    const symptomForm = document.getElementById('symptom-form');
    const resultsContainer = document.getElementById('results');
    const possibleConditionsList = document.getElementById('possible-conditions');
    const recommendedSpecialist = document.getElementById('recommended-specialist');
    const homeCare = document.getElementById('home-care');
    const emergencyWarning = document.getElementById('emergency-warning');
    const resultContent = document.querySelector('.result-content');

    symptomForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Show loading state
        resultsContainer.classList.remove('hidden');
        resultContent.classList.add('hidden');
        
        // Get form data
        const rawSymptoms = document.getElementById('symptoms').value;
        const symptoms = correctSymptomSpelling(rawSymptoms);
        const duration = document.getElementById('duration').value;
        const severity = document.getElementById('severity').value;
        
        // Show spelling correction if needed
        if (rawSymptoms !== symptoms) {
            showSpellingCorrection(rawSymptoms, symptoms);
        }
        
        console.log('Form submitted with:', { rawSymptoms, correctedSymptoms: symptoms, duration, severity, currentLang });
        
        try {
            // Call OpenAI API
            const response = await analyzeSymptomsWithGemini(symptoms, duration, severity, currentLang);
            console.log('API Response received:', response);
            
            // Hide loading and show results
            document.querySelector('.loading-animation').classList.add('hidden');
            resultContent.classList.remove('hidden');
            
            // Display results
            displayResults(response);
            
        } catch (error) {
            console.error('API Error:', error);
            document.querySelector('.loading-animation').classList.add('hidden');
            resultContent.classList.remove('hidden');
            possibleConditionsList.innerHTML = `<li>Error: ${error.message}</li>`;
        }
    });


    function displayResults(response) {
        // Clear previous results
        possibleConditionsList.innerHTML = '';
        recommendedSpecialist.innerHTML = '';
        homeCare.innerHTML = '';
        emergencyWarning.classList.add('hidden');
        
        // Populate possible conditions
        response.conditions.forEach(condition => {
            const li = document.createElement('li');
            li.textContent = condition;
            possibleConditionsList.appendChild(li);
        });
        
        // Add specialist recommendation
        recommendedSpecialist.innerHTML = `<p>${response.specialist}</p>`;
        
        // Add home care advice
        homeCare.innerHTML = response.homeCare;
        
        // Show emergency warning if needed
        if (response.isEmergency) {
            emergencyWarning.classList.remove('hidden');
        }
        
        // Add nearby doctors section
        addNearbyDoctorsSection(response.specialist);
        
        // Scroll to results
        resultsContainer.scrollIntoView({ behavior: 'smooth' });
    }

    function addNearbyDoctorsSection(specialist) {
        // Check if nearby doctors section already exists
        let nearbyDoctorsSection = document.getElementById('nearby-doctors-section');
        
        if (!nearbyDoctorsSection) {
            // Create nearby doctors section
            nearbyDoctorsSection = document.createElement('div');
            nearbyDoctorsSection.id = 'nearby-doctors-section';
            nearbyDoctorsSection.innerHTML = '<nearby-doctors></nearby-doctors>';
            
            // Insert after the results container
            const resultsContainer = document.getElementById('results');
            resultsContainer.parentNode.insertBefore(nearbyDoctorsSection, resultsContainer.nextSibling);
        }
        
        // Filter doctors by specialty
        const nearbyDoctors = document.querySelector('nearby-doctors');
        if (nearbyDoctors) {
            // Extract specialty from specialist recommendation
            const specialty = extractSpecialty(specialist);
            nearbyDoctors.filterBySpecialty(specialty);
        }
    }

    function extractSpecialty(specialistText) {
        const text = specialistText.toLowerCase();
        
        if (text.includes('cardiologist') || text.includes('heart')) {
            return 'Cardiologist';
        } else if (text.includes('neurologist') || text.includes('brain')) {
            return 'Neurologist';
        } else if (text.includes('psychiatrist') || text.includes('mental')) {
            return 'Psychiatrist';
        } else if (text.includes('gastroenterologist') || text.includes('stomach')) {
            return 'Gastroenterologist';
        } else if (text.includes('pulmonologist') || text.includes('lung')) {
            return 'Pulmonologist';
        } else if (text.includes('ent') || text.includes('ear') || text.includes('nose') || text.includes('throat')) {
            return 'ENT Specialist';
        } else {
            return 'General Physician';
        }
    }

    function showSpellingCorrection(original, corrected) {
        // Create spelling correction notification
        const notification = document.createElement('div');
        notification.className = 'spelling-correction';
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #e3f2fd;
            border: 1px solid #2196f3;
            border-radius: 10px;
            padding: 1rem;
            max-width: 300px;
            z-index: 1000;
            box-shadow: 0 4px 15px rgba(0,0,0,0.1);
            animation: slideIn 0.3s ease;
        `;
        
        notification.innerHTML = `
            <div style="display: flex; align-items: center; margin-bottom: 0.5rem;">
                <i class="fas fa-spell-check" style="color: #2196f3; margin-right: 0.5rem;"></i>
                <strong style="color: #1976d2;">Spelling Correction</strong>
            </div>
            <div style="font-size: 0.9rem; color: #333;">
                <div style="margin-bottom: 0.3rem;">
                    <span style="color: #666;">Original:</span> "${original}"
                </div>
                <div>
                    <span style="color: #4CAF50;">Corrected:</span> "${corrected}"
                </div>
            </div>
            <button onclick="this.parentElement.remove()" style="
                position: absolute;
                top: 0.5rem;
                right: 0.5rem;
                background: none;
                border: none;
                color: #999;
                cursor: pointer;
                font-size: 1.2rem;
            ">&times;</button>
        `;
        
        // Add CSS animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(notification);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    function storeInHealthLogs(symptoms, analysis) {
        // In a real implementation, this would save to a database
        console.log('Storing in HealthLogs:', {
            symptoms,
            analysis,
            timestamp: new Date().toISOString()
        });
    }
}