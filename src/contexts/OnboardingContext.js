import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const OnboardingContext = createContext({});

const ONBOARDING_COMPLETE_KEY = '@pharmaRate:onboardingComplete';

export const OnboardingProvider = ({ children }) => {
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      try {
        const status = await AsyncStorage.getItem(ONBOARDING_COMPLETE_KEY);
        setIsOnboardingComplete(status === 'true');
      } catch (error) {
        console.error('Error retrieving onboarding status:', error);
      } finally {
        setLoading(false);
      }
    };

    checkOnboardingStatus();
    
    // Safety timeout to prevent infinite loading state
    const timeout = setTimeout(() => {
      if (loading) {
        console.warn('Onboarding loading timeout triggered - forcing loading state to false');
        setLoading(false);
      }
    }, 3000); // 3 seconds timeout
    
    return () => clearTimeout(timeout);
  }, [loading]);

  const completeOnboarding = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_COMPLETE_KEY, 'true');
      setIsOnboardingComplete(true);
    } catch (error) {
      console.error('Error setting onboarding status:', error);
    }
  };

  const resetOnboarding = async () => {
    try {
      await AsyncStorage.removeItem(ONBOARDING_COMPLETE_KEY);
      setIsOnboardingComplete(false);
    } catch (error) {
      console.error('Error resetting onboarding status:', error);
    }
  };

  return (
    <OnboardingContext.Provider
      value={{
        isOnboardingComplete,
        loading,
        completeOnboarding,
        resetOnboarding,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
};

export const useOnboarding = () => useContext(OnboardingContext);

export default OnboardingContext;
