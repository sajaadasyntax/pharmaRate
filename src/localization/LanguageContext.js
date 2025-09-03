import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { I18nManager } from 'react-native';
import { translations as translationsData } from './translations';

// Create language context
const LanguageContext = createContext();

// Storage key for language preference
const LANGUAGE_KEY = '@PharmaRate:language';

// Language provider component
export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('ar');
  const [isRTL, setIsRTL] = useState(true);
  const [translations, setTranslations] = useState(translationsData.ar || {});
  const [isLoading, setIsLoading] = useState(true);

  // Load saved language preference
  useEffect(() => {
    const loadLanguage = async () => {
      try {
        const savedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);
        if (savedLanguage) {
          changeLanguage(savedLanguage);
        } else {
          // Default to Arabic
          changeLanguage('ar');
        }
      } catch (error) {
        console.error('Error loading language preference:', error);
        changeLanguage('ar');
      } finally {
        setIsLoading(false);
      }
    };

    loadLanguage();
  }, []);

  // Change language function
  const changeLanguage = async (lang) => {
    try {
      // Save language preference
      await AsyncStorage.setItem(LANGUAGE_KEY, lang);
      
      // Update state
      setLanguage(lang);
      setTranslations(getTranslations(lang));
      
      // Set RTL for Arabic
      const isArabic = lang === 'ar';
      setIsRTL(isArabic);
      
      // Update RTL setting for the app
      if (I18nManager.isRTL !== isArabic) {
        // Note: In a real app, we would need to restart the app here
        // as changing RTL requires a reload
        I18nManager.forceRTL(isArabic);
        // In a real app: RNRestart.Restart();
      }
    } catch (error) {
      console.error('Error changing language:', error);
    }
  };

  // Get translations for a specific language
  const getTranslations = (lang) => {
    return translationsData[lang] || translationsData.en;
  };

  // Translate function (t)
  const t = (key, params = {}) => {
    const translation = translations[key];
    
    if (!translation) {
      return key;
    }
    
    // Replace parameters in the translation string
    if (Object.keys(params).length > 0) {
      return Object.keys(params).reduce((str, param) => {
        return str.replace(`{${param}}`, params[param]);
      }, translation);
    }
    
    return translation;
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        isRTL,
        translations,
        changeLanguage,
        t,
        isLoading
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

// Custom hook to use the language context
export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
