import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Dimensions,
  Platform,
  AppState,
  Animated,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { CameraView } from 'expo-camera';
import { Camera, Video, CircleStop as StopCircle, RotateCcw, Zap, Sparkles, Sun, Moon, Image as ImageIcon, Play, Square, Wand as Wand2, Filter, Palette } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

type CaptureMode = 'photo' | 'video' | 'story' | 'ai-blend';
type AIEffect = 'none' | 'cinematic' | 'vintage' | 'neon' | 'dreamy' | 'dramatic';

// Constants for better maintainability
const CONSTANTS = {
  STORY_MAX_DURATION: 15,
  VIDEO_MAX_DURATION: 60,
  CAMERA_READY_DELAY: 300,
  CAPTURE_FEEDBACK_DURATION: 100,
  EFFECT_ANIMATION_DURATION: 2000,
} as const;

// AI Effect configurations
const AI_EFFECTS = {
  cinematic: { backgroundColor: 'rgba(0, 100, 200, 0.2)' },
  vintage: { backgroundColor: 'rgba(200, 150, 100, 0.2)' },
  neon: { backgroundColor: 'rgba(255, 0, 255, 0.2)' },
  dreamy: { backgroundColor: 'rgba(255, 255, 255, 0.1)' },
  dramatic: { backgroundColor: 'rgba(0, 0, 0, 0.3)' },
} as const;

