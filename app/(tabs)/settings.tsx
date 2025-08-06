import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { Settings, Video, Mic, Zap, Shield, Info, Star, CircleHelp as HelpCircle, LogOut } from 'lucide-react-native';

interface Setting {
  id: string;
  title: string;
  description: string;
  icon: any;
  type: 'toggle' | 'button' | 'info';
  value?: boolean;
  action?: () => void;
}

export default function SettingsScreen() {
  const [settings, setSettings] = useState<Setting[]>([
    {
      id: '1',
      title: 'Video Quality',
      description: '4K recording enabled',
      icon: Video,
      type: 'info',
    },
    {
      id: '2',
      title: 'Audio Recording',
      description: 'Record audio with video',
      icon: Mic,
      type: 'toggle',
      value: true,
    },
    {
      id: '3',
      title: 'Auto-save to Gallery',
      description: 'Automatically save videos to photo library',
      icon: Zap,
      type: 'toggle',
      value: true,
    },
    {
      id: '4',
      title: 'Privacy Settings',
      description: 'Manage data and privacy preferences',
      icon: Shield,
      type: 'button',
      action: () => Alert.alert('Privacy', 'Privacy settings coming soon!'),
    },
    {
      id: '5',
      title: 'Rate App',
      description: 'Share your feedback in the App Store',
      icon: Star,
      type: 'button',
      action: () => Alert.alert('Rate App', 'Thank you for your feedback!'),
    },
    {
      id: '6',
      title: 'Help & Support',
      description: 'Get help and contact support',
      icon: HelpCircle,
      type: 'button',
      action: () => Alert.alert('Help', 'Help center coming soon!'),
    },
    {
      id: '7',
      title: 'About',
      description: 'App version and information',
      icon: Info,
      type: 'button',
      action: () => Alert.alert('About', 'AI Video App v1.0.0\nBuilt with React Native & Expo'),
    },
  ]);

  const toggleSetting = (id: string) => {
    setSettings(settings.map(s => 
      s.id === id ? { ...s, value: !s.value } : s
    ));
  };

  const renderSetting = (setting: Setting) => {
    const IconComponent = setting.icon;
    
    return (
      <TouchableOpacity
        key={setting.id}
        style={styles.settingCard}
        onPress={setting.action}
      >
        <View style={styles.settingIcon}>
          <IconComponent size={24} color="#FF6B6B" />
        </View>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>{setting.title}</Text>
          <Text style={styles.settingDescription}>{setting.description}</Text>
        </View>
        {setting.type === 'toggle' && (
          <Switch
            value={setting.value}
            onValueChange={() => toggleSetting(setting.id)}
            trackColor={{ false: '#333', true: '#FF6B6B' }}
            thumbColor={setting.value ? '#FFF' : '#999'}
          />
        )}
        {setting.type === 'button' && (
          <Text style={styles.settingArrow}>›</Text>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>
      
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.settingsContainer}>
          {settings.map(renderSetting)}
        </View>
        
        <View style={styles.dangerZone}>
          <Text style={styles.dangerTitle}>Danger Zone</Text>
          <TouchableOpacity 
            style={styles.dangerButton}
            onPress={() => Alert.alert(
              'Sign Out',
              'Are you sure you want to sign out?',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Sign Out', style: 'destructive' },
              ]
            )}
          >
            <LogOut size={20} color="#FF4444" />
            <Text style={styles.dangerButtonText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    paddingTop: 50,
  },
  title: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
  },
  scrollView: {
    flex: 1,
  },
  settingsContainer: {
    paddingHorizontal: 20,
  },
  settingCard: {
    backgroundColor: '#111',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#222',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  settingDescription: {
    color: '#999',
    fontSize: 14,
    lineHeight: 20,
  },
  settingArrow: {
    color: '#666',
    fontSize: 24,
    fontWeight: 'bold',
  },
  dangerZone: {
    margin: 20,
    padding: 20,
    backgroundColor: '#111',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#FF4444',
  },
  dangerTitle: {
    color: '#FF4444',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  dangerButtonText: {
    color: '#FF4444',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});