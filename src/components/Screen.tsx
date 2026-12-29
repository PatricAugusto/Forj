import { BlurTargetView } from 'expo-blur';
import { useRef, type ComponentRef, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { Aurora } from './Aurora';
import { BlurTargetContext } from './GlassCard';

/** Fundo de luz + área segura. Nas abas, a borda de baixo já é da barra. */
export function Screen({ children, edges }: { children: ReactNode; edges?: Edge[] }) {
  const target = useRef<ComponentRef<typeof View>>(null);

  return (
    <View style={styles.fill}>
      <BlurTargetView ref={target} style={StyleSheet.absoluteFill}>
        <Aurora />
      </BlurTargetView>
      <BlurTargetContext.Provider value={target}>
        <SafeAreaView style={styles.fill} edges={edges}>
          {children}
        </SafeAreaView>
      </BlurTargetContext.Provider>
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
