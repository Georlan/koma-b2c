import { useEffect, useMemo, useRef } from 'react';
import { AccessibilityInfo, findNodeHandle, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { cancelAnimation, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { KOMI_CAMPAIGN_INKS, KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { KomaIcon } from './KomaIcon';
import type { LocalTheme } from './KomaNativeEditorialArt';

export function NativeRestaurantInfoSheet({ theme, restaurant, status, stateColor, rows, onClose }: {
  theme: LocalTheme;
  restaurant: string;
  status: string;
  stateColor: string;
  rows: ReadonlyArray<readonly [string, string | undefined | null]>;
  onClose: () => void;
}) {
  const p = KOMI_TOKENS[theme];
  const { bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const close = useRef(onClose);
  close.current = onClose;
  const y = useSharedValue(reduced ? 0 : 16);
  const title = useRef<Text>(null);
  const requestClose = () => close.current();
  const motion = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  // Android Modals have their own native root. Drive the handle on the UI
  // thread inside that root instead of handing off a moving JS responder.
  const drag = useMemo(() => Gesture.Pan()
    .withTestId('native-restaurant-info-drag')
    .maxPointers(1)
    .activeOffsetY(5)
    .failOffsetX([-15, 15])
    .onStart(() => cancelAnimation(y))
    .onUpdate(event => { if (!reduced) y.value = Math.max(0, event.translationY); })
    .onEnd((event, success) => {
      if (!success) return;
      if (event.translationY > 72 || (event.translationY > 28 && event.velocityY > 1000)) {
        if (reduced) runOnJS(requestClose)();
        else y.value = withTiming(Math.max(event.translationY + 20, height * .8), { duration: 140 }, finished => {
          if (finished) runOnJS(requestClose)();
        });
      } else y.value = reduced ? 0 : withTiming(0, { duration: 160 });
    })
    .onFinalize((_, success) => {
      if (!success) y.value = reduced ? 0 : withTiming(0, { duration: 140 });
    }), [height, reduced, y]);

  useEffect(() => {
    if (!reduced) y.value = withTiming(0, { duration: 185 });
    const frame = requestAnimationFrame(() => {
      const node = findNodeHandle(title.current);
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    });
    return () => { cancelAnimationFrame(frame); cancelAnimation(y); };
  }, [reduced, y]);

  return (
    <GestureHandlerRootView testID="native-restaurant-info-sheet" style={styles.overlay}>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: KOMI_CAMPAIGN_INKS.shadow, opacity: .42 }]} />
      <Pressable onPress={onClose} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        style={StyleSheet.absoluteFill} />
      <Animated.View accessibilityViewIsModal style={[styles.sheet, {
        maxHeight: Math.max(140, height * .79), backgroundColor: p.panel, borderColor: p.border,
        paddingBottom: Math.max(14, bottom),
      }, !reduced && motion]}>
        <GestureDetector gesture={drag}>
          <View testID="native-restaurant-info-handle" collapsable={false} style={styles.handleArea}>
            <View style={[styles.handle, { backgroundColor: p.border }]} />
          </View>
        </GestureDetector>
        <View style={styles.header}>
          <Text ref={title} accessibilityRole="header" style={[styles.title, { color: p.textPrimary }]}>Informações da loja</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Fechar informações da loja" onPress={onClose} style={styles.touch}>
            <KomaIcon name="close" size={20} color={p.textPrimary} />
          </Pressable>
        </View>
        <ScrollView style={styles.bodyScroll} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
          <View style={styles.identity}>
            <Text style={[styles.name, { color: p.textPrimary }]}>{restaurant}</Text>
            <Text style={[styles.detail, { color: stateColor }]}>{status}</Text>
          </View>
          {rows.flatMap(([label, value]) => value ? [
            <View key={label} style={[styles.row, { borderColor: p.border }]}>
              <Text style={[styles.label, { color: p.textPrimary }]}>{label}</Text>
              <Text style={[styles.detail, { color: p.textSecondary }]}>{value}</Text>
            </View>,
          ] : [])}
        </ScrollView>
      </Animated.View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'flex-end', zIndex: 3 },
  sheet: { borderTopLeftRadius: 22, borderTopRightRadius: 22, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 16, overflow: 'hidden' },
  handleArea: { minHeight: 28, alignItems: 'center', justifyContent: 'center' },
  handle: { width: 34, height: 4, borderRadius: 2 },
  header: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'space-between' },
  title: { flex: 1, fontSize: 19, fontWeight: '800', letterSpacing: -.3 },
  touch: { minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'center' },
  bodyScroll: { flexGrow: 0, flexShrink: 1 },
  body: { paddingBottom: 8 },
  identity: { gap: 4, paddingBottom: 12 },
  name: { fontSize: 15, fontWeight: '700' },
  row: { paddingTop: 8, paddingBottom: 8, gap: 3, borderTopWidth: StyleSheet.hairlineWidth },
  label: { fontSize: 12, fontWeight: '700' },
  detail: { fontSize: 13, lineHeight: 18, fontVariant: ['tabular-nums'] },
});