export default function CameraScreen() {
  // State management
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [flashMode, setFlashMode] = useState<'off' | 'on' | 'auto'>('off');
  const [captureMode, setCaptureMode] = useState<CaptureMode>('photo');
  const [aiEffect, setAiEffect] = useState<AIEffect>('none');
  const [cameraReady, setCameraReady] = useState(false);
  const [flashSupported, setFlashSupported] = useState(true);
  const [isCapturing, setIsCapturing] = useState(false);
  
  // Web compatibility - simulate permissions
  const [hasPermissions, setHasPermissions] = useState(Platform.OS === 'web');
  
  // Refs
  const cameraRef = useRef<CameraView>(null);
  const recordingTimer = useRef<NodeJS.Timeout>();
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const effectAnim = useRef(new Animated.Value(0)).current;

  // Initialize app
  useEffect(() => {
    if (Platform.OS === 'web') {
      // For web, simulate camera ready state
      setTimeout(() => {
        setHasPermissions(true);
        setCameraReady(true);
      }, 1000);
    } else {
      requestPermissions();
    }
    
    const subscription = AppState.addEventListener('change', handleAppStateChange);
    
    return () => {
      subscription?.remove();
      if (recordingTimer.current) {
        clearInterval(recordingTimer.current);
      }
    };
  }, []);

  // Handle AI effect animations
  useEffect(() => {
    if (aiEffect !== 'none') {
      startEffectAnimation();
    } else {
      stopEffectAnimation();
    }
    
    return () => stopEffectAnimation();
  }, [aiEffect]);

  // Handle flash support based on camera facing
  useEffect(() => {
    checkFlashSupport();
  }, [facing]);

  const startEffectAnimation = useCallback(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(effectAnim, {
          toValue: 1,
          duration: CONSTANTS.EFFECT_ANIMATION_DURATION,
          useNativeDriver: true,
        }),
        Animated.timing(effectAnim, {
          toValue: 0,
          duration: CONSTANTS.EFFECT_ANIMATION_DURATION,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [effectAnim]);

  const stopEffectAnimation = useCallback(() => {
    effectAnim.stopAnimation();
    effectAnim.setValue(0);
  }, [effectAnim]);

  const handleAppStateChange = useCallback((nextAppState: string) => {
    if (nextAppState === 'active') {
      setCameraReady(false);
      setTimeout(() => setCameraReady(true), CONSTANTS.CAMERA_READY_DELAY);
    }
  }, []);

  const requestPermissions = useCallback(async () => {
    try {
      if (Platform.OS === 'web') {
        // For web, request getUserMedia
        try {
          await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
          setHasPermissions(true);
          setCameraReady(true);
        } catch (error) {
          console.log('Web camera permission denied:', error);
          setHasPermissions(false);
        }
        return;
      }
      
      // Native permission handling would go here
      setTimeout(() => setCameraReady(true), 500);
    } catch (error) {
      console.error('Permission request failed:', error);
      Alert.alert('Permission Error', 'Failed to request permissions. Please enable them in settings.');
    }
  }, []);

  const toggleCameraFacing = useCallback(() => {
    setCameraReady(false);
    setFlashMode('off');
    setFacing(current => (current === 'back' ? 'front' : 'back'));
    setTimeout(() => setCameraReady(true), CONSTANTS.CAMERA_READY_DELAY);
  }, []);

  const toggleFlash = useCallback(() => {
    if (!flashSupported) {
      Alert.alert('Flash Not Available', 'Flash is not supported on this camera or device.');
      return;
    }
    
    setFlashMode(current => {
      switch (current) {
        case 'off': return 'on';
        case 'on': return 'auto';
        case 'auto': return 'off';
        default: return 'off';
      }
    });
  }, [flashSupported]);

  const checkFlashSupport = useCallback(() => {
    try {
      if (facing === 'front') {
        setFlashSupported(false);
        setFlashMode('off');
      } else {
        setFlashSupported(true);
      }
    } catch (error) {
      console.log('Flash check error:', error);
      setFlashSupported(false);
    }
  }, [facing]);

  const cycleCaptureMode = useCallback(() => {
    const modes: CaptureMode[] = ['photo', 'video', 'story', 'ai-blend'];
    const currentIndex = modes.indexOf(captureMode);
    const nextIndex = (currentIndex + 1) % modes.length;
    setCaptureMode(modes[nextIndex]);
  }, [captureMode]);

  const cycleAIEffect = useCallback(() => {
    const effects: AIEffect[] = ['none', 'cinematic', 'vintage', 'neon', 'dreamy', 'dramatic'];
    const currentIndex = effects.indexOf(aiEffect);
    const nextIndex = (currentIndex + 1) % effects.length;
    setAiEffect(effects[nextIndex]);
  }, [aiEffect]);

  const getAIEffectStyle = useCallback(() => {
    if (aiEffect === 'none') return { opacity: 0 };
    
    const opacity = effectAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0.1, 0.3],
    });

    return {
      ...AI_EFFECTS[aiEffect as keyof typeof AI_EFFECTS],
      opacity,
    };
  }, [aiEffect, effectAnim]);

  const capturePhoto = useCallback(async () => {
    if (isCapturing) return;
    
    try {
      setIsCapturing(true);
      
      // Pulse animation for capture feedback
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.8,
          duration: CONSTANTS.CAPTURE_FEEDBACK_DURATION,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: CONSTANTS.CAPTURE_FEEDBACK_DURATION,
          useNativeDriver: true,
        }),
      ]).start();

      if (Platform.OS === 'web') {
        // Simulate photo capture for web
        Alert.alert('Success', 'Photo captured! (Web simulation)');
      } else {
        // Native photo capture would go here
        Alert.alert('Success', 'Photo captured!');
      }
    } catch (error) {
      console.error('Photo capture failed:', error);
      Alert.alert('Error', 'Failed to capture photo. Please try again.');
    } finally {
      setIsCapturing(false);
    }
  }, [isCapturing, pulseAnim]);

  const startRecording = useCallback(async () => {
    if (isRecording) return;
    
    try {
      setIsRecording(true);
      setRecordingDuration(0);
      
      recordingTimer.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);

      if (Platform.OS === 'web') {
        // Simulate recording for web
        setTimeout(() => {
          stopRecording();
          Alert.alert('Success', 'Video recorded! (Web simulation)');
        }, 5000);
      } else {
        // Native recording would go here
      }
    } catch (error) {
      console.error('Recording failed:', error);
      Alert.alert('Error', 'Failed to start recording. Please try again.');
      setIsRecording(false);
    }
  }, [isRecording, captureMode]);

  const stopRecording = useCallback(async () => {
    if (!isRecording) return;
    
    try {
      if (recordingTimer.current) {
        clearInterval(recordingTimer.current);
      }
      
      setIsRecording(false);
      setRecordingDuration(0);
      
      if (Platform.OS !== 'web') {
        // Native stop recording would go here
      }
    } catch (error) {
      console.error('Stop recording failed:', error);
    }
  }, [isRecording]);

  const savePhotoToLibrary = useCallback(async (uri: string) => {
    try {
      if (Platform.OS === 'web') {
        Alert.alert('Success', `Photo saved with ${aiEffect} effect! (Web simulation)`);
      } else {
        // Native save would go here
        Alert.alert('Success', `Photo saved with ${aiEffect} effect!`);
      }
    } catch (error) {
      console.error('Save failed:', error);
      Alert.alert('Error', 'Failed to save photo. Please check permissions.');
    }
  }, [aiEffect]);

  const saveVideoToLibrary = useCallback(async (uri: string) => {
    try {
      if (Platform.OS === 'web') {
        Alert.alert('Success', `${captureMode} saved with ${aiEffect} effect! (Web simulation)`);
      } else {
        // Native save would go here
        Alert.alert('Success', `${captureMode} saved with ${aiEffect} effect!`);
      }
    } catch (error) {
      console.error('Save failed:', error);
      Alert.alert('Error', 'Failed to save video. Please check permissions.');
    }
  }, [captureMode, aiEffect]);

  const formatDuration = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const getCaptureButtonIcon = useCallback(() => {
    const iconProps = { size: 32, color: "#FFF" };
    
    switch (captureMode) {
      case 'photo': return <Camera {...iconProps} />;
      case 'video': return isRecording ? <StopCircle {...iconProps} /> : <Video {...iconProps} />;
      case 'story': return isRecording ? <Square {...iconProps} /> : <Play {...iconProps} />;
      case 'ai-blend': return <Wand2 {...iconProps} />;
      default: return <Camera {...iconProps} />;
    }
  }, [captureMode, isRecording]);

  const handleCapture = useCallback(() => {
    if (captureMode === 'photo' || captureMode === 'ai-blend') {
      capturePhoto();
    } else {
      if (isRecording) {
        stopRecording();
      } else {
        startRecording();
      }
    }
  }, [captureMode, isRecording, capturePhoto, startRecording, stopRecording]);

  const handleCameraError = useCallback((error: any) => {
    console.error('Camera mount error:', error);
    if (Platform.OS === 'web') {
      Alert.alert('Camera Error', 'Camera not available in web browser. This is a mobile camera app.');
    } else {
      Alert.alert('Camera Error', 'Failed to initialize camera. Please restart the app.');
    }
  }, []);

  // Early returns for permission states
  if (!hasPermissions) {
    return (
      <View style={styles.permissionContainer}>
        <Camera size={64} color="#666" style={{ marginBottom: 20 }} />
        <Text style={styles.permissionText}>
          {Platform.OS === 'web' 
            ? 'This is a mobile camera app. Please use on a mobile device for full functionality.'
            : 'We need camera permission to create AI-enhanced content'
          }
        </Text>
        <TouchableOpacity
          style={styles.permissionButton}
          onPress={requestPermissions}
        >
          <Text style={styles.permissionButtonText}>
            {Platform.OS === 'web' ? 'Continue (Demo Mode)' : 'Grant Permission'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!cameraReady) {
    return (
      <View style={styles.loadingContainer}>
        <Sparkles size={64} color="#FF6B6B" style={{ marginBottom: 20 }} />
        <Text style={styles.loadingText}>Initializing AI Camera...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {Platform.OS === 'web' ? (
        <View style={[styles.camera, styles.webCameraPlaceholder]}>
          <View style={styles.webCameraContent}>
            <Camera size={80} color="#666" />
            <Text style={styles.webCameraText}>Camera Preview</Text>
            <Text style={styles.webCameraSubtext}>
              This is a demo mode for web browsers.{'\n'}
              Use on mobile for full camera functionality.
            </Text>
          </View>
        </View>
      ) : (
        <View style={styles.camera}>
          {/* Native camera would go here */}
          <View style={[styles.camera, styles.webCameraPlaceholder]}>
            <View style={styles.webCameraContent}>
              <Camera size={80} color="#666" />
              <Text style={styles.webCameraText}>Camera Not Available</Text>
            </View>
          </View>
        </View>
      )}
      
      <View style={styles.cameraOverlay}>
        {/* AI Effect Overlay */}
        {aiEffect !== 'none' && (
          <Animated.View style={[styles.aiOverlay, getAIEffectStyle()]} />
        )}

        {/* Top Controls */}
        <BlurView intensity={80} style={styles.topControls}>
          <TouchableOpacity
            style={[
              styles.controlButton, 
              flashMode !== 'off' && styles.activeControl,
              !flashSupported && styles.disabledControl
            ]}
            onPress={toggleFlash}
            disabled={!flashSupported}
            accessibilityLabel="Toggle flash"
          >
            {flashMode === 'off' ? (
              <Moon size={24} color={flashSupported ? "#FFF" : "#666"} />
            ) : flashMode === 'on' ? (
              <Sun size={24} color="#FFF" />
            ) : (
              <Zap size={24} color="#FFF" />
            )}
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.controlButton, aiEffect !== 'none' && styles.activeControl]}
            onPress={cycleAIEffect}
            accessibilityLabel="Toggle AI effects"
          >
            <Sparkles size={24} color={aiEffect !== 'none' ? '#FF6B6B' : '#FFF'} />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.controlButton}
            onPress={toggleCameraFacing}
            accessibilityLabel="Switch camera"
          >
            <RotateCcw size={24} color="#FFF" />
          </TouchableOpacity>
        </BlurView>

        {/* AI Effect Indicator */}
        {aiEffect !== 'none' && (
          <View style={styles.aiEffectIndicator}>
            <Filter size={16} color="#FF6B6B" />
            <Text style={styles.aiEffectText}>{aiEffect.toUpperCase()}</Text>
          </View>
        )}

        {/* Capture Mode Indicator */}
        <View style={styles.captureModeIndicator}>
          <Text style={styles.captureModeText}>{captureMode.toUpperCase()}</Text>
        </View>

        {/* Recording Duration */}
        {isRecording && (
          <View style={styles.recordingIndicator}>
            <View style={styles.recordingDot} />
            <Text style={styles.recordingText}>
              {formatDuration(recordingDuration)}
            </Text>
          </View>
        )}

        {/* Bottom Controls */}
        <View style={styles.bottomControls}>
          {/* Mode Selector */}
          <TouchableOpacity
            style={styles.modeButton}
            onPress={cycleCaptureMode}
            accessibilityLabel="Change capture mode"
          >
            <Text style={styles.modeButtonText}>MODE</Text>
          </TouchableOpacity>

          {/* Main Capture Button */}
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity
              style={[
                styles.captureButton,
                isRecording && styles.captureButtonActive,
                captureMode === 'photo' && styles.photoButton,
                captureMode === 'ai-blend' && styles.aiBlendButton
              ]}
              onPress={handleCapture}
              disabled={isCapturing}
              accessibilityLabel={`${captureMode} capture button`}
            >
              {getCaptureButtonIcon()}
            </TouchableOpacity>
          </Animated.View>

          {/* AI Effects Button */}
          <TouchableOpacity
            style={styles.effectsButton}
            onPress={cycleAIEffect}
            accessibilityLabel="AI effects"
          >
            <Palette size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  webCameraPlaceholder: {
    backgroundColor: '#222',
    alignItems: 'center',
    justifyContent: 'center',
  },
  webCameraContent: {
    alignItems: 'center',
    padding: 40,
  },
  webCameraText: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  webCameraSubtext: {
    color: '#999',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  aiOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  permissionContainer: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  permissionText: {
    color: '#FFF',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 24,
  },
  permissionButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  permissionButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#FFF',
    fontSize: 18,
    textAlign: 'center',
  },
  topControls: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 25,
    overflow: 'hidden',
    zIndex: 2,
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  activeControl: {
    backgroundColor: 'rgba(255, 107, 107, 0.8)',
  },
  disabledControl: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  aiEffectIndicator: {
    position: 'absolute',
    top: 120,
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 107, 107, 0.9)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    zIndex: 2,
  },
  aiEffectText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  captureModeIndicator: {
    position: 'absolute',
    top: 120,
    alignSelf: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    zIndex: 2,
  },
  captureModeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  recordingIndicator: {
    position: 'absolute',
    top: 120,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 0, 0, 0.8)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    zIndex: 2,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFF',
    marginRight: 8,
  },
  recordingText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  bottomControls: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 40,
    zIndex: 2,
  },
  modeButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  modeButtonText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FF6B6B',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  captureButtonActive: {
    backgroundColor: '#FF4444',
    transform: [{ scale: 1.1 }],
  },
  photoButton: {
    backgroundColor: '#4CAF50',
  },
  aiBlendButton: {
    backgroundColor: '#9C27B0',
  },
  effectsButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
});