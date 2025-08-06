import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import SplashScreen from '@/components/SplashScreen';

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);
  useFrameworkReady();

  // Fallback to hide splash screen after maximum time
  useEffect(() => {
    const fallbackTimer = setTimeout(() => {
      setShowSplash(false);
    }, 5000); // 5 second maximum

    return () => clearTimeout(fallbackTimer);
  }, []);
  if (showSplash) {
    return (
      <SplashScreen
        onFinish={() => setShowSplash(false)}
        duration={2000}
        primaryColor="#FF6B6B"
        secondaryColor="#4ECDC4"
        appName="NipTuck"
        showLoadingIndicator={true}
      />
    );
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}
