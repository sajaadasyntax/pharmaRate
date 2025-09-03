import React from 'react';
import logger from '../utils/logger';

/**
 * A simple navigation logger component that listens to navigation state changes
 * This component is designed to avoid using hooks that might be problematic
 */
class NavigationLogger extends React.Component {
  // Reference to track current screen
  currentScreen = null;
  
  // Component mounted
  componentDidMount() {
    // Delay subscription to ensure navigation is ready
    this.timer = setTimeout(() => {
      this.subscribe();
    }, 1000);
  }
  
  // Component unmounted
  componentWillUnmount() {
    if (this.timer) clearTimeout(this.timer);
    this.unsubscribe();
  }
  
  // Subscribe to navigation state changes
  subscribe = () => {
    if (global.navigation && !this.unsubscribeListener) {
      this.unsubscribeListener = global.navigation.addListener('state', this.handleNavigationStateChange);
    }
  }
  
  // Unsubscribe from navigation state changes
  unsubscribe = () => {
    if (this.unsubscribeListener) {
      this.unsubscribeListener();
      this.unsubscribeListener = null;
    }
  }
  
  // Handle navigation state changes
  handleNavigationStateChange = () => {
    try {
      if (!global.navigation) return;
      
      const state = global.navigation.getRootState();
      if (!state || !state.routes || !state.routes.length) return;
      
      const currentRoute = state.routes[state.index];
      const currentScreen = currentRoute?.name;
      
      if (currentScreen && currentScreen !== this.currentScreen) {
        logger.logNavigation('navigation_change', currentScreen);
        this.currentScreen = currentScreen;
      }
    } catch (error) {
      // Silently handle errors
      console.log('Navigation logger error (ignored):', error.message);
    }
  }
  
  render() {
    return null; // This component doesn't render anything
  }
}

export default NavigationLogger;
