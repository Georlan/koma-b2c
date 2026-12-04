import { useEffect, useMemo, useRef, useState } from 'react';
import { Image, Modal, PanResponder, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import Animated, { cancelAnimation, FadeIn, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { homeDiscoveryImage, homeDiscoveryStatus, type homeDiscover } from '@koma-b2c/domain/prototype-home-discovery';
import { KomaIcon } from './KomaIcon';
import type { LocalTheme } from './KomaNativeEditorialArt';
import { NativeFeedTitle, nativeFeedStyles } from './NativeHomeFeed';

type Item = ReturnType<typeof homeDiscover>[number];
const photos = {
  '/images/burger-hero.jpg': require('../../../web/public/images/burger-hero.jpg'),
  '/images/komi-descoberta-regional.webp': require('../../../web/public/images/komi-descoberta-regional.webp'),
  '/images/store-photo-preview/praca.webp': require('../../../web/public/images/store-photo-preview/praca.webp'),
} as const;

function NativeDiscoveryCard({ item, theme, saved, open, toggle, width, city, title }: {
  item: Item; theme: LocalTheme; saved: boolean; city: string; width?: number; title: string;
  open: () => void; toggle: () => void;
}) {
  const p = KOMI_TOKENS[theme], reduced = useReducedMotion();
  const scale = useSharedValue(1);
  const motion = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const photo = homeDiscoveryImage(item.store, { prototypeIllustrations: true });
  const showReason = !width || item.reason.startsWith('Você gosta de') ||
    (title !== 'Hora do almoço' && item.reason.startsWith('Ideia para'));
  const source = photo && photos[photo.url as keyof typeof photos];
  const status = homeDiscoveryStatus(item.status);
  const Reason = reduced ? Text : Animated.Text;
  return <View style={width ? { width } : undefined}>
    <Pressable accessibilityRole="button" accessibilityLabel={`Ver ${item.store.name}. ${status}`} accessibilityHint={showReason ? item.reason : undefined} onPress={open} style={({ pressed }) => [width ? styles.vertical : styles.horizontal, pressed && { opacity: .82 }]}>
      {(Boolean(source) || Boolean(width)) && <View style={[styles.picture, width ? styles.pictureRail : styles.pictureSingle, { backgroundColor: p.raised }]}>
        {source ? <Image source={source} resizeMode="cover" accessible={false} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} /> : <KomaIcon name="empty-search" size={25} color={p.textMuted} />}
        {!!photo?.illustrative && <Text style={[styles.credit, { backgroundColor: p.page, color: p.textPrimary }]}>Foto ilustrativa</Text>}
      </View>}
      <View style={styles.cardCopy}>
      <Text style={[styles.cardName, { color: p.textPrimary }]}>{item.store.name}</Text>
      <Text style={[styles.detail, { color: p.textMuted }]}>{city === 'Todas as cidades' ? item.store.city : item.store.neighborhood}</Text>
      <Text style={[styles.detail, { color: p.textSecondary, fontWeight: '700' }]}>{status}</Text>
      {showReason && <Reason key={item.reason} entering={reduced ? undefined : FadeIn.duration(160)} style={[styles.detail, { color: p.textMuted }]}>
        {item.reason}
      </Reason>}
      </View>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={`${saved ? 'Remover' : 'Salvar'} ${item.store.name} ${saved ? 'de' : 'em'} Quero Provar`}
      accessibilityState={{ selected: saved }} style={styles.save} onPress={() => {
        if (!reduced) { cancelAnimation(scale); scale.value = withSequence(withTiming(1.17, { duration: 95 }), withTiming(1, { duration: 130 })); }
        toggle();
      }}>
      <Animated.View style={[styles.saveDisk, { backgroundColor: p.panel }, motion]}>
        <KomaIcon name="bookmark" size={18} color={saved ? p.accentText : p.textPrimary} />
      </Animated.View>
    </Pressable>
  </View>;
}

type ScrollMemory = { current: Map<string, number> };

function NativeCollectionRail({ children, city, width, scrollMemory }: {
  children: React.ReactNode; city: string; width: number; scrollMemory: ScrollMemory;
}) {
  const track = useRef<ScrollView>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => track.current?.scrollTo({ x: scrollMemory.current.get(city) ?? 0, animated: false }));
    return () => cancelAnimationFrame(frame);
  }, [city, scrollMemory]);
  return <ScrollView horizontal ref={track} decelerationRate="fast" snapToInterval={width + 10} disableIntervalMomentum
    showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" scrollEventThrottle={32} contentContainerStyle={styles.cards}
    onScroll={event => scrollMemory.current.set(city, event.nativeEvent.contentOffset.x)}>{children}</ScrollView>;
}

export function NativeHomeDiscovery({ title, city, scrollMemory, items, theme, savedIds, onOpen, onSave, onLayout }: {
  title: string; city: string; scrollMemory: ScrollMemory;
  items: Item[]; theme: LocalTheme; savedIds: string[]; onOpen: (value: PrototypeRestaurant) => void;
  onSave: (id: string) => void;
  onLayout: (event: LayoutChangeEvent) => void;
}) {
  const p = KOMI_TOKENS[theme], viewport = useWindowDimensions();
  if (!items.length) return null;
  const width = Math.round(Math.min(210, Math.max(164, (viewport.width - 32) * .62)));
  const cards = items.map(item => <NativeDiscoveryCard key={item.store.id} item={item} theme={theme} city={city} title={title}
    width={items.length > 1 ? width : undefined} saved={savedIds.includes(item.store.id)}
    open={() => onOpen(item.store)} toggle={() => onSave(item.store.id)} />);
  return <View style={nativeFeedStyles.block} onLayout={onLayout}>
    <NativeFeedTitle title={title} p={p} />
    {items.length > 1 ? <NativeCollectionRail key={city} city={city} width={width} scrollMemory={scrollMemory}>{cards}</NativeCollectionRail> : cards}
  </View>;
}

