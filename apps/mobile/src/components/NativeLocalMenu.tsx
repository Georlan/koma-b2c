import { getHomeRestaurantRow } from '@koma-b2c/domain/prototype-home-restaurant-row';
import { filterRestaurantMenu, menuCategories, restaurantCommercialInfo } from '@koma-b2c/domain/prototype-restaurant-menu';
import { NativeMotionGlyph } from './NativeKomiMotion';
import { useEffect, useRef, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, Image, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useReducedMotion } from 'react-native-reanimated';
import { KOMI_TOKENS as KOMA_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import {
  checkPrototypeConfiguration,
  getPrototypeQuantityLimit,
  getPrototypeUnitPriceCents,
  type DishOption,
  type PrototypeConfiguration,
  type PrototypeMenuItem,
  type PrototypeRestaurant,
} from '@koma-b2c/domain';
import { KomaIcon, komaCategoryIcon } from './KomaIcon';
import { KomaCatalogArt, type LocalTheme } from './KomaNativeEditorialArt';
import { usePrototype } from '../PrototypeContext';

export type LocalSelection = { restaurant: PrototypeRestaurant; item?: PrototypeMenuItem };
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatLocalMoney(cents: number) {
  return brl.format(cents / 100);
}

export function NativeDishRow({ theme, item, restaurantName, onPress }: {
  theme: LocalTheme;
  item: PrototypeMenuItem;
  restaurantName?: string;
  onPress: () => void;
}) {
  const palette = KOMA_TOKENS[theme];

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.dishRow, { borderColor: palette.border, opacity: pressed ? 0.78 : 1 }]}
    >
      <View style={[styles.dishThumb, { backgroundColor: palette.raised }]}>
        {item.imageUrl
          ? <KomaCatalogArt theme={theme} category={item.category} imageUrl={item.imageUrl} />
          : <KomaIcon name={komaCategoryIcon(item.category)} size={26} color={palette.accentText} />}
      </View>
      <View style={styles.flex}>
        <Text style={[styles.itemName, { color: palette.textPrimary }]}>{item.name}</Text>
        {restaurantName && <Text style={{ color: palette.textMuted, fontSize: 12 }}>{restaurantName}</Text>}
        <Text style={[styles.money, { color: palette.textMuted }]}>
          {getPrototypeQuantityLimit(item) <= 0 ? 'Indisponível' : formatLocalMoney(getPrototypeUnitPriceCents(item, {}))}
        </Text>
      </View>
      <KomaIcon name="arrow" size={20} color={palette.accentText} />
    </Pressable>
  );
}

function Choice({ theme, option, checked, optional, onPress }: {
  theme: LocalTheme;
  option: DishOption;
  checked: boolean;
  optional: boolean;
  onPress: () => void;
}) {
  const palette = KOMA_TOKENS[theme];
  return (
    <Pressable
      accessibilityRole={optional ? 'checkbox' : 'radio'}
      accessibilityState={{ checked }}
      onPress={onPress}
      style={[styles.choice, { backgroundColor: checked ? palette.accentSoft : palette.raised }]}
    >
      <View style={[styles.flex, styles.choiceLabel]}>
        {checked
          ? <KomaIcon name="checked" size={19} color={palette.accentText} />
          : <View style={[styles.unchecked, { borderColor: palette.textMuted, borderRadius: optional ? 3 : 10 }]} />}
        <Text style={[styles.flex, { color: palette.textPrimary }]}>{option.label}</Text>
      </View>
      {option.priceDeltaCents > 0 &&
        <Text style={[styles.money, { color: palette.textMuted }]}>+ {formatLocalMoney(option.priceDeltaCents)}</Text>
      }
    </Pressable>
  );
}

