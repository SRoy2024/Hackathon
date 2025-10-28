import React, { createContext, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [currentLang, setCurrentLang] = useState('en');
  const [translations, setTranslations] = useState({});
  const location = useLocation();

  // Load language preference from localStorage or default to English
  useEffect(() => {
    const savedLang = localStorage.getItem('healiaLang') || 'en';
    setCurrentLang(savedLang);
    loadTranslations(savedLang);
  }, []);

  // ---------------------------
  // 🧠 Load translations (from cache or MyMemory)
  // ---------------------------
  const loadTranslations = async (lang) => {
    const cachedTranslations = localStorage.getItem(`translations_${lang}`);
    if (cachedTranslations) {
      setTranslations(JSON.parse(cachedTranslations));
      return;
    }

    // If no cached translations exist, start fresh
    setTranslations({});
  };

  // ---------------------------
  // 🌍 Translate text using MyMemory API
  // ---------------------------
  const translateText = async (text, lang) => {
    if (!text || lang === 'en') return text; // English is default, skip API call
    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${lang}`;
      const response = await fetch(url);
      const data = await response.json();
      const translated = data?.responseData?.translatedText || text;
      return translated;
    } catch (error) {
      console.error('Translation API error:', error);
      return text;
    }
  };

  // ---------------------------
  // 🌐 Change Language Handler
  // ---------------------------
  const changeLanguage = async (lang) => {
    setCurrentLang(lang);
    localStorage.setItem('healiaLang', lang);
    await loadTranslations(lang);

    // Optional: sync preference to backend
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
  };

  // ---------------------------
  // 🔤 Translator Function `t()`
  // - Returns cached translation or fetches from API if missing
  // ---------------------------
  const t = async (key) => {
    // If cached, return directly
    if (translations[key]) return translations[key];
    // Else fetch translation from API and cache
    const translated = await translateText(key, currentLang);
    setTranslations((prev) => {
      const updated = { ...prev, [key]: translated };
      localStorage.setItem(`translations_${currentLang}`, JSON.stringify(updated));
      return updated;
    });
    return translated;
  };

  // ---------------------------
  // 🗣️ Speech Support
  // ---------------------------
  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang =
        currentLang === 'en' ? 'en-IN' :
        currentLang === 'hi' ? 'hi-IN' :
        currentLang === 'bn' ? 'bn-IN' :
        'en-IN';
      speechSynthesis.speak(utterance);
    }
  };

  const recognizeSpeech = () => {
    return new Promise((resolve, reject) => {
      const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
      recognition.lang =
        currentLang === 'en' ? 'en-IN' :
        currentLang === 'hi' ? 'hi-IN' :
        currentLang === 'bn' ? 'bn-IN' :
        'en-IN';
      recognition.onresult = (event) => {
        resolve(event.results[0][0].transcript);
      };
      recognition.onerror = (event) => {
        reject(event.error);
      };
      recognition.start();
    });
  };

  return (
    <LanguageContext.Provider
      value={{
        currentLang,
        changeLanguage,
        t,
        speakText,
        recognizeSpeech,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
