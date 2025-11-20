import { Video } from 'expo-av';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const BACKEND_URL = 'http://192.168.29.10:8000';

export default function AIScanner() {
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleImageUpload = async () => {
    try {
      if (Platform.OS === 'web') {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = (event: any) => {
          const file = event.target.files[0];
          if (file) {
            setSelectedMedia(URL.createObjectURL(file));
            setMediaType('image');
            analyzeMedia(file, 'image');
          }
        };
        input.click();
      } else {
        let result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: false,
          quality: 1,
        });

        if (!result.canceled && result.assets[0]) {
          const asset = result.assets[0];
          setSelectedMedia(asset.uri);
          setMediaType('image');
          analyzeMedia(asset, 'image');
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to upload image');
    }
  };

  const handleVideoUpload = async () => {
    try {
      if (Platform.OS === 'web') {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'video/*';
        input.onchange = (event: any) => {
          const file = event.target.files[0];
          if (file) {
            setSelectedMedia(URL.createObjectURL(file));
            setMediaType('video');
            analyzeMedia(file, 'video');
          }
        };
        input.click();
      } else {
        let result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Videos,
          allowsEditing: false,
          quality: 1,
        });

        if (!result.canceled && result.assets[0]) {
          const asset = result.assets[0];
          setSelectedMedia(asset.uri);
          setMediaType('video');
          analyzeMedia(asset, 'video');
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to upload video');
    }
  };

  const analyzeMedia = async (file: any, type: 'image' | 'video') => {
    setIsAnalyzing(true);
    setAnalysisResult(null);
    
    try {
      const formData = new FormData();
      const endpoint = type === 'image' ? 'analyze-image' : 'analyze-video';
      
      if (file.uri) {
        const mimeType = type === 'image' ? 'image/jpeg' : 'video/mp4';
        const fileName = type === 'image' ? 'image.jpg' : 'video.mp4';
        
        formData.append('file', {
          uri: file.uri,
          type: mimeType,
          name: fileName,
        } as any);
      } else {
        formData.append('file', file);
      }

      const response = await fetch(`${BACKEND_URL}/${endpoint}`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const result = await response.json();
      setAnalysisResult(result);
      
    } catch (error) {
      Alert.alert('Analysis Error', `Failed to analyze ${type}. Make sure backend is running on ${BACKEND_URL}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getVerdictColor = (verdict: string) => {
    switch (verdict) {
      case 'NATURAL':
      case 'NATURAL_VIDEO': return '#4caf50';
      case 'FILTERED_NATURAL':
      case 'FILTERED_VIDEO': return '#ff9800';
      case 'AI_GENERATED':
      case 'AI_GENERATED_VIDEO': return '#f44336';
      case 'AI_EDITED':
      case 'AI_EDITED_VIDEO': return '#e91e63';
      case 'ANIMATED_FILTERS':
      case 'ANIMATED_FILTER_VIDEO': return '#9c27b0';
      case 'MIXED_CONTENT_VIDEO': return '#ff5722';
      default: return '#9e9e9e';
    }
  };

  const getVerdictText = (verdict: string) => {
    switch (verdict) {
      case 'NATURAL': return '✅ NATURAL IMAGE';
      case 'FILTERED_NATURAL': return '📱 FILTERED IMAGE';
      case 'AI_GENERATED': return '🤖 AI GENERATED IMAGE';
      case 'AI_EDITED': return '✂️ AI EDITED IMAGE';
      case 'ANIMATED_FILTERS': return '🎭 ANIMATED FILTERS';
      case 'NATURAL_VIDEO': return '✅ NATURAL VIDEO';
      case 'FILTERED_VIDEO': return '📱 FILTERED VIDEO';
      case 'AI_GENERATED_VIDEO': return '🤖 AI GENERATED VIDEO';
      case 'AI_EDITED_VIDEO': return '✂️ AI EDITED VIDEO';
      case 'ANIMATED_FILTER_VIDEO': return '🎭 ANIMATED FILTER VIDEO';
      case 'MIXED_CONTENT_VIDEO': return '🔄 MIXED CONTENT VIDEO';
      default: return '❓ UNKNOWN';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'LOW': return '#4caf50';
      case 'MEDIUM': return '#ff9800';
      case 'HIGH': return '#f44336';
      default: return '#9e9e9e';
    }
  };

  const renderMediaPreview = () => {
    if (!selectedMedia) return null;

    if (mediaType === 'image') {
      return (
        <Image 
          source={{ uri: selectedMedia }} 
          style={styles.mediaPreview} 
          resizeMode="contain"
        />
      );
    } else {
      return (
        <Video
          source={{ uri: selectedMedia }}
          style={styles.mediaPreview}
          useNativeControls
          resizeMode="contain"
          isLooping
          shouldPlay
        />
      );
    }
  };

  const renderVideoAnalysis = () => {
    if (mediaType !== 'video' || !analysisResult?.video_metadata) return null;

    const metadata = analysisResult.video_metadata;
    const stats = metadata.detection_statistics;
    
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🎬 Video Analysis</Text>
        
        <View style={styles.videoStats}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{metadata.duration}s</Text>
            <Text style={styles.statLabel}>Duration</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{metadata.analyzed_frames}/{metadata.total_frames}</Text>
            <Text style={styles.statLabel}>Frames Analyzed</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{metadata.fps}</Text>
            <Text style={styles.statLabel}>FPS</Text>
          </View>
        </View>

        <View style={styles.detectionStats}>
          <Text style={styles.sectionSubtitle}>📊 Frame Analysis:</Text>
          
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>AI Generated:</Text>
            <Text style={styles.statValue}>{stats.ai_frames}</Text>
          </View>
          
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>AI Edited:</Text>
            <Text style={styles.statValue}>{stats.edited_frames}</Text>
          </View>
          
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Animated Filters:</Text>
            <Text style={styles.statValue}>{stats.animated_frames}</Text>
          </View>
          
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Social Filters:</Text>
            <Text style={styles.statValue}>{stats.filtered_frames}</Text>
          </View>
          
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Natural Frames:</Text>
            <Text style={styles.statValue}>{stats.natural_frames}</Text>
          </View>
        </View>

        {analysisResult.frame_analyses && analysisResult.frame_analyses.slice(0, 3).map((frame: any, index: number) => (
          <View key={index} style={styles.frameResult}>
            <View style={styles.frameHeader}>
              <Text style={styles.frameTime}>⏱️ {frame.timestamp}s</Text>
              <Text style={[
                styles.frameVerdict,
                { color: getVerdictColor(frame.final_verdict) }
              ]}>
                {frame.final_verdict}
              </Text>
            </View>
            
            {frame.detailed_reasons && frame.detailed_reasons.slice(0, 2).map((reason: string, reasonIndex: number) => (
              <Text key={reasonIndex} style={styles.frameReason}>• {reason}</Text>
            ))}
          </View>
        ))}
      </View>
    );
  };

  const renderSpecificFindings = () => {
    if (!analysisResult?.specific_findings) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🎯 Specific Findings</Text>
        
        {analysisResult.specific_findings.ai_generation && (
          <View style={styles.findingItem}>
            <Text style={styles.findingIcon}>🤖</Text>
            <View style={styles.findingContent}>
              <Text style={styles.findingTitle}>AI Generation Detected</Text>
              <Text style={styles.findingDescription}>
                {analysisResult.specific_findings.ai_generation}
              </Text>
            </View>
          </View>
        )}

        {analysisResult.specific_findings.filters && (
          <View style={styles.findingItem}>
            <Text style={styles.findingIcon}>📱</Text>
            <View style={styles.findingContent}>
              <Text style={styles.findingTitle}>Social Media Filters</Text>
              <Text style={styles.findingDescription}>
                {analysisResult.specific_findings.filters}
              </Text>
            </View>
          </View>
        )}

        {analysisResult.specific_findings.ai_editing && (
          <View style={styles.findingItem}>
            <Text style={styles.findingIcon}>✂️</Text>
            <View style={styles.findingContent}>
              <Text style={styles.findingTitle}>AI Editing Detected</Text>
              <Text style={styles.findingDescription}>
                {analysisResult.specific_findings.ai_editing}
              </Text>
            </View>
          </View>
        )}

        {analysisResult.specific_findings.animations && (
          <View style={styles.findingItem}>
            <Text style={styles.findingIcon}>🎭</Text>
            <View style={styles.findingContent}>
              <Text style={styles.findingTitle}>Animated Elements</Text>
              <Text style={styles.findingDescription}>
                {analysisResult.specific_findings.animations}
              </Text>
            </View>
          </View>
        )}

        {analysisResult.specific_findings.main_finding && (
          <View style={styles.findingItem}>
            <Text style={styles.findingIcon}>📊</Text>
            <View style={styles.findingContent}>
              <Text style={styles.findingTitle}>Analysis Summary</Text>
              <Text style={styles.findingDescription}>
                {analysisResult.specific_findings.main_finding}
              </Text>
            </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.title}>FactShield AI Detector</Text>
      <Text style={styles.subtitle}>Detect AI, Filters & Manipulation in Images & Videos</Text>

      <View style={styles.uploadButtons}>
        <TouchableOpacity style={styles.uploadButton} onPress={handleImageUpload}>
          <Text style={styles.uploadButtonText}>🖼️ ANALYZE IMAGE</Text>
          <Text style={styles.uploadButtonSubtext}>Photos, Screenshots, Memes</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.uploadButton} onPress={handleVideoUpload}>
          <Text style={styles.uploadButtonText}>🎬 ANALYZE VIDEO</Text>
          <Text style={styles.uploadButtonSubtext}>Reels, Shorts, Videos</Text>
        </TouchableOpacity>
      </View>

      {selectedMedia && (
        <View style={styles.previewContainer}>
          <Text style={styles.previewTitle}>
            {mediaType === 'image' ? '🖼️ Image Preview' : '🎬 Video Preview'}
          </Text>
          {renderMediaPreview()}
        </View>
      )}

      {isAnalyzing && (
        <View style={styles.analyzingContainer}>
          <ActivityIndicator size="large" color="#1976d2" />
          <Text style={styles.analyzingText}>
            {mediaType === 'image' ? 'Analyzing Image...' : 'Analyzing Video Frames...'}
          </Text>
          <Text style={styles.analyzingSubtext}>
            {mediaType === 'image' 
              ? 'Checking for AI, filters, editing, and animations' 
              : 'Processing multiple frames for comprehensive analysis'}
          </Text>
        </View>
      )}

      {analysisResult && !analysisResult.error && (
        <View style={styles.resultContainer}>
          <View style={[
            styles.verdictBox, 
            { backgroundColor: getVerdictColor(analysisResult.final_verdict) }
          ]}>
            <Text style={styles.verdictText}>
              {getVerdictText(analysisResult.final_verdict)}
            </Text>
            <Text style={styles.confidenceText}>
              Confidence: {analysisResult.confidence}%
            </Text>
            <View style={[styles.riskBadge, { backgroundColor: getRiskColor(analysisResult.risk_level) }]}>
              <Text style={styles.riskText}>Risk: {analysisResult.risk_level}</Text>
            </View>
          </View>

          {renderVideoAnalysis()}
          {renderSpecificFindings()}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🔍 Detection Reasons</Text>
            {analysisResult.detailed_reasons && analysisResult.detailed_reasons.length > 0 ? (
              analysisResult.detailed_reasons.map((reason: string, index: number) => (
                <View key={index} style={styles.reasonItem}>
                  <Text style={styles.reasonBullet}>•</Text>
                  <Text style={styles.reasonText}>{reason}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.noDataText}>No specific reasons identified</Text>
            )}
          </View>
        </View>
      )}

      {analysisResult && analysisResult.error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Analysis Error</Text>
          <Text style={styles.errorDetail}>{analysisResult.error}</Text>
          <Text style={styles.errorHelp}>
            Make sure your backend is running on: {BACKEND_URL}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  contentContainer: {
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#1a237e',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    color: '#666',
    paddingHorizontal: 20,
  },
  uploadButtons: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  uploadButton: {
    backgroundColor: '#2196f3',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
  },
  uploadButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
    marginBottom: 5,
  },
  uploadButtonSubtext: {
    color: 'white',
    fontSize: 12,
    opacity: 0.9,
  },
  previewContainer: {
    alignItems: 'center',
    marginVertical: 15,
    paddingHorizontal: 20,
  },
  previewTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  mediaPreview: {
    width: '100%',
    height: 300,
    borderRadius: 12,
    backgroundColor: '#000',
    maxWidth: 400,
  },
  analyzingContainer: {
    alignItems: 'center',
    padding: 25,
    marginVertical: 15,
    backgroundColor: '#e3f2fd',
    borderRadius: 12,
    marginHorizontal: 20,
  },
  analyzingText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1976d2',
    marginTop: 12,
  },
  analyzingSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 6,
    textAlign: 'center',
  },
  resultContainer: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  verdictBox: {
    padding: 25,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 20,
  },
  verdictText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 8,
  },
  confidenceText: {
    fontSize: 18,
    color: 'white',
    fontWeight: '600',
    marginBottom: 10,
  },
  riskBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  riskText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
  section: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  sectionSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#555',
  },
  videoStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  detectionStats: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  frameResult: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#2196f3',
  },
  frameHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  frameTime: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  frameVerdict: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  frameReason: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    marginLeft: 8,
    lineHeight: 16,
  },
  findingItem: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'flex-start',
  },
  findingIcon: {
    fontSize: 24,
    marginRight: 12,
    marginTop: 2,
  },
  findingContent: {
    flex: 1,
  },
  findingTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  findingDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
  },
  reasonItem: {
    flexDirection: 'row',
    marginBottom: 10,
    alignItems: 'flex-start',
  },
  reasonBullet: {
    fontSize: 16,
    color: '#666',
    marginRight: 8,
    marginTop: 2,
  },
  reasonText: {
    fontSize: 14,
    color: '#666',
    flex: 1,
    lineHeight: 20,
  },
  noDataText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    padding: 20,
    borderRadius: 12,
    marginHorizontal: 20,
    marginTop: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginBottom: 8,
  },
  errorDetail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  errorHelp: {
    fontSize: 12,
    color: '#888',
    fontStyle: 'italic',
  },
});