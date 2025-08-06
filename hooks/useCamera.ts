import { useState, useRef, useCallback } from 'react';
import { CameraType, FlashMode } from 'expo-camera';
import { Alert } from 'react-native';
import * as MediaLibrary from 'expo-media-library';

export type CaptureMode = 'photo' | 'video' | 'story' | 'ai-blend';
export type AIEffect = 'none' | 'cinematic' | 'vintage' | 'neon' | 'dreamy' | 'dramatic';

const STORY_MAX_DURATION = 15;
const VIDEO_MAX_DURATION = 60;

export function useCamera() {
  const [facing, setFacing] = useState<CameraType>('back');
  const [flashMode, setFlashMode] = useState<FlashMode>('off');
  const [captureMode, setCaptureMode] = useState<CaptureMode>('photo');
  const [aiEffect, setAiEffect] = useState<AIEffect>('none');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [flashSupported, setFlashSupported] = useState(true);
  const [isCapturing, setIsCapturing] = useState(false);
  
  const recordingTimer = useRef<NodeJS.Timeout>();

  const toggleCameraFacing = useCallback(() => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
    setFlashMode('off'); // Reset flash when switching cameras
  }, []);

  const toggleFlash = useCallback(() => {
    if (!flashSupported) {
      Alert.alert('Flash Not Available', 'Flash is not supported on this camera.');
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

  const startRecordingTimer = useCallback(() => {
    setRecordingDuration(0);
    recordingTimer.current = setInterval(() => {
      setRecordingDuration(prev => prev + 1);
    }, 1000);
  }, []);

  const stopRecordingTimer = useCallback(() => {
    if (recordingTimer.current) {
      clearInterval(recordingTimer.current);
      recordingTimer.current = undefined;
    }
    setRecordingDuration(0);
  }, []);

  const saveToLibrary = useCallback(async (uri: string, type: 'photo' | 'video') => {
    try {
      const asset = await MediaLibrary.createAssetAsync(uri);
      await MediaLibrary.createAlbumAsync('NipTuck Camera', asset, false);
      
      const effectText = aiEffect !== 'none' ? ` with ${aiEffect} effect` : '';
      Alert.alert('Success', `${type} saved${effectText}!`);
    } catch (error) {
      console.error('Save failed:', error);
      Alert.alert('Error', `Failed to save ${type}. Please check permissions.`);
    }
  }, [aiEffect]);

  const getRecordingConfig = useCallback(() => {
    const maxDuration = captureMode === 'story' ? STORY_MAX_DURATION : VIDEO_MAX_DURATION;
    const quality = captureMode === 'story' ? '720p' : '4k';
    
    return { maxDuration, quality };
  }, [captureMode]);

  return {
    // State
    facing,
    flashMode,
    captureMode,
    aiEffect,
    isRecording,
    recordingDuration,
    flashSupported,
    isCapturing,
    
    // Setters
    setFacing,
    setFlashMode,
    setCaptureMode,
    setAiEffect,
    setIsRecording,
    setFlashSupported,
    setIsCapturing,
    
    // Actions
    toggleCameraFacing,
    toggleFlash,
    cycleCaptureMode,
    cycleAIEffect,
    startRecordingTimer,
    stopRecordingTimer,
    saveToLibrary,
    getRecordingConfig,
  };
}