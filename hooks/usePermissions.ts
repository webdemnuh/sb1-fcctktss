import { useEffect, useState, useCallback } from 'react';
import { useCameraPermissions } from 'expo-camera';
import { Audio } from 'expo-av';
import * as MediaLibrary from 'expo-media-library';
import { Alert } from 'react-native';

export interface PermissionState {
  camera: boolean;
  audio: boolean;
  mediaLibrary: boolean;
  allGranted: boolean;
}

export function usePermissions() {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [audioPermission, requestAudioPermission] = Audio.usePermissions();
  const [mediaLibraryPermission, requestMediaLibraryPermission] = MediaLibrary.usePermissions();
  
  const [permissionState, setPermissionState] = useState<PermissionState>({
    camera: false,
    audio: false,
    mediaLibrary: false,
    allGranted: false,
  });

  useEffect(() => {
    const camera = cameraPermission?.granted ?? false;
    const audio = audioPermission?.granted ?? false;
    const mediaLibrary = mediaLibraryPermission?.granted ?? false;
    const allGranted = camera && audio && mediaLibrary;

    setPermissionState({
      camera,
      audio,
      mediaLibrary,
      allGranted,
    });
  }, [
    cameraPermission?.granted,
    audioPermission?.granted,
    mediaLibraryPermission?.granted,
  ]);

  const requestAllPermissions = useCallback(async () => {
    try {
      const promises = [];
      
      if (!cameraPermission?.granted) {
        promises.push(requestCameraPermission());
      }
      if (!audioPermission?.granted) {
        promises.push(requestAudioPermission());
      }
      if (!mediaLibraryPermission?.granted) {
        promises.push(requestMediaLibraryPermission());
      }
      
      const results = await Promise.all(promises);
      
      // Check if any permission was denied
      const anyDenied = results.some(result => !result?.granted);
      if (anyDenied) {
        Alert.alert(
          'Permissions Required',
          'Some permissions were denied. Please enable them in settings for full functionality.',
          [
            { text: 'OK', style: 'default' },
          ]
        );
      }
      
      return !anyDenied;
    } catch (error) {
      console.error('Permission request failed:', error);
      Alert.alert('Error', 'Failed to request permissions. Please try again.');
      return false;
    }
  }, [
    cameraPermission?.granted,
    audioPermission?.granted,
    mediaLibraryPermission?.granted,
    requestCameraPermission,
    requestAudioPermission,
    requestMediaLibraryPermission,
  ]);

  return {
    permissionState,
    requestAllPermissions,
    requestCameraPermission,
    requestAudioPermission,
    requestMediaLibraryPermission,
  };
}