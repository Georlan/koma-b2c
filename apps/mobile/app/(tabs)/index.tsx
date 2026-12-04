import { useEffect, useState } from 'react';
import { Tabs, useRouter } from 'expo-router';
import { AppState, Image, Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useColorScheme, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { VITRINES_PALETTE } from '@koma-b2c/design-tokens/icons/vitrines';
import { CATEGORIES, getPrototypeDiscoveryCategories, SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { findPrototypeHomeMoment } from '@koma-b2c/domain/prototype-home-moment';
import { findPrototypePromotion } from '@koma-b2c/domain/prototype-promotion';
import { LOCAL_CITIES, usePrototype, type LocalCity } from '../../src/PrototypeContext';
import { KomaVitrine25d } from '../../src/components/KomaVitrine25d';
import { KomaIcon, komaCategoryIcon } from '../../src/components/KomaIcon';
import { KomaCatalogArt, type LocalTheme } from '../../src/components/KomaNativeEditorialArt';
import { HomeEditorialBanner } from '../../src/components/HomeEditorialBanner';
import { NativeRestaurantPoster } from '../../src/components/NativeRestaurantPoster';
import { NativeDishRow, NativeLocalMenu, canOrderLocally, formatLocalMoney, type LocalSelection } from '../../src/components/NativeLocalMenu';

type Category = (typeof CATEGORIES)[number]['id'];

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
  const { width } = useWindowDimensions();
  const [momentClock, setMomentClock] = useState(() => new Date());
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const update = () => {
      if (timer !== undefined) clearTimeout(timer);
      const current = new Date();
      setMomentClock(current);
      timer = setTimeout(update, 60_000 - current.getTime() % 60_000);
    };
    update();
    const subscription = AppState.addEventListener('change', (state) => { if (state === 'active') update(); });
    return () => { if (timer !== undefined) clearTimeout(timer); subscription.remove(); };
  }, []);
  const [orderableOnly, setOrderableOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category>('Todas');
  const [choosingCity, setChoosingCity] = useState(false);
  const [selection, setSelection] = useState<LocalSelection | null>(null);
  const { city, setCity, savedIds, toggleSaved, addToCart, bag } = usePrototype();
  const bagQuantity = bag?.lines.reduce((total, line) => total + line.quantity, 0) ?? 0;
  const bagTotalCents = bag?.lines.reduce((total, line) => total + line.quantity * line.unitPriceCents, 0) ?? 0;
  const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR').trim();
  const query = normalize(search);
  const cityRestaurants = SYNTHETIC_RESTAURANTS.filter((restaurant) => city === 'Todas as cidades' || restaurant.city === city);
  const relevantCategories = getPrototypeDiscoveryCategories(cityRestaurants);
  const restaurants = cityRestaurants.filter((restaurant) =>
    (category === 'Todas' || restaurant.category === category) &&
    (!orderableOnly || canOrderLocally(restaurant)) &&
    (!query || normalize(`${restaurant.name} ${restaurant.category} ${restaurant.neighborhood} ${restaurant.menu.map((item) => item.name).join(' ')}`).includes(query)),
  );
  const showBanner = !query && category === 'Todas' && !orderableOnly && cityRestaurants.length > 0;
  const cardWidth = Math.min((width - 42) / 2, 320);
  const promotion = !query && category === 'Todas' ? findPrototypePromotion(restaurants) : null;
  const moment = showBanner ? findPrototypeHomeMoment(
    cityRestaurants, momentClock, promotion && { restaurantId: promotion.restaurant.id, itemId: promotion.item.id },
  ) : null;
  const picks = restaurants.flatMap((restaurant) => canOrderLocally(restaurant)
    ? restaurant.menu.filter((item) => item.available !== false && (!query || normalize(item.name).includes(query))).slice(0, 2).map((item) => ({ restaurant, item }))
    : []);

  function openExplore(mode: 'pratos' | 'restaurantes' = 'pratos') {
    Keyboard.dismiss();
    router.navigate({ pathname: '/explorar', params: { mode } });
  }

  function chooseCity(value: LocalCity) {
    setCity(value);
    setCategory('Todas');
    setChoosingCity(false);
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.screen, { backgroundColor: palette.page }]}>
      <Tabs.Screen options={{ headerShown: false }} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.pageContent, bagQuantity > 0 && styles.pageWithBag]}>
        <View style={styles.topbar}>
          <View accessible accessibilityLabel="KÔMA Local" style={styles.inline}>
            <Image accessible={false} resizeMode="contain" style={styles.wordmark}
              source={theme === 'dark' ? require('../../assets/brand/koma-wordmark-dark.png') : require('../../assets/brand/koma-wordmark-light.png')} />
            <Text style={[styles.brand, { color: palette.accentText }]}>Local</Text>
          </View>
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
            {LOCAL_CITIES.map((option) => (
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
          <TextInput accessibilityLabel="Buscar pratos ou restaurantes" placeholder="O que você quer comer hoje?"
            placeholderTextColor={palette.textMuted} value={search} onChangeText={setSearch}
            returnKeyType="search" style={[styles.searchInput, { color: palette.textPrimary }]} />
        </View>
        {showBanner && <HomeEditorialBanner onExplore={() => openExplore()} />}
        {relevantCategories.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {relevantCategories.map((entry) => {
            const selected = category === entry.id;
            return (
              <Pressable
                key={entry.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setCategory(entry.id)}
                style={styles.category}
              >
                <View style={[styles.categoryGlyph, { backgroundColor: VITRINES_PALETTE.tile, borderColor: selected ? palette.actionBg : 'transparent', borderWidth: 1 }]}>
                  <KomaVitrine25d name={komaCategoryIcon(entry.id)} size={39} />
                </View>
                <Text style={[styles.meta, styles.semibold, { color: selected ? palette.accentText : palette.textMuted }]}>{entry.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        )}
        <View style={styles.feedSection}>
          <View style={styles.sectionHeader}>
            <Text accessibilityRole="header" style={[styles.sectionHeading, { color: palette.textPrimary }]}>
              {query ? 'Restaurantes encontrados' : 'Restaurantes próximos'}
            </Text>
            {!query && <Pressable accessibilityRole="button" accessibilityLabel="Ver todos os restaurantes" onPress={() => openExplore('restaurantes')} style={styles.sectionLink}>
              <Text style={[styles.meta, styles.semibold, { color: palette.accentText }]}>Ver todos</Text>
              <KomaIcon name="arrow" size={16} color={palette.accentText} />
            </Pressable>}
          </View>
          <Pressable accessibilityRole="button" accessibilityState={{ selected: orderableOnly }}
            onPress={() => setOrderableOnly((value) => !value)}
            style={[styles.availability, { backgroundColor: orderableOnly ? palette.actionBg : palette.raised }]}>
            <Text style={[styles.semibold, { color: orderableOnly ? palette.actionText : palette.textPrimary }]}>Aceita pedidos agora</Text>
          </Pressable>
          {restaurants.length > 0 ? (
            <View style={styles.posters}>
              {restaurants.map((restaurant) => (
                <NativeRestaurantPoster
                  key={restaurant.id}
                  theme={theme}
                  restaurant={restaurant}
                  width={cardWidth}
                  saved={savedIds.includes(restaurant.id)}
                  onOpen={() => setSelection({ restaurant })}
                  onSave={() => toggleSaved(restaurant.id)}
                />
              ))}
            </View>
          ) : (
            <View style={styles.inline}>
              <KomaIcon name="empty-search" size={22} color={palette.accentText} />
              <Text style={[styles.body, styles.emptyMessage, { color: palette.textMuted }]}>{orderableOnly ? 'Nenhum restaurante aceita pedidos agora com estes filtros.' : 'Nenhum restaurante encontrado. Experimente outra busca, cidade ou categoria.'}</Text>
            </View>
          )}
        </View>
        {moment && (
          <View style={styles.momentSection}>
            <Text style={[styles.momentKicker, { color: palette.accentText }]}>DA COZINHA LOCAL</Text>
            <Text accessibilityRole="header" style={[styles.sectionHeading, { color: palette.textPrimary }]}>{moment.title}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={`Ver prato: ${moment.item.name}, ${moment.restaurant.name}`}
              onPress={() => setSelection({ restaurant: moment.restaurant, item: moment.item })}
              style={[styles.momentCard, { backgroundColor: palette.raised, borderColor: palette.border }]}>
              <View style={styles.momentArt} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <KomaCatalogArt theme={theme} category={moment.item.category} imageUrl={moment.item.imageUrl} />
              </View>
              <View style={styles.momentCopy}>
                <Text style={[styles.meta, { color: palette.textMuted }]}>{moment.restaurant.name}</Text>
                <Text style={[styles.body, styles.semibold, { color: palette.textPrimary }]}>{moment.item.name}</Text>
                {moment.priceCents !== null && <Text style={[styles.meta, styles.tabular, { color: palette.textSecondary }]}>
                  {moment.adjustable ? 'A partir de ' : ''}{formatLocalMoney(moment.priceCents)}
                </Text>}
                <View style={styles.inline}>
                  <Text style={[styles.meta, styles.semibold, { color: palette.accentText }]}>Ver prato</Text>
                  <KomaIcon name="arrow" size={16} color={palette.accentText} />
                </View>
              </View>
            </Pressable>
          </View>
        )}
        {promotion && (
          <Pressable accessibilityRole="button" accessibilityLabel={`Oferta de demonstração, ${promotion.item.name}, Ver prato`}
            onPress={() => setSelection({ restaurant: promotion.restaurant, item: promotion.item })}
            style={[styles.promotion, { backgroundColor: KOMA_TOKENS.dark.accentSoft }]}>
            <View style={styles.promotionCopy}>
              <Text style={[styles.meta, styles.semibold, { color: KOMA_TOKENS.dark.accentText }]}>Oferta de demonstração</Text>
              <Text style={[styles.promotionTitle, { color: KOMA_TOKENS.light.page }]}>{promotion.item.name}</Text>
              <Text style={[styles.meta, styles.semibold, { color: KOMA_TOKENS.dark.textSecondary }]}>Ver prato</Text>
            </View>
            <Animated.View entering={FadeIn.duration(300).reduceMotion(ReduceMotion.System)} pointerEvents="none">
              <KomaVitrine25d name="offer" size={52} />
            </Animated.View>
          </Pressable>
        )}
        {query && picks.length > 0 && (
          <View style={styles.feedSection}>
            <Text accessibilityRole="header" style={[styles.sectionHeading, { color: palette.textPrimary }]}>Pratos encontrados</Text>
            {picks.map(({ restaurant, item }) => (
              <NativeDishRow key={item.id} theme={theme} item={item} restaurantName={restaurant.name} onPress={() => setSelection({ restaurant, item })} />
            ))}
          </View>
        )}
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
  pageContent: { width: '100%', maxWidth: 700, alignSelf: 'center', paddingHorizontal: 16, paddingBottom: 48, gap: 12 },
  pageWithBag: { paddingBottom: 94 },
  topbar: { minHeight: 44, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', columnGap: 8 },
  wordmark: { width: 74, height: 23 },
  brand: { fontSize: 13, fontWeight: '800' },
  cityButton: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 4 },
  cityList: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 10 },
  cityOption: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  momentSection: { paddingTop: 5, gap: 6 },
  momentKicker: { fontSize: 9, fontWeight: '800', letterSpacing: 1.45 },
  momentCard: { minHeight: 112, flexDirection: 'row', borderRadius: 13, overflow: 'hidden', borderWidth: 1 },
  momentArt: { width: '37%', overflow: 'hidden' },
  momentCopy: { flex: 1, minWidth: 0, justifyContent: 'center', padding: 10, gap: 3 },
  promotion: { minHeight: 100, flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 12, borderBottomRightRadius: 30, padding: 13 },
  promotionCopy: { flex: 1, minWidth: 0, gap: 3 },
  promotionTitle: { fontSize: 20, lineHeight: 23, fontWeight: '800', letterSpacing: -0.5 },
  search: { minHeight: 46, borderWidth: 1, borderRadius: 11, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 9 },
  searchInput: { flex: 1, minHeight: 44, fontSize: 15 },
  availability: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 10 },
  feedSection: { gap: 9 },
  sectionHeader: { gap: 8, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' },
  sectionHeading: { fontSize: 20, fontWeight: '800', letterSpacing: -0.6, flexShrink: 1 },
  sectionLink: { minWidth: 44, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 5 },
  emptyMessage: { flexShrink: 1 },
  filters: { gap: 11, paddingHorizontal: 1 },
  category: { minWidth: 50, minHeight: 60, alignItems: 'center', gap: 4 },
  categoryGlyph: { width: 46, height: 44, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  posters: { gap: 10, flexDirection: 'row', flexWrap: 'wrap' },
  meta: { fontSize: 12, lineHeight: 18 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  semibold: { fontWeight: '700' },
  tabular: { fontVariant: ['tabular-nums'] },
  body: { fontSize: 14 },
  float: { position: 'absolute', left: 16, right: 16, bottom: 19 },
  bagButton: { minHeight: 48, borderRadius: 12, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 5, padding: 12 },
});
