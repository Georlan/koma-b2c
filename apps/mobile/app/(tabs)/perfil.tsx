import { renaissanceQA } from '../../src/renaissance/gate';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, findNodeHandle, Pressable, ScrollView, Text, View, useColorScheme } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { getJournalDish, getJournalStore, getVisitedStores, journalDishKey, MAX_FAVORITES } from '@koma-b2c/domain/prototype-journal';
import { usePrototype } from '../../src/PrototypeContext';
import { JourneyAction, JourneyHeading, journeyStyles as styles } from '../../src/components/NativeJourney';
import { KomaIcon } from '../../src/components/KomaIcon';
import { NativeQaBuildInfo } from '../../src/components/NativeQaBuildInfo';
import { NativeLocalMenu, type LocalSelection } from '../../src/components/NativeLocalMenu';

export default function PerfilScreen() {
  if (renaissanceQA) {
    const { Profile } = require('../../src/renaissance/identity') as typeof import('../../src/renaissance/identity');
    return <Profile />;
  }
  return <StandardPerfilScreen />;
}

function StandardPerfilScreen() {
  const theme = useColorScheme() === 'light' ? 'light' : 'dark';
  const palette = KOMI_TOKENS[theme];
  const router = useRouter();
  const { savedIds, toggleSaved, journal, toggleFavorite, addToCart, setJournalSelection } = usePrototype();
  const { secao, origem } = useLocalSearchParams<{ secao?: string; origem?: string }>();
  const [backTo, setBackTo] = useState<'inicio' | 'explorar' | null>(null);
  const scroll = useRef<ScrollView>(null);
  const savedHeading = useRef<Text>(null);
  const savedY = useRef<number | null>(null);
  function focusSaved() {
    if (savedY.current === null) return;
    scroll.current?.scrollTo({ y: savedY.current, animated: false });
    const heading = findNodeHandle(savedHeading.current);
    if (heading) AccessibilityInfo.setAccessibilityFocus(heading);
  }
  useEffect(() => {
    if (secao !== 'quero-provar') return;
    setBackTo(origem === 'explorar' ? 'explorar' : 'inicio');
    const frame = requestAnimationFrame(() => {
      focusSaved();
      router.setParams({ secao: '', origem: '' });
    });
    return () => cancelAnimationFrame(frame);
  }, [secao, origem, router]);
  const [selection, setSelection] = useState<LocalSelection | null>(null);
  const visited = getVisitedStores(journal.entries);
  const dishes = [...new Set([...journal.favoriteDishes, ...journal.entries.map(journalDishKey).filter(Boolean)])];
  const places = [...new Set([...journal.favoriteStores, ...visited])];

  function star(kind: 'favoriteStores' | 'favoriteDishes', id: string, name: string) {
    const selected = journal[kind].includes(id);
    const disabled = !selected && journal[kind].length >= MAX_FAVORITES;
    return <Pressable accessibilityRole="button" accessibilityLabel={`${selected ? 'Remover dos favoritos' : 'Favoritar'} ${name}`}
      accessibilityState={{ selected, disabled }} disabled={disabled} onPress={() => toggleFavorite(kind, id)}
      style={[styles.action, { backgroundColor: selected ? palette.accentSoft : palette.raised,
        borderColor: selected ? palette.actionBg : palette.border, opacity: disabled ? .55 : 1 }]}>
      <KomaIcon name="star" size={20} color={selected ? palette.accentText : palette.textMuted} />
    </Pressable>;
  }

  return <SafeAreaView style={{ flex: 1, backgroundColor: palette.page }} edges={['top', 'left', 'right']}>
    <ScrollView ref={scroll} contentContainerStyle={styles.content}>
      <JourneyHeading title="Perfil Gastronômico" description="Seu gosto, visita por visita." palette={palette} />
      <View style={styles.section}>
        <Text style={{ color: palette.textSecondary, fontVariant: ['tabular-nums'] }}>
          {journal.entries.length} visitas · {visited.length} lugares do Guia
        </Text>
        <JourneyAction label="Ver diário" palette={palette} onPress={() => router.navigate('/registrar')} />
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={[styles.sectionTitle, { color: palette.textPrimary }]}>Restaurantes favoritos · {journal.favoriteStores.length}/{MAX_FAVORITES}</Text>
        {places.length === 0 && <Text style={{ color: palette.textMuted }}>Registre uma visita para escolher seus favoritos.</Text>}
        {places.map(id => {
          const restaurant = getJournalStore(id);
          return restaurant && <View key={id} style={[styles.row, { borderColor: palette.border }]}>
            <Text style={[styles.label, { color: palette.textPrimary, flex: 1 }]}>{restaurant.name}</Text>
            {star('favoriteStores', id, restaurant.name)}
          </View>;
        })}
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={[styles.sectionTitle, { color: palette.textPrimary }]}>Pratos favoritos · {journal.favoriteDishes.length}/{MAX_FAVORITES}</Text>
        {dishes.length === 0 && <Text style={{ color: palette.textMuted }}>Inclua um prato do cardápio ao registrar a visita.</Text>}
        {dishes.map(key => {
          const dish = getJournalDish(key);
          return dish && <View key={key} style={[styles.row, { borderColor: palette.border }]}>
            <View style={{ flex: 1 }}><Text style={[styles.label, { color: palette.textPrimary }]}>{dish.item.name}</Text>
              <Text style={[styles.muted, { color: palette.textMuted }]}>{dish.restaurant.name}</Text></View>
            {star('favoriteDishes', key, dish.item.name)}
          </View>;
        })}
      </View>
      <View style={styles.section} onLayout={event => {
        savedY.current = event.nativeEvent.layout.y;
        if (secao === 'quero-provar') requestAnimationFrame(focusSaved);
      }}>
        <Text ref={savedHeading} accessibilityRole="header" style={[styles.sectionTitle, { color: palette.textPrimary }]}>Quero Provar ({savedIds.length})</Text>
        {backTo && <JourneyAction label={backTo === 'explorar' ? 'Voltar ao Guia' : 'Voltar ao início'} palette={palette} onPress={() => {
          setBackTo(null);
          router.navigate(backTo === 'explorar' ? '/explorar' : '/');
        }} />}
        {savedIds.length === 0 && <Text accessibilityLiveRegion="polite" style={{ color: palette.textMuted }}>Nenhum restaurante salvo.</Text>}
        {savedIds.map(id => {
          const restaurant = getJournalStore(id);
          return restaurant && <View key={id} style={[styles.row, { borderColor: palette.border }]}>
            <Pressable accessibilityRole="button" style={{ flex: 1, minHeight: 44, justifyContent: 'center' }}
              onPress={() => setSelection({ restaurant })}>
              <Text style={[styles.label, { color: palette.textPrimary }]}>{restaurant.name}</Text>
              <Text style={[styles.muted, { color: palette.textMuted }]}>{restaurant.city}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={`Remover ${restaurant.name} de Quero Provar`}
              style={[styles.action, { backgroundColor: palette.raised, borderColor: palette.border }]} onPress={() => toggleSaved(id)}>
              <KomaIcon name="bookmark" size={18} color={palette.accentText} />
            </Pressable>
          </View>;
        })}
      </View>
      <NativeQaBuildInfo palette={palette} />
    </ScrollView>
    <NativeLocalMenu theme={theme} selection={selection} onSelection={setSelection} onClose={() => setSelection(null)} onAdd={addToCart}
      onRegister={(restaurant, item) => { setJournalSelection({ restaurantId: restaurant.id, itemId: item?.id ?? '' }); router.navigate('/registrar'); }} />
  </SafeAreaView>;
}