// Native counterpart to the Home's LocalDialog sheet. The handle owns the
// vertical gesture; the options can scroll without competing with it.
export function NativeHomePreferenceSheet({ theme, preferences, options, onApply, onClose }: {
  theme: LocalTheme; preferences: string[]; options: { id: string; label: string }[];
  onApply: (value: string[]) => void; onClose: () => void;
}) {
  const insets = useSafeAreaInsets(), p = KOMI_TOKENS[theme], reduced = useReducedMotion();
  const [draft, setDraft] = useState(preferences);
  const y = useSharedValue(0);
  const current = useRef(onClose); current.current = onClose;
  const requestClose = () => current.current();
  const gesture = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => g.dy > 4 && Math.abs(g.dy) > Math.abs(g.dx),
    onPanResponderGrant: () => cancelAnimation(y),
    onPanResponderMove: (_, g) => { y.value = Math.max(0, g.dy); },
    onPanResponderRelease: (_, g) => {
      if (g.dy > 80) {
        if (reduced) requestClose();
        else y.value = withTiming(340, { duration: 140 }, finished => { if (finished) runOnJS(requestClose)(); });
      } else y.value = reduced ? 0 : withTiming(0, { duration: 170 });
    },
    onPanResponderTerminate: () => { y.value = reduced ? 0 : withTiming(0, { duration: 130 }); },
  }), [reduced, y]);
  const motion = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Modal transparent animationType={reduced ? 'none' : 'fade'} onRequestClose={onClose}>
    <View style={styles.modal}>
      <Pressable accessibilityElementsHidden importantForAccessibility="no" style={StyleSheet.absoluteFill} onPress={onClose} />
      <Animated.View accessibilityViewIsModal style={[styles.sheet, { backgroundColor: p.panel, paddingBottom: Math.max(insets.bottom, 14) }, motion]}>
        <View style={styles.grab} {...gesture.panHandlers}><View style={[styles.handle, { backgroundColor: p.border }]} /></View>
        <View style={styles.head}>
          <Text accessibilityRole="header" style={[styles.heading, { color: p.textPrimary }]}>O que você gosta?</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Fechar preferências" style={styles.touch} onPress={onClose}>
            <KomaIcon name="close" size={21} color={p.textPrimary} />
          </Pressable>
        </View>
        <Text style={[styles.detail, { color: p.textMuted, marginBottom: 12 }]}>Escolha o que quer ver mais, sem criar conta.</Text>
        <ScrollView contentContainerStyle={styles.options}>
          {options.map(({ id, label }) => {
            const active = draft.includes(id);
            return <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected: active }}
              style={[styles.chip, { backgroundColor: active ? p.accentSoft : p.raised, borderColor: active ? p.actionBg : p.border }]}
              onPress={() => setDraft(v => v.includes(id) ? v.filter(x => x !== id) : [...v, id])}>
              <Text style={{ color: active ? p.accentText : p.textPrimary, fontWeight: '600' }}>{label}</Text>
            </Pressable>;
          })}
        </ScrollView>
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" disabled={!draft.length} style={styles.touch} onPress={() => setDraft([])}>
            <Text style={{ color: draft.length ? p.accentText : p.textMuted }}>Limpar</Text>
          </Pressable>
          <Pressable accessibilityRole="button" style={[styles.chip, { backgroundColor: p.actionBg, borderColor: p.actionBg }]} onPress={() => onApply(draft)}>
            <Text style={{ color: p.actionText, fontWeight: '700' }}>Aplicar</Text>
          </Pressable>
        </View>
      </Animated.View>
    </View>
  </Modal>;
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  heading: { fontSize: 19, fontWeight: '700', letterSpacing: -.4, flexShrink: 1 },
  touch: { minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 },
  cards: { gap: 10, paddingBottom: 5 },
  horizontal: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingRight: 44, minHeight: 76 },
  vertical: { gap: 6 },
  cardCopy: { flexShrink: 1 },
  picture: { borderRadius: 10, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  pictureSingle: { width: 80, height: 80, flexShrink: 0 },
  pictureRail: { width: '100%', aspectRatio: 4 / 3 },
  credit: { position: 'absolute', right: 5, bottom: 5, borderRadius: 4, fontSize: 9, padding: 3 },
  cardName: { fontSize: 15, fontWeight: '700', marginTop: 5 },
  detail: { fontSize: 11, lineHeight: 15, marginTop: 2 },
  save: { position: 'absolute', right: 0, top: 0, width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  saveDisk: { width: 33, height: 33, borderRadius: 17, justifyContent: 'center', alignItems: 'center' },
  modal: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,.45)' },
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingHorizontal: 16, maxHeight: '78%' },
  grab: { minHeight: 30, alignItems: 'center', justifyContent: 'center' },
  handle: { width: 32, height: 4, borderRadius: 3 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 10, borderWidth: 1 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 10, marginTop: 14 },
});
