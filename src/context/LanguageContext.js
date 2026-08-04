"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { translations } from "@/lib/translations";

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState("en");

  useEffect(() => {
    const savedLang = localStorage.getItem("language");
    if (savedLang === "en" || savedLang === "th") {
      setLanguageState(savedLang);
    } else {
      // Auto-detect browser language
      const browserLang = navigator.language.slice(0, 2);
      if (browserLang === "th") {
        setLanguageState("th");
      }
    }
  }, []);

  const setLanguage = (lang) => {
    if (lang === "en" || lang === "th") {
      setLanguageState(lang);
      localStorage.setItem("language", lang);
    }
  };

  const t = (key) => {
    return translations[language][key] || translations["en"][key] || key;
  };

  // Translate with dynamic parameters (e.g. replacing {name} with actual value)
  const tParam = (key, params = {}) => {
    let str = t(key);
    Object.entries(params).forEach(([k, v]) => {
      str = str.replace(`{${k}}`, v);
    });
    return str;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, tParam }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
