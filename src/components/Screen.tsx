import { BlurTargetView } from 'expo-blur';
import { useRef, type ComponentRef, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Aurora } from './Aurora';
import { BlurTargetContext } from './GlassCard';

/** Fundo de luz + área segura. O `overlay` fica por cima de tudo, fora da área segura. */
export function Screen({ children, overlay }: { children: ReactNode; overlay?: ReactNode }) {
  const target = useRef<ComponentRef<typeof View>>(null);

  return (
    <View style={styles.fill}>
      <BlurTargetView ref={target} style={StyleSheet.absoluteFill}>
        <Aurora />
      </BlurTargetView>
      <BlurTargetContext.Provider value={target}>
        <SafeAreaView style={styles.fill}>{children}</SafeAreaView>
        {overlay}
      </BlurTargetContext.Provider>
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
