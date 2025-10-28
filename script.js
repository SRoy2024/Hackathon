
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
    analyze_symptoms: "Analyze Symptoms"
  },
  hi: {
    home: "होम",
    symptom_checker: "लक्षण जांच",
    prescription: "प्रिस्क्रिप््शन",
    health_records: "स्वास्थ्य रिकॉर्र्ड",
    about: "हमारे बारे में",
    login: "लॉगिन",
    analyze_symptoms: "लक्षणों का विश्लेषण करें"
  },
  bn: {
    home: "হোম",
    symptom_checker: "লক্ষণ পরীক্ষা",
    prescription: "প্রেসক্রিপশন",
    health_records: "স্বাস্থ্য রেকর্ড",
    about: "আমাদের সম্পর্কে",
    login: "লগইন",
    analyze_symptoms: "লক্ষণ বিশ্লেষণ করুন"
  }
};

// Initialize language from localStorage
let currentLang = localStorage.getItem('healiaLang') || 'en';
document.documentElement.lang = currentLang;

// Apply translations to all elements with data-i18n attribute
function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = translations[currentLang]?.[key] || key;
  });
}
// Update active language buttons
function updateLanguageButtons() {
  document.querySelectorAll('.language-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === currentLang);
  });
}

// Change language handler
function changeLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('healiaLang', lang);
  document.documentElement.lang = lang;
  applyTranslations();
  updateLanguageButtons();
  
  // Sync with backend if user is logged in
  if (localStorage.getItem('token')) {
    fetch('/api/user/language', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ language: lang })
    });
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
// Enhanced analyzeSymptomsWithGemini with language support
async function analyzeSymptomsWithGemini(symptoms, duration, severity, lang) {
const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': 'YOUR_API_KEY'
        },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: `Analyze these symptoms in ${currentLang}:\n\nSymptoms: ${symptoms}\nDuration: ${duration}\nSeverity: ${severity}\n\nProvide response in ${currentLang} with possible conditions, recommended specialist, and home care advice.`
                }]
            }]
        })
    });

    const data = await response.json();
    return parseGeminiResponse(data, currentLang);
}
function parseGeminiResponse(data, lang) {
    // Parse Gemini response based on language
    // Implementation depends on Gemini's output format
    return {
        conditions: data.possibleConditions,
        specialist: data.recommendedSpecialist,
        homeCare: data.homeCareAdvice,
        isEmergency: data.isEmergency
    };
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
// Symptom Checker Functionality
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
        const symptoms = document.getElementById('symptoms').value;
        const duration = document.getElementById('duration').value;
        const severity = document.getElementById('severity').value;
  try {
            // Call Gemini API with language detection
            const response = await analyzeSymptomsWithGemini(symptoms, duration, severity, currentLang);
// Hide loading and show results
            document.querySelector('.loading-animation').classList.add('hidden');
            resultContent.classList.remove('hidden');
            
            // Display results
            displayResults(response);
            
            // Store in HealthLogs (simulated)
            storeInHealthLogs(symptoms, response);
            
        } catch (error) {
            console.error('Error analyzing symptoms:', error);
            document.querySelector('.loading-animation').classList.add('hidden');
            resultContent.classList.remove('hidden');
            possibleConditionsList.innerHTML = '<li>Error analyzing symptoms. Please try again.</li>';
        }
    });

    async function analyzeSymptomsWithGemini(symptoms, duration, severity) {
        // In a real implementation, this would call the actual Gemini API
        // For demo purposes, we'll simulate the API response
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Mock response structure based on Gemini's expected output
        return {
            conditions: [
                "Viral Pharyngitis",
                "Strep Throat",
                "Allergic Rhinitis"
            ],
            specialist: "General Physician or ENT Specialist",
            homeCare: `
                <ul>
                    <li>Gargle with warm salt water 2-3 times daily</li>
                    <li>Stay hydrated with warm fluids like tea with honey</li>
                    <li>Use throat lozenges for pain relief</li>
                    <li>Get adequate rest</li>
                    <li>Consider over-the-counter pain relievers if needed</li>
                </ul>
            `,
            isEmergency: severity === 'severe'
        };
    }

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
        
        // Scroll to results
        resultsContainer.scrollIntoView({ behavior: 'smooth' });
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