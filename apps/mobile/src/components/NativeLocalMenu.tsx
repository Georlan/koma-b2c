import { getStoreStatus } from '@koma-b2c/domain/prototype-explore';
import { useEffect, useRef, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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

export function canOrderLocally(restaurant: PrototypeRestaurant) {
  return getStoreStatus(restaurant) === 'pedidos';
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
          {item.available === false ? 'Indisponível' : formatLocalMoney(getPrototypeUnitPriceCents(item, {}))}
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
  const available = canOrderLocally(restaurant) && quantityLimit > 0;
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
          {restaurant.marketplace?.onlineOrdersPaused ? 'Pedidos temporariamente indisponíveis.' : restaurant.isOpen ? 'Item indisponível.' : 'Restaurante fechado.'}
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
  const { rememberRestaurant } = usePrototype();
  const storeId = selection?.restaurant.id;
  useEffect(() => { if (storeId) rememberRestaurant(storeId); }, [storeId, rememberRestaurant]);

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

  return (
    <Modal
      visible={!dismissing}
      animationType={reducedMotion ? 'none' : 'slide'}
      onRequestClose={() => dismiss()}
      onDismiss={Platform.OS === 'ios' ? finishDismiss : undefined}
    >
      <SafeAreaView style={[styles.flex, { backgroundColor: palette.page }]} accessibilityViewIsModal>
        <View style={[styles.modalHeader, { borderColor: palette.border }]}>
          {item ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ver cardápio"
              style={styles.iconButton}
              onPress={() => onSelection({ restaurant })}
            >
              <KomaIcon name="back" size={22} color={palette.textPrimary} />
            </Pressable>
          ) : null}
          <Text numberOfLines={1} style={[styles.flex, styles.itemName, { color: palette.textPrimary }]}>
            {item ? restaurant.name : restaurant.menu.length ? 'Cardápio' : 'Detalhes'}
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Fechar" style={styles.iconButton} onPress={() => dismiss()}>
            <KomaIcon name="close" size={22} color={palette.textPrimary} />
          </Pressable>
        </View>
        <ScrollView key={item?.id ?? restaurant.id} contentContainerStyle={styles.modalBody}>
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
          ) : (
            <>
              <View style={[styles.menuArt, { backgroundColor: palette.raised }]}>
                <KomaCatalogArt theme={theme} category={restaurant.category} imageUrl={restaurant.heroImageUrl} />
              </View>
              <Text style={[styles.title, { color: palette.textPrimary }]} accessibilityRole="header">{restaurant.name}</Text>
              <Text style={{ color: palette.textSecondary }}>
                {restaurant.neighborhood}, {restaurant.city} · {restaurant.hoursLabel}
              </Text>
              {onRegister && <Pressable accessibilityRole="button" style={styles.visitAction}
                onPress={() => dismiss(() => onRegister(restaurant))}>
                <KomaIcon name="journal" size={18} color={palette.accentText} />
                <Text style={[styles.itemName, { color: palette.accentText }]}>Registrar visita</Text>
              </Pressable>}
              {restaurant.menu.length > 0 ? restaurant.menu.map((dish) => (
                <NativeDishRow key={dish.id} theme={theme} item={dish} onPress={() => onSelection({ restaurant, item: dish })} />
              )) : (
                <Text style={{ color: palette.textMuted }}>No guia para avaliações e diário.</Text>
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
  choiceGroup: { gap: 5, marginTop: 6 },
  choice: { minHeight: 44, gap: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, borderRadius: 8 },
  choiceLabel: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  unchecked: { borderWidth: 1, width: 19, height: 19 },
  quantityRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  action: { minHeight: 48, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', borderRadius: 12, padding: 10 },
  actionLabel: { fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
