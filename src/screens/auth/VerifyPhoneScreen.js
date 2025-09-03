import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { TextInput, Button, Text, HelperText } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../contexts/AuthContext';
import Logo from '../../components/Logo';
import { useLanguage } from '../../localization/LanguageContext';

const VerifyPhoneScreen = ({ route, navigation }) => {
  const { t } = useLanguage();
  const { verifyPhone, resendVerification, loading } = useAuth();
  const { phoneNumber, verificationCode: initialCode } = route.params || {};
  
  const [verificationCode, setVerificationCode] = useState('');
  const [error, setError] = useState('');
  const [resendDisabled, setResendDisabled] = useState(true);
  const [countdown, setCountdown] = useState(60);

  useEffect(() => {
    // Pre-fill verification code in development mode for easier testing
    if (__DEV__ && initialCode) {
      setVerificationCode(initialCode);
    }

    // Set up countdown for resend button
    const timer = setInterval(() => {
      setCountdown((prevCountdown) => {
        if (prevCountdown <= 1) {
          clearInterval(timer);
          setResendDisabled(false);
          return 0;
        }
        return prevCountdown - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [initialCode]);

  const handleVerify = async () => {
    if (!verificationCode.trim()) {
      setError(t('verification_code_required'));
      return;
    }

    const result = await verifyPhone({
      phoneNumber,
      verificationCode: verificationCode.trim()
    });

    if (result.success) {
      // Navigate to home screen or onboarding
      // The AuthContext will handle updating the authentication state
    } else {
      setError(result.error);
    }
  };

  const handleResendCode = async () => {
    const result = await resendVerification(phoneNumber);
    
    if (result.success) {
      // Reset countdown and disable resend button
      setCountdown(60);
      setResendDisabled(true);
      
      // Pre-fill verification code in development mode
      if (__DEV__ && result.verificationCode) {
        setVerificationCode(result.verificationCode);
      }
    } else {
      setError(result.error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <Logo width={150} />
        </View>
        
        <Text style={styles.title}>{t('verify_phone')}</Text>
        
        <Text style={styles.description}>
          {t('verification_code_sent')} {phoneNumber}
        </Text>
        
        <TextInput
          label={t('verification_code')}
          value={verificationCode}
          onChangeText={setVerificationCode}
          keyboardType="number-pad"
          style={styles.input}
          error={!!error}
          maxLength={6}
        />
        {error ? <HelperText type="error">{error}</HelperText> : null}
        
        <Button
          mode="contained"
          onPress={handleVerify}
          style={styles.verifyButton}
          loading={loading}
          disabled={loading}
        >
          {t('verify')}
        </Button>
        
        <View style={styles.resendContainer}>
          <Text>{t('didnt_receive_code')} </Text>
          <TouchableOpacity 
            onPress={handleResendCode} 
            disabled={resendDisabled || loading}
          >
            <Text style={[
              styles.resendLink,
              (resendDisabled || loading) && styles.disabledText
            ]}>
              {resendDisabled ? `${t('resend')} (${countdown})` : t('resend')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFCF2',
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#403D39',
    textAlign: 'center',
  },
  description: {
    textAlign: 'center',
    marginBottom: 30,
    color: '#403D39',
  },
  input: {
    marginBottom: 20,
    backgroundColor: 'transparent',
    fontSize: 18,
    letterSpacing: 8,
  },
  verifyButton: {
    marginBottom: 20,
    backgroundColor: '#403D39',
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resendLink: {
    color: '#EB5E28',
    fontWeight: 'bold',
  },
  disabledText: {
    color: '#8A817C',
  },
});

export default VerifyPhoneScreen;
