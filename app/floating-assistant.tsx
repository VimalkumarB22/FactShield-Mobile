import React, { useState } from 'react';
import {
    Animated,
    Dimensions,
    PanResponder,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function FloatingAssistant() {
  const [position] = useState(new Animated.ValueXY({ x: screenWidth - 100, y: 100 }));
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<string>('');

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: Animated.event([
      null,
      { dx: position.x, dy: position.y }
    ], { useNativeDriver: false }),
    onPanResponderRelease: () => {
      position.flattenOffset();
    },
  });

  const analyzeCurrentScreen = async () => {
    setIsAnalyzing(true);
    setResult('🔍 Analyzing...');
    
    // Simulate AI analysis
    setTimeout(() => {
      const isAIGenerated = Math.random() > 0.5;
      setResult(isAIGenerated ? '🚫 AI Content' : '✅ Human Content');
      setIsAnalyzing(false);
    }, 2000);
  };

  return (
    <Animated.View
      style={[
        styles.assistantContainer,
        {
          transform: [{ translateX: position.x }, { translateY: position.y }]
        }
      ]}
      {...panResponder.panHandlers}
    >
      {/* Assistant Character */}
      <View style={styles.assistantAvatar}>
        <Text style={styles.avatarText}>🤖</Text>
      </View>
      
      {/* Speech Bubble */}
      <View style={styles.speechBubble}>
        <Text style={styles.assistantText}>Tap to analyze</Text>
        
        {result ? (
          <Text style={[
            styles.resultText,
            result.includes('AI') ? styles.aiResult : styles.humanResult
          ]}>
            {result}
          </Text>
        ) : null}
        
        <TouchableOpacity 
          style={styles.analyzeButton}
          onPress={analyzeCurrentScreen}
          disabled={isAnalyzing}
        >
          <Text style={styles.analyzeButtonText}>
            {isAnalyzing ? 'Analyzing...' : 'Scan Content'}
          </Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  assistantContainer: {
    position: 'absolute',
    zIndex: 9999,
    flexDirection: 'row',
    alignItems: 'center',
  },
  assistantAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  avatarText: {
    fontSize: 20,
  },
  speechBubble: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 20,
    maxWidth: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  assistantText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  resultText: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  aiResult: {
    color: '#FF3B30',
  },
  humanResult: {
    color: '#4CD964',
  },
  analyzeButton: {
    backgroundColor: '#007AFF',
    padding: 8,
    borderRadius: 10,
  },
  analyzeButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
});