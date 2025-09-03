import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider as PaperProvider, DefaultTheme } from 'react-native-paper';
import AppNavigator from './src/navigation/AppNavigator';
import { StatusBar } from 'expo-status-bar';
import { LanguageProvider } from './src/localization/LanguageContext';
import { AuthProvider } from './src/contexts/AuthContext';
import { OnboardingProvider } from './src/contexts/OnboardingContext';

// Define app theme based on brand colors
const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#403D39',
    accent: '#EB5E28',
    background: '#FFFCF2',
    surface: '#FFFCF2',
    text: '#403D39',
  },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <AuthProvider>
          <OnboardingProvider>
            <PaperProvider theme={theme}>
              <StatusBar style="dark" backgroundColor="#FFFCF2" />
              <AppNavigator />
            </PaperProvider>
          </OnboardingProvider>
        </AuthProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}