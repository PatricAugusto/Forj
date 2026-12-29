import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { createContext, useContext, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/lib/theme';

/** No Android o BlurView precisa saber qual view está atrás dele. */
export const BlurTargetContext = createContext<RefObject<ComponentRef<typeof View> | null> | undefined>(undefined);

export function GlassCard({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const blurTarget = useContext(BlurTargetContext);

  return (
    <View style={styles.card}>
      <BlurView
        style={StyleSheet.absoluteFill}
        blurTarget={blurTarget}
        blurMethod="dimezisBlurViewSdk31Plus"
        intensity={48}
        tint="dark"
      />
      {/* Reflexo diagonal que dá o aspecto de vidro. */}
      <LinearGradient
        style={StyleSheet.absoluteFill}
        colors={['rgba(255,255,255,0.10)', 'rgba(255,255,255,0.02)', 'rgba(255,255,255,0.05)']}
        locations={[0, 0.45, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <View style={style}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 26,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.edge,
    borderTopColor: 'rgba(255, 255, 255, 0.18)',
  },
});
