import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Sparkles } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

interface SplashScreenProps {
  onFinish: () => void;
  duration?: number;
  primaryColor?: string;
  secondaryColor?: string;
  appName?: string;
  showLoadingIndicator?: boolean;
}

export default function SplashScreen({
  onFinish,
  duration = 3000,
  primaryColor = '#FF6B6B',
  secondaryColor = '#4ECDC4',
  appName = 'NipTuck',
  showLoadingIndicator = true,
}: SplashScreenProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    // Start animations
    startAnimations();

    // Auto-dismiss after duration
    const timer = setTimeout(() => {
      exitAnimation();
    }, duration);

    // Fallback to ensure onFinish is called
    const fallbackTimer = setTimeout(() => {
      onFinish();
    }, duration + 1000);
    return () => {
      clearTimeout(timer);
      clearTimeout(fallbackTimer);
    };
  }, [duration]);

  const startAnimations = () => {
    // Fade in and scale up main content
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    // Start pulsing animation for icon
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Progress bar animation
    if (showLoadingIndicator) {
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: duration - 500,
        useNativeDriver: false,
      }).start();
    }
  };

  const exitAnimation = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onFinish();
    });
  };

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      
      {/* Gradient Background */}
      <LinearGradient
        colors={[
          `${primaryColor}15`,
          `${secondaryColor}10`,
          '#000000',
        ]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Main Content */}
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [
              { scale: scaleAnim },
              { translateY: slideAnim },
            ],
          },
        ]}
      >
        {/* App Icon */}
        <Animated.View
          style={[
            styles.iconContainer,
            {
              transform: [{ scale: pulseAnim }],
            },
          ]}
        >
          <View style={[styles.iconBackground, { backgroundColor: primaryColor }]}>
            <Sparkles size={60} color="#FFF" />
          </View>
        </Animated.View>

        {/* App Name */}
        <Text style={[styles.appName, { color: primaryColor }]}>
          {appName}
        </Text>

        {/* Tagline */}
        <Text style={styles.tagline}>
          AI-Powered Camera Experience
        </Text>

        {/* Loading Indicator */}
        {showLoadingIndicator && (
          <View style={styles.loadingContainer}>
            <View style={styles.progressBarBackground}>
              <Animated.View
                style={[
                  styles.progressBar,
                  {
                    width: progressWidth,
                    backgroundColor: primaryColor,
                  },
                ]}
              />
            </View>
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        )}
      </Animated.View>

      {/* Decorative Elements */}
      <View style={styles.decorativeElements}>
        <Animated.View
          style={[
            styles.floatingElement,
            styles.element1,
            {
              opacity: fadeAnim,
              transform: [
                {
                  rotate: fadeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', '360deg'],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={[styles.circle, { backgroundColor: `${primaryColor}20` }]} />
        </Animated.View>
        
        <Animated.View
          style={[
            styles.floatingElement,
            styles.element2,
            {
              opacity: fadeAnim,
              transform: [
                {
                  rotate: fadeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['360deg', '0deg'],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={[styles.circle, { backgroundColor: `${secondaryColor}15` }]} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  iconContainer: {
    marginBottom: 30,
  },
  iconBackground: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  appName: {
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
    letterSpacing: 2,
  },
  tagline: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginBottom: 60,
    fontWeight: '300',
  },
  loadingContainer: {
    alignItems: 'center',
    width: '100%',
  },
  progressBarBackground: {
    width: 200,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 15,
  },
  progressBar: {
    height: '100%',
    borderRadius: 2,
  },
  loadingText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '300',
  },
  decorativeElements: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: -1,
  },
  floatingElement: {
    position: 'absolute',
  },
  element1: {
    top: height * 0.15,
    right: width * 0.1,
  },
  element2: {
    bottom: height * 0.2,
    left: width * 0.15,
  },
  circle: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
});