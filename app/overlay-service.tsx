import React from 'react';
import { StyleSheet, View } from 'react-native';
import FloatingAssistant from './floating-assistant';

// This component will be used with react-native-overlay
export default function OverlayService() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <FloatingAssistant />
    </View>
  );
}