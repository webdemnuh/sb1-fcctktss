import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import { Sparkles, Wand as Wand2, Zap, Brain, Eye, Mic, Filter, Palette, Camera, Video, Image as ImageIcon, Layers, Blend, Aperture, Focus, Contrast } from 'lucide-react-native';

interface AIFeature {
  id: string;
  title: string;
  description: string;
  icon: any;
  enabled: boolean;
  premium: boolean;
  category: 'capture' | 'enhancement' | 'effects' | 'processing';
}

export default function AIFeaturesScreen() {
  const [features, setFeatures] = useState<AIFeature[]>([
    // Capture Features
    {
      id: '1',
      title: 'Smart Auto-Focus',
      description: 'AI-powered focus tracking for moving subjects',
      icon: Focus,
      enabled: true,
      premium: false,
      category: 'capture',
    },
    {
      id: '2',
      title: 'Scene Recognition',
      description: 'Automatically detect and optimize for different scenes',
      icon: Brain,
      enabled: true,
      premium: false,
      category: 'capture',
    },
    {
      id: '3',
      title: 'Smart Composition',
      description: 'AI suggestions for better photo/video composition',
      icon: Aperture,
      enabled: true,
      premium: false,
      category: 'capture',
    },
    
    // Enhancement Features
    {
      id: '4',
      title: 'Noise Reduction',
      description: 'AI-enhanced audio and visual noise reduction',
      icon: Mic,
      enabled: false,
      premium: true,
      category: 'enhancement',
    },
    {
      id: '5',
      title: 'Smart Stabilization',
      description: 'Advanced AI-powered video stabilization',
      icon: Zap,
      enabled: false,
      premium: true,
      category: 'enhancement',
    },
    {
      id: '6',
      title: 'Color Enhancement',
      description: 'Intelligent color grading and enhancement',
      icon: Palette,
      enabled: false,
      premium: true,
      category: 'enhancement',
    },
    {
      id: '7',
      title: 'Contrast Optimization',
      description: 'AI-powered contrast and exposure adjustment',
      icon: Contrast,
      enabled: true,
      premium: false,
      category: 'enhancement',
    },
    
    // Effects Features
    {
      id: '8',
      title: 'Real-time Filters',
      description: 'AI-generated artistic filters and effects',
      icon: Filter,
      enabled: true,
      premium: false,
      category: 'effects',
    },
    {
      id: '9',
      title: 'Cinematic Mode',
      description: 'Professional cinematic effects and depth of field',
      icon: Video,
      enabled: false,
      premium: true,
      category: 'effects',
    },
    {
      id: '10',
      title: 'Style Transfer',
      description: 'Apply artistic styles to photos and videos',
      icon: Wand2,
      enabled: false,
      premium: true,
      category: 'effects',
    },
    
    // Processing Features
    {
      id: '11',
      title: 'Photo-Video Blending',
      description: 'Seamlessly blend photos into video sequences',
      icon: Blend,
      enabled: true,
      premium: false,
      category: 'processing',
    },
    {
      id: '12',
      title: 'Multi-layer Processing',
      description: 'Advanced multi-layer image and video processing',
      icon: Layers,
      enabled: false,
      premium: true,
      category: 'processing',
    },
    {
      id: '13',
      title: 'Smart Cropping',
      description: 'AI-powered intelligent cropping for different formats',
      icon: ImageIcon,
      enabled: true,
      premium: false,
      category: 'processing',
    },
  ]);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const toggleFeature = (id: string) => {
    const feature = features.find(f => f.id === id);
    if (feature?.premium && !feature.enabled) {
      Alert.alert(
        'Premium Feature',
        'This feature requires a premium subscription.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Upgrade', onPress: () => console.log('Upgrade tapped') },
        ]
      );
      return;
    }

    setFeatures(features.map(f => 
      f.id === id ? { ...f, enabled: !f.enabled } : f
    ));
  };

  const getFilteredFeatures = () => {
    if (selectedCategory === 'all') return features;
    return features.filter(f => f.category === selectedCategory);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'capture': return Camera;
      case 'enhancement': return Sparkles;
      case 'effects': return Filter;
      case 'processing': return Layers;
      default: return Sparkles;
    }
  };

  const renderCategoryButton = (category: string, label: string) => {
    const IconComponent = getCategoryIcon(category);
    const isActive = selectedCategory === category;
    
    return (
      <TouchableOpacity
        key={category}
        style={[styles.categoryButton, isActive && styles.categoryButtonActive]}
        onPress={() => setSelectedCategory(category)}
      >
        <IconComponent size={20} color={isActive ? '#FF6B6B' : '#FFF'} />
        <Text style={[styles.categoryButtonText, isActive && styles.categoryButtonTextActive]}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderFeature = (feature: AIFeature) => {
    const IconComponent = feature.icon;
    
    return (
      <View
        key={feature.id}
        style={[
          styles.featureCard,
          feature.enabled && styles.featureCardEnabled
        ]}
      >
        <View style={styles.featureHeader}>
          <View style={[styles.featureIcon, feature.enabled && styles.featureIconEnabled]}>
            <IconComponent 
              size={24} 
              color={feature.enabled ? '#FF6B6B' : '#666'} 
            />
          </View>
          <View style={styles.featureInfo}>
            <Text style={[
              styles.featureTitle,
              feature.enabled && styles.featureTitleEnabled
            ]}>
              {feature.title}
              {feature.premium && (
                <Text style={styles.premiumBadge}> PRO</Text>
              )}
            </Text>
            <Text style={styles.featureDescription}>
              {feature.description}
            </Text>
          </View>
          <Switch
            value={feature.enabled}
            onValueChange={() => toggleFeature(feature.id)}
            trackColor={{ false: '#333', true: '#FF6B6B' }}
            thumbColor={feature.enabled ? '#FFF' : '#999'}
          />
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>AI Features</Text>
      <Text style={styles.subtitle}>
        Enhance your content with cutting-edge AI technology
      </Text>
      
      {/* Category Filter */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.categoryContainer}
        contentContainerStyle={styles.categoryContent}
      >
        {renderCategoryButton('all', 'All')}
        {renderCategoryButton('capture', 'Capture')}
        {renderCategoryButton('enhancement', 'Enhance')}
        {renderCategoryButton('effects', 'Effects')}
        {renderCategoryButton('processing', 'Process')}
      </ScrollView>
      
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.featuresContainer}>
          {getFilteredFeatures().map(renderFeature)}
        </View>
        
        <View style={styles.upgradeSection}>
          <Sparkles size={32} color="#FF6B6B" />
          <Text style={styles.upgradeTitle}>Unlock All AI Features</Text>
          <Text style={styles.upgradeDescription}>
            Get access to premium AI features including advanced stabilization,
            cinematic effects, style transfer, and professional processing tools.
          </Text>
          <TouchableOpacity style={styles.upgradeButton}>
            <Text style={styles.upgradeButtonText}>Upgrade to Pro</Text>
          </TouchableOpacity>
          
          <View style={styles.featureStats}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {features.filter(f => f.enabled).length}
              </Text>
              <Text style={styles.statLabel}>Active</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {features.filter(f => !f.premium).length}
              </Text>
              <Text style={styles.statLabel}>Free</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {features.filter(f => f.premium).length}
              </Text>
              <Text style={styles.statLabel}>Premium</Text>
            </View>
          </View>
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
    marginBottom: 10,
  },
  subtitle: {
    color: '#999',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  categoryContainer: {
    marginBottom: 20,
  },
  categoryContent: {
    paddingHorizontal: 20,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
  },
  categoryButtonActive: {
    backgroundColor: 'rgba(255, 107, 107, 0.2)',
    borderWidth: 1,
    borderColor: '#FF6B6B',
  },
  categoryButtonText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 5,
  },
  categoryButtonTextActive: {
    color: '#FF6B6B',
  },
  scrollView: {
    flex: 1,
  },
  featuresContainer: {
    paddingHorizontal: 20,
  },
  featureCard: {
    backgroundColor: '#111',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#333',
  },
  featureCardEnabled: {
    backgroundColor: '#1A1A1A',
    borderColor: '#FF6B6B',
  },
  featureHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#222',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  featureIconEnabled: {
    backgroundColor: 'rgba(255, 107, 107, 0.2)',
  },
  featureInfo: {
    flex: 1,
  },
  featureTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  featureTitleEnabled: {
    color: '#FF6B6B',
  },
  premiumBadge: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: 'bold',
  },
  featureDescription: {
    color: '#999',
    fontSize: 14,
    lineHeight: 20,
  },
  upgradeSection: {
    margin: 20,
    padding: 30,
    backgroundColor: '#111',
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FF6B6B',
  },
  upgradeTitle: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 10,
  },
  upgradeDescription: {
    color: '#999',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 25,
  },
  upgradeButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    marginBottom: 20,
  },
  upgradeButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  featureStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    color: '#FF6B6B',
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#999',
    fontSize: 12,
    marginTop: 5,
  },
});