function DishForm({ theme, restaurant, item, onAdd, onRegister }: {
  theme: LocalTheme;
  restaurant: PrototypeRestaurant;
  item: PrototypeMenuItem;
  onAdd: (configuration: PrototypeConfiguration, quantity: number) => void;
  onRegister?: () => void;
}) {
  const palette = KOMA_TOKENS[theme];
  const [sizeId, setSizeId] = useState(item.requiresConfiguration ? undefined : item.sizes?.[0]?.id);
  const [requiredAddonId, setRequiredAddonId] = useState<string>();
  const [optionalAddonIds, setOptionalAddonIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const submitted = useRef(false);
  const requiredIds = item.requiredAddonGroup?.optionIds ?? [];
  const requiredChoices = item.addons?.filter(({ id }) => requiredIds.includes(id)) ?? [];
  const optionalChoices = item.addons?.filter(({ id }) => !requiredIds.includes(id)) ?? [];
  const configuration = { sizeId, addonIds: requiredAddonId ? [requiredAddonId, ...optionalAddonIds] : optionalAddonIds };
  const configurationError = checkPrototypeConfiguration(item, configuration);
  const quantityLimit = getPrototypeQuantityLimit(item);
  const availability = getHomeRestaurantRow(restaurant).availability;
  const available = availability === 'pedidos' && quantityLimit > 0;
  const unavailableReason = availability === 'guia' ? 'Este restaurante não recebe pedidos pelo KÔMI.'
    : availability === 'indisponivel' ? 'Pedidos temporariamente indisponíveis.'
    : availability === 'fechada' ? 'Restaurante fechado.' : 'Item indisponível.';
  const total = formatLocalMoney(getPrototypeUnitPriceCents(item, configuration) * quantity);

  function toggleAddon(id: string) {
    setOptionalAddonIds((previous) => previous.includes(id) ? previous.filter((addon) => addon !== id) : [...previous, id]);
  }

  return (
    <>
      <View style={[styles.menuArt, { backgroundColor: palette.raised }]}>
        <KomaCatalogArt theme={theme} category={item.category} imageUrl={item.imageUrl} />
      </View>
      <Text style={[styles.title, { color: palette.textPrimary }]} accessibilityRole="header">{item.name}</Text>
      {item.description ? <Text style={[styles.description, { color: palette.textSecondary }]}>{item.description}</Text> : null}
      {onRegister && <Pressable accessibilityRole="button" style={styles.visitAction} onPress={onRegister}>
        <KomaIcon name="journal" size={18} color={palette.accentText} />
        <Text style={[styles.itemName, { color: palette.accentText }]}>Registrar no diário</Text>
      </Pressable>}
      {available ? (
        <>
          {item.sizes?.length ? (
            <View style={styles.choiceGroup}>
              <Text style={[styles.itemName, { color: palette.textPrimary }]} accessibilityRole="header">
                {item.requiresConfiguration ? 'Escolha o tamanho' : 'Tamanho'}
              </Text>
              {item.sizes.map((option) => (
                <Choice key={option.id} theme={theme} option={option} checked={sizeId === option.id} optional={false} onPress={() => setSizeId(option.id)} />
              ))}
            </View>
          ) : null}
          {item.requiredAddonGroup ? (
            <View style={styles.choiceGroup}>
              <Text style={[styles.itemName, { color: palette.textPrimary }]} accessibilityRole="header">{item.requiredAddonGroup.label}</Text>
              {requiredChoices.map((option) => (
                <Choice key={option.id} theme={theme} option={option} checked={requiredAddonId === option.id} optional={false} onPress={() => setRequiredAddonId(option.id)} />
              ))}
            </View>
          ) : null}
          {optionalChoices.length > 0 && (
            <View style={styles.choiceGroup}>
              <Text style={[styles.itemName, { color: palette.textPrimary }]} accessibilityRole="header">Extras opcionais</Text>
              {optionalChoices.map((option) => (
                <Choice key={option.id} theme={theme} option={option} checked={optionalAddonIds.includes(option.id)} optional onPress={() => toggleAddon(option.id)} />
              ))}
            </View>
          )}
          <View style={styles.quantityRow}>
            <Text style={[styles.itemName, { color: palette.textPrimary }]}>Quantidade</Text>
            <View style={styles.stepper}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Diminuir quantidade"
                disabled={quantity <= 1}
                onPress={() => setQuantity((value) => Math.max(1, value - 1))}
                style={[styles.iconButton, { backgroundColor: palette.raised, opacity: quantity <= 1 ? 0.5 : 1 }]}
              >
                <KomaIcon name="minus" size={19} color={palette.textPrimary} />
              </Pressable>
              <Text accessibilityLiveRegion="polite" style={[styles.money, { color: palette.textPrimary }]}>{quantity}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Aumentar quantidade"
                disabled={quantity >= quantityLimit}
                onPress={() => setQuantity((value) => Math.min(quantityLimit, value + 1))}
                style={[styles.iconButton, { backgroundColor: palette.raised, opacity: quantity >= quantityLimit ? 0.5 : 1 }]}
              >
                <KomaIcon name="plus" size={19} color={palette.textPrimary} />
              </Pressable>
            </View>
          </View>
          {configurationError === 'CONFIGURATION_REQUIRED' && (
            <Text style={{ color: palette.textMuted }} accessibilityLiveRegion="polite">
              Escolha as opções obrigatórias para adicionar.
            </Text>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: configurationError !== null }}
            disabled={configurationError !== null}
            onPress={() => {
              if (submitted.current || configurationError) return;
              submitted.current = true;
              onAdd(configuration, quantity);
            }}
            style={[styles.action, { backgroundColor: palette.actionBg, opacity: configurationError ? 0.5 : 1 }]}
          >
            <KomaIcon name="bag" size={19} color={palette.actionText} />
            <Text style={[styles.actionLabel, { color: palette.actionText }]}>Adicionar à sacola · {total}</Text>
          </Pressable>
        </>
      ) : (
        <Text style={{ color: palette.textMuted }}>
          {unavailableReason}
        </Text>
      )}
    </>
  );
}

export function NativeLocalMenu({ theme, selection, onSelection, onClose, onAdd, onRegister }: {
  theme: LocalTheme;
  selection: LocalSelection | null;
  onSelection: (value: LocalSelection) => void;
  onClose: () => void;
  onRegister?: (restaurant: PrototypeRestaurant, item?: PrototypeMenuItem) => void;
  onAdd: (restaurant: PrototypeRestaurant, item: PrototypeMenuItem, configuration: PrototypeConfiguration, quantity: number) => boolean;
}) {
  const palette = KOMA_TOKENS[theme];
  const reducedMotion = useReducedMotion();
  const [dismissing, setDismissing] = useState(false);
  const afterDismiss = useRef<(() => void) | null>(null);
  const { rememberRestaurant, savedIds, toggleSaved } = usePrototype();
  const [infoOpen, setInfoOpen] = useState(false);
  const [category, setCategory] = useState('Todas');
  const [query, setQuery] = useState('');
  const menuScroll = useRef<ScrollView>(null);
  const menuOffset = useRef(0);
  const shouldRestore = useRef(false);
  const storeId = selection?.restaurant.id;
  useEffect(() => { if (storeId) rememberRestaurant(storeId); }, [storeId, rememberRestaurant]);
  useEffect(() => {
    setInfoOpen(false);
    setCategory('Todas');
    setQuery('');
    menuOffset.current = 0;
    shouldRestore.current = false;
  }, [storeId]);

  function finishDismiss() {
    const addition = afterDismiss.current;
    afterDismiss.current = null;
    setDismissing(false);
    onClose();
    if (addition) requestAnimationFrame(addition);
  }

  function dismiss(addition?: () => void) {
    afterDismiss.current = addition ?? null;
    if (Platform.OS === 'ios') {
      setDismissing(true);
    } else {
      finishDismiss();
    }
  }

  if (!selection) return null;
  const { restaurant, item } = selection;
  const commercial = restaurantCommercialInfo(restaurant);
  const status = getHomeRestaurantRow(restaurant);
  const stateColor = status.availability === 'pedidos' ? palette.orderOpen : status.availability === 'fechada' ? palette.orderClosed
    : status.availability === 'indisponivel' ? palette.orderPaused : palette.textMuted;
  const groups = menuCategories(restaurant.menu);
  const visibleItems = filterRestaurantMenu(restaurant.menu, category, query);
  const saved = savedIds.includes(restaurant.id);
  const translateMode = (mode: string) => mode === 'Delivery' ? 'Entrega' : mode;

  function backToMenu() {
    shouldRestore.current = true;
    if (infoOpen) setInfoOpen(false);
    else onSelection({ restaurant });
  }

  return (
    <Modal
      visible={!dismissing}
      animationType={reducedMotion ? 'none' : 'slide'}
      onRequestClose={() => item || infoOpen ? backToMenu() : dismiss()}
      onDismiss={Platform.OS === 'ios' ? finishDismiss : undefined}
    >
      <SafeAreaView style={[styles.flex, { backgroundColor: palette.page }]} accessibilityViewIsModal>
        <View style={[styles.modalHeader, { borderColor: palette.border }]}>
          {(item || infoOpen) ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ver cardápio"
              style={styles.iconButton}
              onPress={backToMenu}
            >
              <KomaIcon name="back" size={22} color={palette.textPrimary} />
            </Pressable>
          ) : null}
          <Text numberOfLines={1} style={[styles.flex, styles.itemName, { color: palette.textPrimary }]}>
            {item ? restaurant.name : infoOpen ? 'Informações da loja' : restaurant.menu.length ? 'Cardápio' : 'Detalhes'}
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Fechar" style={styles.iconButton} onPress={() => dismiss()}>
            <KomaIcon name="close" size={22} color={palette.textPrimary} />
          </Pressable>
        </View>
        <ScrollView key={item?.id ?? (infoOpen ? 'info' : restaurant.id)} ref={item || infoOpen ? undefined : menuScroll}
          keyboardShouldPersistTaps="handled" contentContainerStyle={styles.modalBody}
          onScroll={item || infoOpen ? undefined : event => {
            if (!shouldRestore.current) menuOffset.current = event.nativeEvent.contentOffset.y;
          }} scrollEventThrottle={64}
          onContentSizeChange={item || infoOpen ? undefined : () => {
            if (!shouldRestore.current) return;
            const offset = menuOffset.current;
            requestAnimationFrame(() => {
              menuScroll.current?.scrollTo({ y: offset, animated: false });
              shouldRestore.current = false;
            });
          }}>
          {item ? (
            <DishForm
              theme={theme}
              restaurant={restaurant}
              item={item}
              onRegister={onRegister && (() => dismiss(() => onRegister(restaurant, item)))}
              onAdd={(configuration, quantity) => dismiss(() => {
                onAdd(restaurant, item, configuration, quantity);
              })}
            />
          ) : infoOpen ? (
            <>
              <Text accessibilityRole="header" style={[styles.title, { color: palette.textPrimary }]}>{restaurant.name}</Text>
              <Text style={{ color: stateColor }}>{status.stateLabel}{status.stateDetail ? ` · ${status.stateDetail}` : ''}</Text>
              {[
                ['Localização', commercial.address ?? `${restaurant.neighborhood}, ${restaurant.city}`],
                ['Horários', commercial.hours.length ? commercial.hours.map(({ day, summary }) => `${day}: ${summary}`).join('\n') : 'Horários por dia não informados.'],
                ['Modalidades', commercial.modalities.map(translateMode).join(' · ')],
                ['Pedido mínimo', commercial.minimumCents ? formatLocalMoney(commercial.minimumCents) : ''],
                ['Prazo de entrega', status.estimate],
                ['Taxa de entrega', status.feeCents === null ? '' : formatLocalMoney(status.feeCents)],
                ['Condições', commercial.conditions.join('\n')],
              ].flatMap(([label, value]) => value ? [<View key={label} style={styles.infoPair}>
                <Text style={[styles.itemName, { color: palette.textPrimary }]}>{label}</Text>
                <Text style={[styles.money, { color: palette.textSecondary }]}>{value}</Text>
              </View>] : [])}
            </>
          ) : (
            <>
              <View style={styles.storeIdentity}>
                <View style={[styles.storeAvatar, { backgroundColor: palette.accentSoft }]}>
                  {status.thumbnailUrl?.startsWith('https://') ? <Image source={{ uri: status.thumbnailUrl }} style={styles.storePhoto} accessible={false} />
                    : <KomaIcon name="restaurant" size={26} color={palette.accentText} />}
                </View>
                <View style={styles.flex}>
                  <Text style={[styles.title, { color: palette.textPrimary }]} accessibilityRole="header">{restaurant.name}</Text>
                  <Text style={[styles.money, { color: palette.textSecondary }]}>{restaurant.category} · {restaurant.neighborhood}, {restaurant.city}</Text>
                  {status.hasRating && <Text style={[styles.money, { color: palette.textMuted }]}>{restaurant.verifiedRating?.toLocaleString('pt-BR')} · {restaurant.verifiedCount} avaliações verificadas</Text>}
                </View>
              </View>
              <Text style={[styles.money, { color: palette.textSecondary }]}>
                <Text style={{ fontWeight: '700', color: stateColor }}>● {status.stateLabel}</Text>
                {status.stateDetail ? ` · ${status.stateDetail}` : ''}
                {status.availability === 'pedidos' && commercial.modalities.length > 0 ? ` · ${commercial.modalities.map(translateMode).join(' · ')}` : ''}
              </Text>
              <View style={styles.storeActions}>
                <Pressable accessibilityRole="button" style={styles.visitAction} onPress={() => setInfoOpen(true)}>
                  <Text style={[styles.actionText, { color: palette.accentText }]}>Informações da loja</Text><KomaIcon name="arrow" size={15} color={palette.accentText} />
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityState={{ selected: saved }} style={styles.visitAction} onPress={() => toggleSaved(restaurant.id)}>
                  <NativeMotionGlyph cue={saved ? 'save' : 'remove'} signal={saved}><KomaIcon name="bookmark" size={16} color={palette.accentText} /></NativeMotionGlyph>
                  <Text style={[styles.actionText, { color: palette.accentText }]}>{saved ? 'Salvo' : 'Quero Provar'}</Text>
                </Pressable>
                {onRegister && <Pressable accessibilityRole="button" style={styles.visitAction} onPress={() => dismiss(() => onRegister(restaurant))}>
                  <KomaIcon name="journal" size={16} color={palette.accentText} />
                  <Text style={[styles.actionText, { color: palette.accentText }]}>Registrar visita</Text>
                </Pressable>}
              </View>
              {groups.length > 0 ? (
                <>
                  <View style={[styles.storeSearch, { borderColor: palette.border }]}>
                    <KomaIcon name="search" size={18} color={palette.textMuted} />
                    <TextInput accessibilityLabel="Buscar no cardápio" placeholder="Buscar no cardápio" placeholderTextColor={palette.textMuted}
                      value={query} onChangeText={setQuery} style={[styles.storeInput, { color: palette.textPrimary }]} />
                  </View>
                  <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false} contentContainerStyle={styles.menuGroups}>
                    {['Todas', ...groups].map(group => <Pressable key={group} accessibilityRole="button" accessibilityState={{ selected: category === group }}
                      onPress={() => setCategory(group)} style={({ pressed }) => [styles.groupTouch, { backgroundColor: category === group || pressed ? palette.accentSoft : palette.raised }]}>
                      <Text style={{ color: category === group ? palette.accentText : palette.textPrimary }}>{group}</Text>
                    </Pressable>)}
                  </ScrollView>
                  {!visibleItems.length && <Text accessibilityLiveRegion="polite" style={{ color: palette.textMuted }}>Nenhum item encontrado no cardápio.</Text>}
                  {menuCategories(visibleItems).map(group => <View key={group}>
                    <Text accessibilityRole="header" style={[styles.itemName, { color: palette.textPrimary }]}>{group}</Text>
                    {visibleItems.filter(dish => dish.category === group).map(dish => <NativeDishRow key={dish.id} theme={theme} item={dish}
                      onPress={() => onSelection({ restaurant, item: dish })} />)}
                  </View>)}
                </>
              ) : (
                <Text style={{ color: palette.textMuted }}>{restaurant.isPartner ? 'Cardápio ainda não disponível.' : 'Só no Guia. Você pode conhecer o restaurante, mas ele não recebe pedidos pelo KÔMI.'}</Text>
              )}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.9 },
  itemName: { fontSize: 15, fontWeight: '700' },
  description: { fontSize: 15, lineHeight: 22 },
  money: { fontSize: 13, fontVariant: ['tabular-nums'] },
  dishRow: { minHeight: 60, alignItems: 'center', flexDirection: 'row', gap: 12, paddingVertical: 8, borderBottomWidth: 1 },
  dishThumb: { width: 52, height: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  visitAction: { minHeight: 44, alignSelf: 'flex-start', alignItems: 'center', flexDirection: 'row', gap: 6 },
  iconButton: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  modalHeader: { paddingHorizontal: 12, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 4, borderBottomWidth: 1 },
  modalBody: { padding: 16, gap: 12 },
  menuArt: { height: 155, borderRadius: 14, overflow: 'hidden' },
  storeIdentity: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  storeAvatar: { width: 52, height: 52, borderRadius: 26, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  storePhoto: { width: '100%', height: '100%' },
  storeActions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12 },
  actionText: { fontSize: 12, fontWeight: '700' },
  storeSearch: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 12, paddingHorizontal: 10 },
  storeInput: { flex: 1, minHeight: 44 },
  menuGroups: { gap: 6 },
  groupTouch: { minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: 10, borderRadius: 9 },
  infoPair: { gap: 4 },
  choiceGroup: { gap: 5, marginTop: 6 },
  choice: { minHeight: 44, gap: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, borderRadius: 8 },
  choiceLabel: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  unchecked: { borderWidth: 1, width: 19, height: 19 },
  quantityRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  action: { minHeight: 48, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', borderRadius: 12, padding: 10 },
  actionLabel: { fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
