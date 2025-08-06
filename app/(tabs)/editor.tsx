import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Dimensions,
  Modal,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { 
  Scissors, 
  Play, 
  Pause, 
  RotateCw, 
  Crop, 
  Type, 
  Smile, 
  Music, 
  Zap, 
  Filter, 
  Sun, 
  Contrast,
  Volume2,
  Download,
  Undo,
  Redo,
  Settings,
  Layers,
  Clock,
  Square,
  Circle
} from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

interface EditingTool {
  id: string;
  name: string;
  icon: any;
  category: 'basic' | 'effects' | 'audio' | 'text';
}

interface VideoSegment {
  id: string;
  startTime: number;
  endTime: number;
  speed: number;
}

interface TextOverlay {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
  fontFamily: string;
  startTime: number;
  endTime: number;
}

interface Sticker {
  id: string;
  type: string;
  x: number;
  y: number;
  scale: number;
  startTime: number;
  endTime: number;
}

export default function VideoEditorScreen() {
  // Video state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(30); // Demo duration
  const [videoSegments, setVideoSegments] = useState<VideoSegment[]>([
    { id: '1', startTime: 0, endTime: 30, speed: 1 }
  ]);

  // Editing state
  const [selectedTool, setSelectedTool] = useState<string | null>(null);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(30);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [selectedFilter, setSelectedFilter] = useState('none');
  const [volume, setVolume] = useState(1);

  // Text and stickers
  const [textOverlays, setTextOverlays] = useState<TextOverlay[]>([]);
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [showTextModal, setShowTextModal] = useState(false);
  const [showStickerModal, setShowStickerModal] = useState(false);
  const [showMusicModal, setShowMusicModal] = useState(false);
  const [newText, setNewText] = useState('');

  // History for undo/redo
  const [history, setHistory] = useState<any[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const videoRef = useRef<any>(null);

  const editingTools: EditingTool[] = [
    { id: 'trim', name: 'Trim', icon: Scissors, category: 'basic' },
    { id: 'speed', name: 'Speed', icon: Clock, category: 'basic' },
    { id: 'rotate', name: 'Rotate', icon: RotateCw, category: 'basic' },
    { id: 'crop', name: 'Crop', icon: Crop, category: 'basic' },
    { id: 'text', name: 'Text', icon: Type, category: 'text' },
    { id: 'stickers', name: 'Stickers', icon: Smile, category: 'text' },
    { id: 'music', name: 'Music', icon: Music, category: 'audio' },
    { id: 'effects', name: 'Effects', icon: Zap, category: 'audio' },
    { id: 'filters', name: 'Filters', icon: Filter, category: 'effects' },
    { id: 'brightness', name: 'Brightness', icon: Sun, category: 'effects' },
    { id: 'contrast', name: 'Contrast', icon: Contrast, category: 'effects' },
  ];

  const filters = [
    { id: 'none', name: 'None' },
    { id: 'vintage', name: 'Vintage' },
    { id: 'cinematic', name: 'Cinematic' },
    { id: 'black-white', name: 'B&W' },
    { id: 'sepia', name: 'Sepia' },
    { id: 'vibrant', name: 'Vibrant' },
    { id: 'cool', name: 'Cool' },
    { id: 'warm', name: 'Warm' },
  ];

  const stickerCategories = [
    { id: 'emojis', name: 'Emojis', items: ['😀', '😍', '🔥', '💯', '👍', '❤️', '😂', '🎉'] },
    { id: 'shapes', name: 'Shapes', items: ['⭐', '💫', '✨', '🌟', '⚡', '💥', '🔴', '🟡'] },
    { id: 'animals', name: 'Animals', items: ['🐶', '🐱', '🦄', '🐸', '🐼', '🦊', '🐯', '🐨'] },
  ];

  const musicTracks = [
    { id: '1', name: 'Upbeat Pop', duration: 180 },
    { id: '2', name: 'Chill Vibes', duration: 240 },
    { id: '3', name: 'Electronic Beat', duration: 200 },
    { id: '4', name: 'Acoustic Guitar', duration: 160 },
    { id: '5', name: 'Hip Hop Beat', duration: 220 },
  ];

  const togglePlayback = useCallback(() => {
    setIsPlaying(!isPlaying);
    // In a real app, this would control video playback
  }, [isPlaying]);

  const handleTimelineSeek = useCallback((value: number) => {
    setCurrentTime(value);
    // In a real app, this would seek the video
  }, []);

  const handleTrimStart = useCallback((value: number) => {
    setTrimStart(value);
    if (value >= trimEnd) {
      setTrimEnd(value + 1);
    }
  }, [trimEnd]);

  const handleTrimEnd = useCallback((value: number) => {
    setTrimEnd(value);
    if (value <= trimStart) {
      setTrimStart(value - 1);
    }
  }, [trimStart]);

  const applyTrim = useCallback(() => {
    Alert.alert('Trim Applied', `Video trimmed from ${trimStart}s to ${trimEnd}s`);
    // In a real app, this would apply the trim
  }, [trimStart, trimEnd]);

  const handleSpeedChange = useCallback((value: number) => {
    setPlaybackSpeed(value);
    // In a real app, this would change video speed
  }, []);

  const handleRotation = useCallback(() => {
    const newRotation = (rotation + 90) % 360;
    setRotation(newRotation);
    Alert.alert('Rotation Applied', `Video rotated to ${newRotation}°`);
  }, [rotation]);

  const addTextOverlay = useCallback(() => {
    if (newText.trim()) {
      const overlay: TextOverlay = {
        id: Date.now().toString(),
        text: newText,
        x: width / 2,
        y: height / 2,
        fontSize: 24,
        color: '#FFFFFF',
        fontFamily: 'Arial',
        startTime: currentTime,
        endTime: currentTime + 5,
      };
      setTextOverlays([...textOverlays, overlay]);
      setNewText('');
      setShowTextModal(false);
      Alert.alert('Text Added', 'Text overlay added to video');
    }
  }, [newText, textOverlays, currentTime]);

  const addSticker = useCallback((sticker: string) => {
    const newSticker: Sticker = {
      id: Date.now().toString(),
      type: sticker,
      x: width / 2,
      y: height / 2,
      scale: 1,
      startTime: currentTime,
      endTime: currentTime + 3,
    };
    setStickers([...stickers, newSticker]);
    setShowStickerModal(false);
    Alert.alert('Sticker Added', 'Sticker added to video');
  }, [stickers, currentTime]);

  const applyFilter = useCallback((filterId: string) => {
    setSelectedFilter(filterId);
    Alert.alert('Filter Applied', `${filters.find(f => f.id === filterId)?.name} filter applied`);
  }, []);

  const addMusic = useCallback((trackId: string) => {
    const track = musicTracks.find(t => t.id === trackId);
    Alert.alert('Music Added', `${track?.name} added to video`);
    setShowMusicModal(false);
  }, []);

  const exportVideo = useCallback(() => {
    Alert.alert(
      'Export Video',
      'Video exported successfully! (Demo mode)',
      [{ text: 'OK' }]
    );
  }, []);

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const renderTool = (tool: EditingTool) => {
    const IconComponent = tool.icon;
    const isSelected = selectedTool === tool.id;

    return (
      <TouchableOpacity
        key={tool.id}
        style={[styles.toolButton, isSelected && styles.toolButtonActive]}
        onPress={() => setSelectedTool(isSelected ? null : tool.id)}
      >
        <IconComponent size={24} color={isSelected ? '#FF6B6B' : '#FFF'} />
        <Text style={[styles.toolText, isSelected && styles.toolTextActive]}>
          {tool.name}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderToolPanel = () => {
    switch (selectedTool) {
      case 'trim':
        return (
          <View style={styles.toolPanel}>
            <Text style={styles.panelTitle}>Trim Video</Text>
            <View style={styles.trimControls}>
              <Text style={styles.trimLabel}>Start: {formatTime(trimStart)}</Text>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={videoDuration}
                value={trimStart}
                onValueChange={handleTrimStart}
                minimumTrackTintColor="#FF6B6B"
                maximumTrackTintColor="#333"
                thumbStyle={{ backgroundColor: '#FF6B6B' }}
              />
              <Text style={styles.trimLabel}>End: {formatTime(trimEnd)}</Text>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={videoDuration}
                value={trimEnd}
                onValueChange={handleTrimEnd}
                minimumTrackTintColor="#FF6B6B"
                maximumTrackTintColor="#333"
                thumbStyle={{ backgroundColor: '#FF6B6B' }}
              />
              <TouchableOpacity style={styles.applyButton} onPress={applyTrim}>
                <Text style={styles.applyButtonText}>Apply Trim</Text>
              </TouchableOpacity>
            </View>
          </View>
        );

      case 'speed':
        return (
          <View style={styles.toolPanel}>
            <Text style={styles.panelTitle}>Speed: {playbackSpeed}x</Text>
            <Slider
              style={styles.slider}
              minimumValue={0.25}
              maximumValue={4}
              value={playbackSpeed}
              onValueChange={handleSpeedChange}
              minimumTrackTintColor="#FF6B6B"
              maximumTrackTintColor="#333"
              thumbStyle={{ backgroundColor: '#FF6B6B' }}
            />
            <View style={styles.speedPresets}>
              {[0.5, 1, 1.5, 2].map(speed => (
                <TouchableOpacity
                  key={speed}
                  style={[styles.presetButton, playbackSpeed === speed && styles.presetButtonActive]}
                  onPress={() => setPlaybackSpeed(speed)}
                >
                  <Text style={styles.presetButtonText}>{speed}x</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 'filters':
        return (
          <View style={styles.toolPanel}>
            <Text style={styles.panelTitle}>Filters</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.filtersContainer}>
                {filters.map(filter => (
                  <TouchableOpacity
                    key={filter.id}
                    style={[
                      styles.filterButton,
                      selectedFilter === filter.id && styles.filterButtonActive
                    ]}
                    onPress={() => applyFilter(filter.id)}
                  >
                    <View style={[styles.filterPreview, { backgroundColor: getFilterColor(filter.id) }]} />
                    <Text style={styles.filterText}>{filter.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        );

      case 'brightness':
        return (
          <View style={styles.toolPanel}>
            <Text style={styles.panelTitle}>Brightness: {brightness}</Text>
            <Slider
              style={styles.slider}
              minimumValue={-100}
              maximumValue={100}
              value={brightness}
              onValueChange={setBrightness}
              minimumTrackTintColor="#FF6B6B"
              maximumTrackTintColor="#333"
              thumbStyle={{ backgroundColor: '#FF6B6B' }}
            />
          </View>
        );

      case 'contrast':
        return (
          <View style={styles.toolPanel}>
            <Text style={styles.panelTitle}>Contrast: {contrast}</Text>
            <Slider
              style={styles.slider}
              minimumValue={-100}
              maximumValue={100}
              value={contrast}
              onValueChange={setContrast}
              minimumTrackTintColor="#FF6B6B"
              maximumTrackTintColor="#333"
              thumbStyle={{ backgroundColor: '#FF6B6B' }}
            />
          </View>
        );

      default:
        return null;
    }
  };

  const getFilterColor = (filterId: string) => {
    const colors: { [key: string]: string } = {
      none: '#666',
      vintage: '#D2691E',
      cinematic: '#4169E1',
      'black-white': '#808080',
      sepia: '#DEB887',
      vibrant: '#FF1493',
      cool: '#00CED1',
      warm: '#FF6347',
    };
    return colors[filterId] || '#666';
  };

  return (
    <View style={styles.container}>
      {/* Video Preview */}
      <View style={styles.videoContainer}>
        <View style={styles.videoPreview}>
          <Text style={styles.videoPlaceholder}>Video Preview</Text>
          <Text style={styles.videoInfo}>
            {formatTime(currentTime)} / {formatTime(videoDuration)}
          </Text>
          
          {/* Text Overlays Preview */}
          {textOverlays.map(overlay => (
            <View
              key={overlay.id}
              style={[
                styles.textOverlay,
                {
                  left: overlay.x - 50,
                  top: overlay.y - 20,
                }
              ]}
            >
              <Text style={[styles.overlayText, { fontSize: overlay.fontSize, color: overlay.color }]}>
                {overlay.text}
              </Text>
            </View>
          ))}

          {/* Stickers Preview */}
          {stickers.map(sticker => (
            <View
              key={sticker.id}
              style={[
                styles.stickerOverlay,
                {
                  left: sticker.x - 15,
                  top: sticker.y - 15,
                  transform: [{ scale: sticker.scale }],
                }
              ]}
            >
              <Text style={styles.stickerText}>{sticker.type}</Text>
            </View>
          ))}
        </View>

        {/* Playback Controls */}
        <View style={styles.playbackControls}>
          <TouchableOpacity style={styles.playButton} onPress={togglePlayback}>
            {isPlaying ? (
              <Pause size={24} color="#FFF" />
            ) : (
              <Play size={24} color="#FFF" />
            )}
          </TouchableOpacity>
          
          <Slider
            style={styles.timeline}
            minimumValue={0}
            maximumValue={videoDuration}
            value={currentTime}
            onValueChange={handleTimelineSeek}
            minimumTrackTintColor="#FF6B6B"
            maximumTrackTintColor="#333"
            thumbStyle={{ backgroundColor: '#FF6B6B' }}
          />
          
          <TouchableOpacity style={styles.volumeButton}>
            <Volume2 size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Editing Tools */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.toolsContainer}
        contentContainerStyle={styles.toolsContent}
      >
        {editingTools.map(renderTool)}
      </ScrollView>

      {/* Tool Panel */}
      {selectedTool && renderToolPanel()}

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.actionButton}>
          <Undo size={20} color="#FFF" />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton}>
          <Redo size={20} color="#FFF" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => setSelectedTool('text')}
        >
          <Type size={20} color="#FFF" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => setShowStickerModal(true)}
        >
          <Smile size={20} color="#FFF" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => setShowMusicModal(true)}
        >
          <Music size={20} color="#FFF" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={handleRotation}
        >
          <RotateCw size={20} color="#FFF" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.actionButton, styles.exportButton]}
          onPress={exportVideo}
        >
          <Download size={20} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Text Modal */}
      <Modal visible={showTextModal} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Text</Text>
            <TextInput
              style={styles.textInput}
              value={newText}
              onChangeText={setNewText}
              placeholder="Enter text..."
              placeholderTextColor="#666"
              multiline
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.modalButton}
                onPress={() => setShowTextModal(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={addTextOverlay}
              >
                <Text style={styles.modalButtonText}>Add Text</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Sticker Modal */}
      <Modal visible={showStickerModal} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Sticker</Text>
            <ScrollView style={styles.stickerCategories}>
              {stickerCategories.map(category => (
                <View key={category.id} style={styles.stickerCategory}>
                  <Text style={styles.categoryTitle}>{category.name}</Text>
                  <View style={styles.stickerGrid}>
                    {category.items.map(sticker => (
                      <TouchableOpacity
                        key={sticker}
                        style={styles.stickerItem}
                        onPress={() => addSticker(sticker)}
                      >
                        <Text style={styles.stickerEmoji}>{sticker}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              ))}
            </ScrollView>
            <TouchableOpacity 
              style={styles.modalCloseButton}
              onPress={() => setShowStickerModal(false)}
            >
              <Text style={styles.modalButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Music Modal */}
      <Modal visible={showMusicModal} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Music</Text>
            <ScrollView style={styles.musicList}>
              {musicTracks.map(track => (
                <TouchableOpacity
                  key={track.id}
                  style={styles.musicItem}
                  onPress={() => addMusic(track.id)}
                >
                  <Music size={20} color="#FF6B6B" />
                  <View style={styles.musicInfo}>
                    <Text style={styles.musicName}>{track.name}</Text>
                    <Text style={styles.musicDuration}>{formatTime(track.duration)}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity 
              style={styles.modalCloseButton}
              onPress={() => setShowMusicModal(false)}
            >
              <Text style={styles.modalButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    paddingTop: 50,
  },
  videoContainer: {
    flex: 1,
    margin: 20,
    borderRadius: 15,
    overflow: 'hidden',
  },
  videoPreview: {
    flex: 1,
    backgroundColor: '#222',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  videoPlaceholder: {
    color: '#666',
    fontSize: 18,
    fontWeight: 'bold',
  },
  videoInfo: {
    color: '#FFF',
    fontSize: 14,
    marginTop: 10,
  },
  textOverlay: {
    position: 'absolute',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 5,
    borderRadius: 5,
  },
  overlayText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  stickerOverlay: {
    position: 'absolute',
  },
  stickerText: {
    fontSize: 30,
  },
  playbackControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111',
    padding: 15,
  },
  playButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FF6B6B',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  timeline: {
    flex: 1,
    height: 40,
  },
  volumeButton: {
    marginLeft: 15,
  },
  toolsContainer: {
    maxHeight: 100,
  },
  toolsContent: {
    paddingHorizontal: 20,
  },
  toolButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#222',
    borderRadius: 15,
    padding: 15,
    marginRight: 15,
    minWidth: 80,
  },
  toolButtonActive: {
    backgroundColor: '#FF6B6B',
  },
  toolText: {
    color: '#FFF',
    fontSize: 12,
    marginTop: 5,
    fontWeight: 'bold',
  },
  toolTextActive: {
    color: '#FFF',
  },
  toolPanel: {
    backgroundColor: '#111',
    margin: 20,
    borderRadius: 15,
    padding: 20,
  },
  panelTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  trimControls: {
    gap: 10,
  },
  trimLabel: {
    color: '#FFF',
    fontSize: 14,
  },
  slider: {
    height: 40,
  },
  applyButton: {
    backgroundColor: '#FF6B6B',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  applyButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  speedPresets: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 15,
  },
  presetButton: {
    backgroundColor: '#333',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  presetButtonActive: {
    backgroundColor: '#FF6B6B',
  },
  presetButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  filtersContainer: {
    flexDirection: 'row',
    gap: 15,
  },
  filterButton: {
    alignItems: 'center',
    gap: 8,
  },
  filterButtonActive: {
    opacity: 1,
  },
  filterPreview: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  filterText: {
    color: '#FFF',
    fontSize: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#111',
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
  },
  exportButton: {
    backgroundColor: '#FF6B6B',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#222',
    borderRadius: 20,
    padding: 20,
    width: width * 0.9,
    maxHeight: height * 0.8,
  },
  modalTitle: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  textInput: {
    backgroundColor: '#333',
    color: '#FFF',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
  },
  modalButton: {
    backgroundColor: '#333',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  modalButtonPrimary: {
    backgroundColor: '#FF6B6B',
  },
  modalButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  modalCloseButton: {
    backgroundColor: '#FF6B6B',
    padding: 15,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 20,
  },
  stickerCategories: {
    maxHeight: 400,
  },
  stickerCategory: {
    marginBottom: 20,
  },
  categoryTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  stickerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  stickerItem: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#333',
    borderRadius: 25,
  },
  stickerEmoji: {
    fontSize: 24,
  },
  musicList: {
    maxHeight: 300,
  },
  musicItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#333',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  musicInfo: {
    marginLeft: 15,
    flex: 1,
  },
  musicName: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  musicDuration: {
    color: '#999',
    fontSize: 14,
  },
});