import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

/**
 * Luminous daytime pastel sky/lavender/blush gradient backdrop (light mode only).
 */
export function AmbientBackdrop() {
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: '#DCE6F5' }]} pointerEvents="none">
      <LinearGradient
        colors={['#9EBCE0', '#C2C6E9', '#E6CBE0', '#EFF1FA']}
        locations={[0, 0.34, 0.68, 1]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Subtle warm rose-peach atmospheric wash on upper right */}
      <LinearGradient
        colors={['rgba(248, 198, 224, 0.48)', 'rgba(248, 198, 224, 0)']}
        start={{ x: 0.95, y: 0.15 }}
        end={{ x: 0.25, y: 0.6 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Soft ivory daylight glow near lower center */}
      <LinearGradient
        colors={['rgba(255, 255, 255, 0)', 'rgba(255, 255, 255, 0.42)']}
        start={{ x: 0.5, y: 0.35 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}
