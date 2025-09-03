import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import { Text, ActivityIndicator } from 'react-native-paper';
import Logo from '../components/Logo';
import logger from '../utils/logger';

const SplashScreen = () => {
  // Animation values
  const logoScale = new Animated.Value(0.3);
  const opacity = new Animated.Value(0);
  const textOpacity = new Animated.Value(0);
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    // Logo animation
    Animated.sequence([
      // Fade in and scale up logo
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
          easing: Easing.easeOut,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 10,
          friction: 2,
          useNativeDriver: true,
        }),
      ]),
      // Fade in text after logo animation
      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 600,
        delay: 200,
        useNativeDriver: true,
      }),
    ]).start();
    
    // Safety timeout to prevent infinite loading
    const timeout = setTimeout(() => {
      logger.info('SplashScreen safety timeout triggered');
      setShowFallback(true);
    }, 5000); // 5 seconds timeout
    
    return () => clearTimeout(timeout);
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity,
            transform: [{ scale: logoScale }],
          },
        ]}
      >
        <Logo width={180} height={180} />
      </Animated.View>

      <Animated.View style={{ opacity: textOpacity }}>
        <Text style={styles.appName}>Tijarah</Text>
        <Text style={styles.tagline}>Smart Invoice Management</Text>
        
        {showFallback && (
          <View style={styles.fallbackContainer}>
            <ActivityIndicator size="large" color="#403D39" style={styles.spinner} />
            <Text style={styles.fallbackText}>
              Loading is taking longer than expected...
            </Text>
          </View>
        )}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFCF2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#403D39',
    textAlign: 'center',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    color: '#8A817C',
    textAlign: 'center',
  },
  fallbackContainer: {
    marginTop: 40,
    alignItems: 'center',
  },
  spinner: {
    marginBottom: 16,
  },
  fallbackText: {
    fontSize: 14,
    color: '#8A817C',
    textAlign: 'center',
  },
});

export default SplashScreen;
