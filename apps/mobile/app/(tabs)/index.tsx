import { useEffect, useState } from 'react';
import { Tabs, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, useColorScheme, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { VITRINES_PALETTE } from '@koma-b2c/design-tokens/icons/vitrines';
import { CATEGORIES, getPrototypeDiscoveryCategories, getPrototypeSignatureDish, SYNTHETIC_RESTAURANTS, type PrototypeRestaurant } from '@koma-b2c/domain';
import { findPrototypePromotion } from '@koma-b2c/domain/prototype-promotion';
import { usePrototype } from '../../src/PrototypeContext';
import { KomaVitrine25d } from '../../src/components/KomaVitrine25d';
import { KomaIcon, komaCategoryIcon } from '../../src/components/KomaIcon';
import { KomaCatalogArt, type LocalTheme } from '../../src/components/KomaNativeEditorialArt';
import { NativeDishRow, NativeLocalMenu, canOrderLocally, formatLocalMoney, type LocalSelection } from '../../src/components/NativeLocalMenu';

const CITY_OPTIONS = ['Limoeiro do Norte', 'Russas', 'Todas as cidades'];
type Category = (typeof CATEGORIES)[number]['id'];

function RestaurantPoster({ theme, restaurant, saved, width, onOpen, onSave }: {
  theme: LocalTheme;
  restaurant: PrototypeRestaurant;
  saved: boolean;
  width: number;
  onOpen: () => void;
  onSave: () => void;
}) {
  const palette = KOMA_TOKENS[theme];
  const open = canOrderLocally(restaurant);
  const signature = getPrototypeSignatureDish(restaurant);
  const state = !restaurant.isPartner || !restaurant.menu.length ? 'Só no guia' : open ? 'Aberto' : 'Fechado';
  const rating = restaurant.verifiedCount > 0 && restaurant.verifiedRating !== null
    ? restaurant.verifiedRating.toLocaleString('pt-BR', { minimumFractionDigits: 1 })
    : null;

  const action = restaurant.isPartner && restaurant.menu.length ? 'Ver cardápio' : 'Ver detalhes';
  const status = [state, rating && `${rating} de 5 em ${restaurant.verifiedCount} avaliações verificadas`].filter(Boolean).join('. ');

  return (
    <View style={[styles.poster, { width, borderColor: palette.border }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${action} de ${restaurant.name}. ${status}${signature ? `. Prato da casa: ${signature.item.name}` : ''}`}
        onPress={onOpen}
        style={({ pressed }) => ({ opacity: pressed ? 0.78 : 1 })}
      >
        <View style={[styles.posterArt, { backgroundColor: palette.raised }]}>
          <KomaCatalogArt theme={theme} category={restaurant.category} imageUrl={restaurant.heroImageUrl} />
        </View>
        <Text style={[styles.restaurantName, { color: palette.textPrimary }]}>{restaurant.name}</Text>
        <Text style={[styles.meta, { color: palette.textMuted }]}>{restaurant.category} · {restaurant.neighborhood}</Text>
        <View style={styles.posterMeta}>
          <Text style={[styles.meta, { color: open ? palette.accentText : palette.textMuted }]}>{state}</Text>
          {rating && (
            <View style={styles.inline}>
              <KomaIcon name="verified" size={15} color={palette.warmAccent} />
              <Text style={[styles.meta, styles.tabular, { color: palette.textSecondary }]}>{rating} ({restaurant.verifiedCount})</Text>
            </View>
          )}
        </View>
        {signature && (
          <View style={[styles.signature, { borderColor: palette.border }]}>
            <Text style={[styles.meta, styles.semibold, { color: palette.accentText }]}>Prato da casa</Text>
            <Text style={[styles.body, styles.semibold, { color: palette.textPrimary }]}>{signature.item.name}</Text>
            {signature.priceCents !== null && (
              <Text style={[styles.meta, styles.tabular, { color: palette.textMuted }]}>
                {signature.adjustable ? 'A partir de ' : ''}{formatLocalMoney(signature.priceCents)}
              </Text>
            )}
          </View>
        )}
        <View style={styles.posterAction}>
          <Text style={[styles.meta, styles.semibold, { color: palette.accentText }]}>
            {action}
          </Text>
          <KomaIcon name="arrow" size={16} color={palette.accentText} />
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${saved ? 'Remover' : 'Salvar'} ${restaurant.name} em Quero Provar`}
        accessibilityState={{ selected: saved }}
        onPress={onSave}
        style={[styles.posterSave, { backgroundColor: saved ? palette.accentSoft : palette.card }]}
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
  const { width } = useWindowDimensions();
  const [orderableOnly, setOrderableOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category>('Todas');
  const [city, setCity] = useState(CITY_OPTIONS[0]);
  const [choosingCity, setChoosingCity] = useState(false);
  const [selection, setSelection] = useState<LocalSelection | null>(null);
  const { savedIds, toggleSaved, addToCart, bag } = usePrototype();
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
  const promotion = !query && category === 'Todas' ? findPrototypePromotion(restaurants) : null;
  const picks = restaurants.flatMap((restaurant) => canOrderLocally(restaurant)
    ? restaurant.menu.filter((item) => item.available !== false && (!query || normalize(item.name).includes(query))).slice(0, 2).map((item) => ({ restaurant, item }))
    : []);

  function chooseCity(value: string) {
    setCity(value);
    setCategory('Todas');
    setChoosingCity(false);
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.screen, { backgroundColor: palette.page }]}>
      <Tabs.Screen options={{ headerShown: false }} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.pageContent, bagQuantity > 0 && styles.pageWithBag]}>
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
          <Text accessibilityRole="header" style={[styles.sectionHeading, { color: palette.textPrimary }]}>Restaurantes</Text>
          <Pressable accessibilityRole="button" accessibilityState={{ selected: orderableOnly }}
            onPress={() => setOrderableOnly((value) => !value)}
            style={[styles.availability, { backgroundColor: orderableOnly ? palette.actionBg : palette.raised }]}>
            <Text style={[styles.semibold, { color: orderableOnly ? palette.actionText : palette.textPrimary }]}>Aceita pedidos agora</Text>
          </Pressable>
          {restaurants.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.posters}>
              {restaurants.map((restaurant) => (
                <RestaurantPoster
                  key={restaurant.id}
                  theme={theme}
                  restaurant={restaurant}
                  width={Math.min(width * 0.73, 298)}
                  saved={savedIds.includes(restaurant.id)}
                  onOpen={() => setSelection({ restaurant })}
                  onSave={() => toggleSaved(restaurant.id)}
                />
              ))}
            </ScrollView>
          ) : (
            <View style={styles.inline}>
              <KomaIcon name="empty-search" size={22} color={palette.accentText} />
              <Text style={[styles.body, { color: palette.textMuted }]}>{orderableOnly ? 'Nenhum restaurante aceita pedidos agora com estes filtros.' : 'Sem restaurantes nesta categoria.'}</Text>
            </View>
          )}
        </View>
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
  pageContent: { paddingHorizontal: 16, paddingBottom: 48, gap: 18 },
  pageWithBag: { paddingBottom: 94 },
  topbar: { minHeight: 52, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', columnGap: 8, borderBottomWidth: 1 },
  brand: { fontSize: 19, fontWeight: '900', letterSpacing: -0.7 },
  cityButton: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 4 },
  cityList: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 10 },
  cityOption: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  promotion: { minHeight: 100, flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 12, borderBottomRightRadius: 30, padding: 13 },
  promotionCopy: { flex: 1, minWidth: 0, gap: 3 },
  promotionTitle: { fontSize: 20, lineHeight: 23, fontWeight: '800', letterSpacing: -0.5 },
  search: { minHeight: 46, borderWidth: 1, borderRadius: 11, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 9 },
  searchInput: { flex: 1, minHeight: 44, fontSize: 15 },
  availability: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 10 },
  feedSection: { gap: 9 },
  sectionHeading: { fontSize: 23, fontWeight: '800', letterSpacing: -0.75 },
  filters: { gap: 11, paddingHorizontal: 1 },
  category: { minWidth: 50, minHeight: 60, alignItems: 'center', gap: 4 },
  categoryGlyph: { width: 46, height: 44, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  posters: { gap: 12, paddingRight: 4 },
  poster: { borderBottomWidth: 1 },
  posterArt: { height: 130, overflow: 'hidden', borderRadius: 12 },
  posterSave: { position: 'absolute', top: 5, right: 5, minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  restaurantName: { fontSize: 18, marginTop: 7, fontWeight: '800', letterSpacing: -0.5 },
  meta: { fontSize: 12, lineHeight: 18 },
  posterAction: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 5 },
  signature: { borderTopWidth: StyleSheet.hairlineWidth, marginTop: 7, paddingTop: 5 },
  posterMeta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 9, marginTop: 2 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  semibold: { fontWeight: '700' },
  tabular: { fontVariant: ['tabular-nums'] },
  body: { fontSize: 14 },
  float: { position: 'absolute', left: 16, right: 16, bottom: 19 },
  bagButton: { minHeight: 48, borderRadius: 12, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 5, padding: 12 },
  club: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12 },
});
