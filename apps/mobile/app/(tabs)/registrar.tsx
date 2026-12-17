import { renaissanceQA } from '../../src/renaissance/gate';
import { useEffect, useState } from 'react';
import { ScrollView, Text, TextInput, View, useColorScheme } from 'react-native';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { formatVisitDate, getJournalStore, getJournalVisitName } from '@koma-b2c/domain/prototype-journal';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePrototype } from '../../src/PrototypeContext';
import { JourneyAction, JourneyHeading, journeyStyles as styles } from '../../src/components/NativeJourney';

export default function RegistrarScreen() {
  if (renaissanceQA) {
    const { Diary } = require('../../src/renaissance/identity') as typeof import('../../src/renaissance/identity');
    return <Diary />;
  }
  return <StandardRegistrarScreen />;
}

function StandardRegistrarScreen() {
  const palette = KOMI_TOKENS[useColorScheme() === 'light' ? 'light' : 'dark'];
  const { journal, journalSelection, setJournalSelection, addVisit } = usePrototype();
  const [restaurantId, setRestaurantId] = useState('');
  const [itemId, setItemId] = useState('');
  const [dishName, setDishName] = useState('');
  const [restaurantName, setRestaurantName] = useState('');
  const [date, setDate] = useState('');
  const [note, setNote] = useState('');
  const [rating, setRating] = useState<number | null>(null);
  const [showPlaces, setShowPlaces] = useState(false);
  const [showDishes, setShowDishes] = useState(false);
  const [feedback, setFeedback] = useState('');
  const restaurant = getJournalStore(restaurantId);
  const manual = restaurantId === 'manual';
  const inputTheme = { backgroundColor: palette.input, borderColor: palette.border, color: palette.textPrimary };

  function selectRestaurant(id: string, selectedItemId = '') {
    setRestaurantId(id);
    setItemId(selectedItemId);
    setDishName('');
    setRestaurantName('');
    setShowPlaces(false);
    setShowDishes(false);
    setFeedback('');
  }

  useEffect(() => {
    if (journalSelection) {
      selectRestaurant(journalSelection.restaurantId, journalSelection.itemId);
      setJournalSelection(null);
    }
  }, [journalSelection, setJournalSelection]);

  function submit() {
    const accepted = addVisit({ restaurantId: manual ? '' : restaurantId, restaurantName, itemId, dishName, date, rating, note });
    if (!accepted) { setFeedback('Confira a data. A visita precisa ter acontecido até hoje.'); return; }
    setFeedback('Experiência salva no diário.');
    setItemId('');
    setDishName('');
    setDate('');
    setRating(null);
    setNote('');
  }

  return <SafeAreaView style={{ flex: 1, backgroundColor: palette.page }} edges={['top', 'left', 'right']}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      <JourneyHeading title="Diário Gastronômico" description="Seu caderno de visitas e pratos." palette={palette} />
      <View style={[styles.card, { backgroundColor: palette.panel, borderColor: palette.border }]}>
        <Text accessibilityRole="header" style={[styles.sectionTitle, { color: palette.textPrimary }]}>Registrar visita</Text>
        <Text style={[styles.label, { color: palette.textPrimary }]}>Restaurante</Text>
        <JourneyAction label={restaurant?.name ?? (manual ? 'Outro restaurante' : 'Escolher restaurante')} selected={showPlaces} palette={palette} onPress={() => setShowPlaces(!showPlaces)} />
        {showPlaces && SYNTHETIC_RESTAURANTS.map(store =>
          <JourneyAction key={store.id} label={`${store.name} · ${store.city}`} palette={palette}
            selected={restaurantId === store.id} onPress={() => selectRestaurant(store.id)} />)}
        {showPlaces && <JourneyAction label="Outro restaurante" palette={palette}
          selected={manual} onPress={() => selectRestaurant('manual')} />}
        {manual && <TextInput accessibilityLabel="Nome do restaurante" placeholder="Nome do restaurante"
          placeholderTextColor={palette.textMuted} value={restaurantName} maxLength={100} onChangeText={setRestaurantName}
          style={[styles.input, inputTheme]} />}
        {(restaurant || manual) && <View style={styles.section}>
          <Text style={[styles.label, { color: palette.textPrimary }]}>Prato (opcional)</Text>
          {restaurant?.menu.length ? <>
            <JourneyAction label={restaurant.menu.find(item => item.id === itemId)?.name ?? 'Toda a visita'} selected={showDishes}
              palette={palette} onPress={() => setShowDishes(!showDishes)} />
            {showDishes && [{ id: '', name: 'Toda a visita' }, ...restaurant.menu].map(item =>
              <JourneyAction key={item.id} label={item.name} palette={palette} selected={item.id === itemId}
                onPress={() => { setItemId(item.id); setShowDishes(false); }} />)}
          </> : <TextInput accessibilityLabel="Prato (opcional)" value={dishName} maxLength={100}
            onChangeText={setDishName} style={[styles.input, inputTheme]} />}
        </View>}
        <Text style={[styles.label, { color: palette.textPrimary }]}>Data da visita (hoje por padrão)</Text>
        <TextInput accessibilityLabel="Data da visita" placeholder="AAAA-MM-DD" placeholderTextColor={palette.textMuted}
          value={date} maxLength={10} onChangeText={setDate} style={[styles.input, inputTheme]} />
        <Text style={[styles.label, { color: palette.textPrimary }]}>Sua nota (opcional)</Text>
        <View style={styles.wrap}>
          {[1, 2, 3, 4, 5].map(value => <JourneyAction key={value} label={String(value)} palette={palette}
            selected={rating === value} onPress={() => setRating(rating === value ? null : value)} />)}
        </View>
        <Text style={[styles.label, { color: palette.textPrimary }]}>Anotação (opcional)</Text>
        <TextInput accessibilityLabel="Anotação" multiline value={note} maxLength={400}
          onChangeText={setNote} style={[styles.input, inputTheme]} />
        <JourneyAction label="Salvar experiência" palette={palette} onPress={submit} primary disabled={(!restaurant && !manual) || (manual && !restaurantName.trim())} />
        <Text style={[styles.muted, { color: palette.textMuted }]}>Registro pessoal no aplicativo.</Text>
        {feedback ? <Text accessibilityLiveRegion="polite" style={{ color: palette.accentText }}>{feedback}</Text> : null}
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={[styles.sectionTitle, { color: palette.textPrimary }]}>Suas visitas</Text>
        {!journal.entries.length && <Text style={[styles.muted, { color: palette.textMuted }]}>Sua primeira visita aparece aqui.</Text>}
        {journal.entries.map(entry => <View key={entry.id} style={[styles.card, { borderColor: palette.border }]}>
          <Text style={[styles.label, { color: palette.textPrimary }]}>{getJournalVisitName(entry)}</Text>
          <Text style={[styles.muted, { color: palette.textMuted }]}>{formatVisitDate(entry.date)}{entry.rating === null ? '' : ` · ${entry.rating}/5`}</Text>
          {entry.dishName ? <Text style={{ color: palette.textSecondary }}>{entry.dishName}</Text> : null}
          {entry.note ? <Text style={{ color: palette.textSecondary }}>{entry.note}</Text> : null}
        </View>)}
      </View>
    </ScrollView>
  </SafeAreaView>;
}
