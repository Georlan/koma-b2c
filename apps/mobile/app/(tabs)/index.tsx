import { useEffect, useState } from 'react';
import { Tabs, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { VITRINES_PALETTE } from '@koma-b2c/design-tokens/icons/vitrines';
import { CATEGORIES, SYNTHETIC_RESTAURANTS, type PrototypeRestaurant } from '@koma-b2c/domain';
import { usePrototype } from '../../src/PrototypeContext';
import { KomaIcon, komaCategoryIcon } from '../../src/components/KomaIcon';
import { KomaCatalogArt, type LocalTheme } from '../../src/components/KomaNativeEditorialArt';
import { KomandinhaLocal } from '../../src/components/KomandinhaLocal';
import { NativeDishRow, NativeLocalMenu, canOrderLocally, formatLocalMoney, type LocalSelection } from '../../src/components/NativeLocalMenu';

const CITY_OPTIONS = ['Limoeiro do Norte', 'Russas', 'Todas as cidades'];
type Category = (typeof CATEGORIES)[number]['id'];

function RestaurantPoster({ theme, restaurant, saved, lead, onOpen, onSave }: {
  theme: LocalTheme;
  restaurant: PrototypeRestaurant;
  saved: boolean;
  lead: boolean;
  onOpen: () => void;
  onSave: () => void;
}) {
  const palette = KOMA_TOKENS[theme];
  const open = canOrderLocally(restaurant);
  const state = !restaurant.isPartner || !restaurant.menu.length ? 'Só no guia' : open ? 'Aberto' : 'Fechado';
  const rating = restaurant.verifiedCount > 0 && restaurant.verifiedRating !== null
    ? restaurant.verifiedRating.toLocaleString('pt-BR', { minimumFractionDigits: 1 })
    : null;

  const action = restaurant.isPartner && restaurant.menu.length ? 'Ver cardápio' : 'Ver detalhes';
  const status = [state, rating && `${rating} de 5 em avaliações verificadas`].filter(Boolean).join('. ');

  return (
    <View style={[styles.poster, { borderColor: palette.border, backgroundColor: palette.panel }, lead && styles.posterLead]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${action} de ${restaurant.name}. ${status}`}
        onPress={onOpen}
        style={({ pressed }) => [lead ? styles.posterTop : styles.posterCompact, { opacity: pressed ? 0.78 : 1 }]}
      >
        <View style={[styles.posterArt, lead && styles.posterArtLead, { backgroundColor: palette.raised }]}>
          <KomaCatalogArt theme={theme} category={restaurant.category} imageUrl={restaurant.heroImageUrl} />
        </View>
        <View style={styles.posterInfo}>
        <Text style={[styles.restaurantName, lead && styles.restaurantNameLead, { color: palette.textPrimary }]}>{restaurant.name}</Text>
        <Text style={[styles.meta, { color: palette.textMuted }]}>{restaurant.category} · {restaurant.neighborhood}</Text>
        <View style={styles.posterMeta}>
          <Text style={[styles.meta, { color: open ? palette.accentText : palette.textMuted }]}>{state}</Text>
          {rating && (
            <View style={styles.inline}>
              <KomaIcon name="verified" size={15} color={palette.warmAccent} />
              <Text style={[styles.meta, styles.tabular, { color: palette.textSecondary }]}>{rating}</Text>
            </View>
          )}
        </View>
        <View style={styles.posterAction}>
          <Text style={[styles.meta, styles.semibold, { color: palette.accentText }]}>
            {action}
          </Text>
          <KomaIcon name="arrow" size={16} color={palette.accentText} />
        </View>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${saved ? 'Remover' : 'Salvar'} ${restaurant.name} em Quero Provar`}
        accessibilityState={{ selected: saved }}
        onPress={onSave}
        style={[styles.posterSave, lead && styles.posterSaveLead, { backgroundColor: saved ? palette.accentSoft : palette.card }]}
      >
        <KomaIcon name="bookmark" size={18} color={saved ? palette.accentText : palette.textPrimary} />
      </Pressable>
    </View>
  );
}

function FloatingBag({ theme, quantity, totalCents, onPress }: {
  theme: LocalTheme;
  quantity: number;
  totalCents: number;
  onPress: () => void;
}) {
  const palette = KOMA_TOKENS[theme];
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(1);

  useEffect(() => {
    progress.value = reducedMotion ? 1 : 0;
    if (!reducedMotion) progress.value = withTiming(1, { duration: KOMA_TOKENS.motion.cartMs });
  }, [quantity, progress, reducedMotion]);

  const feedback = useAnimatedStyle(() => ({
    opacity: 0.74 + progress.value * 0.26,
    transform: [{ translateY: (1 - progress.value) * 7 }],
  }));

  const label = quantity === 1 ? '1 item' : `${quantity} itens`;
  return (
    <Animated.View style={[styles.float, feedback]} pointerEvents="box-none">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Ver sacola, ${label}, ${formatLocalMoney(totalCents)}`}
        onPress={onPress}
        style={[styles.bagButton, { backgroundColor: palette.actionBg }]}
      >
        <View style={styles.inline}>
          <KomaIcon name="bag" size={22} color={palette.actionText} />
          <Text style={[styles.semibold, { color: palette.actionText }]}>Ver sacola</Text>
        </View>
        <Text style={[styles.tabular, styles.semibold, { color: palette.actionText }]}>{label} · {formatLocalMoney(totalCents)}</Text>
      </Pressable>
    </Animated.View>
  );
}

export default function InicioScreen() {
  const theme = useColorScheme() === 'light' ? 'light' : 'dark';
  const palette = KOMA_TOKENS[theme];
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [orderableOnly, setOrderableOnly] = useState(false);
  const [category, setCategory] = useState<Category>('Todas');
  const [city, setCity] = useState(CITY_OPTIONS[0]);
  const [choosingCity, setChoosingCity] = useState(false);
  const [selection, setSelection] = useState<LocalSelection | null>(null);
  const { savedIds, toggleSaved, addToCart, bag } = usePrototype();
  const bagQuantity = bag?.lines.reduce((total, line) => total + line.quantity, 0) ?? 0;
  const bagTotalCents = bag?.lines.reduce((total, line) => total + line.quantity * line.unitPriceCents, 0) ?? 0;
  const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR').trim();
  const query = normalize(search);
  const restaurants = SYNTHETIC_RESTAURANTS.filter((restaurant) =>
    (city === 'Todas as cidades' || restaurant.city === city) &&
    (category === 'Todas' || restaurant.category === category) &&
    (!orderableOnly || canOrderLocally(restaurant)) &&
    (!query || normalize(`${restaurant.name} ${restaurant.category} ${restaurant.neighborhood} ${restaurant.menu.map((item) => item.name).join(' ')}`).includes(query)),
  );
  const picks = restaurants.flatMap((restaurant) => canOrderLocally(restaurant)
    ? restaurant.menu.filter((item) => item.available !== false).slice(0, 1).map((item) => ({ restaurant, item }))
    : []);

  function chooseCity(value: string) {
    setCity(value);
    setCategory('Todas');
    setChoosingCity(false);
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.screen, { backgroundColor: palette.page }]}>
      <Tabs.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={[styles.pageContent, bagQuantity > 0 && styles.pageWithBag]}>
        <View style={[styles.topbar, { borderColor: palette.border }]}>
          <Text style={[styles.brand, { color: palette.textPrimary }]}>KÔMA <Text style={{ color: palette.accentText }}>Local</Text></Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Cidade, ${city}`}
            accessibilityState={{ expanded: choosingCity }}
            onPress={() => setChoosingCity((current) => !current)}
            style={styles.cityButton}
          >
            <KomaIcon name="pin" size={16} color={palette.accentText} />
            <Text style={[styles.meta, styles.semibold, { color: palette.textPrimary }]}>{city}</Text>
            <KomaIcon name="chevron" size={15} color={palette.textMuted} />
          </Pressable>
        </View>
        {choosingCity && (
          <View accessibilityRole="radiogroup" style={[styles.cityList, { backgroundColor: palette.card, borderColor: palette.border }]}>
            {CITY_OPTIONS.map((option) => (
              <Pressable
                key={option}
                accessibilityRole="radio"
                accessibilityState={{ checked: option === city }}
                onPress={() => chooseCity(option)}
                style={styles.cityOption}
              >
                <Text style={[styles.semibold, { color: option === city ? palette.accentText : palette.textPrimary }]}>{option}</Text>
                {option === city && <KomaIcon name="checked" size={17} color={palette.accentText} />}
              </Pressable>
            ))}
          </View>
        )}
        <View style={[styles.search, { backgroundColor: palette.raised, borderColor: palette.border }]}>
          <KomaIcon name="search" size={18} color={palette.textMuted} />
          <TextInput accessibilityLabel="Buscar pratos ou restaurantes" placeholder="Buscar prato ou restaurante"
            placeholderTextColor={palette.textMuted} value={search} onChangeText={setSearch}
            returnKeyType="search" style={[styles.searchInput, { color: palette.textPrimary }]} />
        </View>
        <View style={styles.directoryHeading}>
          <Text style={[styles.directoryKicker, { color: palette.accentText }]}>GUIA DE BAIRRO</Text>
          <Text accessibilityRole="header" style={[styles.directoryTitle, { color: palette.textPrimary }]}>
            {query ? 'Restaurantes encontrados' : 'Restaurantes próximos'}
          </Text>
          <Text style={[styles.meta, { color: palette.textMuted }]}>Em demonstração</Text>
        </View>
        <View style={styles.feedSection}>
          <View style={[styles.inline, { flexWrap: 'wrap' }]}>
            {([false, true] as const).map((only) => (
              <Pressable key={String(only)} accessibilityRole="button"
                accessibilityState={{ selected: orderableOnly === only }}
                onPress={() => setOrderableOnly(only)}
                style={{ minHeight: 44, justifyContent: 'center', borderRadius: 12, paddingHorizontal: 12,
                  backgroundColor: orderableOnly === only ? palette.actionBg : palette.raised }}>
                <Text style={[styles.semibold, { color: orderableOnly === only ? palette.actionText : palette.textPrimary }]}>
                  {only ? 'Aceita pedidos agora' : 'Todos'}
                </Text>
              </Pressable>
            ))}
          </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {CATEGORIES.map((entry) => {
            const selected = category === entry.id;
            return (
              <Pressable
                key={entry.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setCategory(entry.id)}
                style={[styles.category, { borderColor: selected ? palette.accentText : palette.border, backgroundColor: selected ? palette.accentSoft : palette.panel }]}
              >
                <View style={[styles.categoryGlyph, { backgroundColor: VITRINES_PALETTE.tile, borderColor: selected ? palette.actionBg : 'transparent', borderWidth: 1 }]}>
                  <KomaIcon name={komaCategoryIcon(entry.id)} treatment="editorial" size={22} />
                </View>
                <Text style={[styles.meta, styles.semibold, { color: selected ? palette.accentText : palette.textMuted }]}>{entry.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
          {restaurants.length > 0 ? (
            <View style={styles.posters}>
              {restaurants.map((restaurant, index) => (
                <RestaurantPoster
                  key={restaurant.id}
                  theme={theme}
                  restaurant={restaurant}
                  lead={!query && category === 'Todas' && index === 0 && !!restaurant.heroImageUrl}
                  saved={savedIds.includes(restaurant.id)}
                  onOpen={() => setSelection({ restaurant })}
                  onSave={() => toggleSaved(restaurant.id)}
                />
              ))}
            </View>
          ) : (
            <View style={styles.inline}>
              <KomandinhaLocal size={48} />
              <Text style={[styles.body, styles.screen, { color: palette.textMuted }]}>{orderableOnly ? 'Nenhum restaurante aceita pedidos agora com estes filtros.' : 'Sem restaurantes nesta categoria.'}</Text>
            </View>
          )}
        </View>
        {picks.length > 0 && (
          <View style={styles.feedSection}>
            <Text accessibilityRole="header" style={[styles.sectionHeading, { color: palette.textPrimary }]}>Da cozinha local</Text>
            {picks.map(({ restaurant, item }) => (
              <NativeDishRow key={item.id} theme={theme} item={item} restaurantName={restaurant.name} onPress={() => setSelection({ restaurant, item })} />
            ))}
          </View>
        )}
        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate('/explorar')}
          style={[styles.club, { backgroundColor: palette.accentSoft }]}
        >
          <KomaIcon name="club" size={32} color={palette.accentText} />
          <View style={styles.screen}>
            <Text style={[styles.semibold, { color: palette.textPrimary }]}>KÔMA Clube</Text>
            <Text style={[styles.meta, { color: palette.textMuted }]}>Benefícios de parceiros · Em demonstração</Text>
          </View>
          <KomaIcon name="arrow" size={18} color={palette.accentText} />
        </Pressable>
      </ScrollView>
      {bagQuantity > 0 && <FloatingBag theme={theme} quantity={bagQuantity} totalCents={bagTotalCents} onPress={() => router.navigate('/pedidos')} />}
      <NativeLocalMenu
        theme={theme}
        selection={selection}
        onSelection={setSelection}
        onClose={() => setSelection(null)}
        onAdd={addToCart}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  pageContent: { paddingHorizontal: 16, paddingBottom: 48, gap: 12 },
  pageWithBag: { paddingBottom: 94 },
  topbar: { minHeight: 52, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', columnGap: 8, borderBottomWidth: 1 },
  brand: { fontSize: 19, fontWeight: '900', letterSpacing: -0.7 },
  cityButton: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 4 },
  cityList: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 10 },
  cityOption: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  search: { minHeight: 46, borderWidth: 1, borderRadius: 11, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 9 },
  searchInput: { flex: 1, minHeight: 44, fontSize: 15 },
  directoryHeading: { gap: 3 },
  directoryKicker: { fontSize: 10, letterSpacing: 1.55, fontWeight: '800' },
  directoryTitle: { fontSize: 27, lineHeight: 30, fontWeight: '900', letterSpacing: -1.2 },
  feedSection: { gap: 10 },
  sectionHeading: { fontSize: 23, fontWeight: '800', letterSpacing: -0.75 },
  filters: { gap: 6, padding: 1 },
  category: { minHeight: 44, borderRadius: 10, paddingHorizontal: 8, alignItems: 'center', flexDirection: 'row', gap: 5, borderWidth: 1 },
  categoryGlyph: { width: 24, height: 25, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
  posters: { gap: 9 },
  poster: { borderWidth: 1, borderRadius: 13, overflow: 'hidden' },
  posterLead: { borderRadius: 18 },
  posterCompact: { flexDirection: 'row', gap: 9, padding: 7, minHeight: 110 },
  posterTop: { flexDirection: 'column' },
  posterArt: { height: 102, width: 102, overflow: 'hidden', borderRadius: 9 },
  posterArtLead: { height: 158, width: '100%', borderRadius: 0 },
  posterInfo: { flex: 1, minWidth: 0, paddingVertical: 7, paddingHorizontal: 5 },
  posterSave: { position: 'absolute', top: 8, left: 8, minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  posterSaveLead: { left: undefined, right: 9, top: 9 },
  restaurantName: { fontSize: 17, fontWeight: '800', letterSpacing: -0.5 },
  restaurantNameLead: { fontSize: 23 },
  meta: { fontSize: 12, lineHeight: 18 },
  posterAction: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 5 },
  posterMeta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 9, marginTop: 2 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  semibold: { fontWeight: '700' },
  tabular: { fontVariant: ['tabular-nums'] },
  body: { fontSize: 14 },
  float: { position: 'absolute', left: 16, right: 16, bottom: 19 },
  bagButton: { minHeight: 48, borderRadius: 12, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 5, padding: 12 },
  club: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12 },
});
