import { useEffect, useMemo, useRef } from 'react';
import { AccessibilityInfo, findNodeHandle, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { cancelAnimation, FadeIn, ReduceMotion, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { KOMI_CAMPAIGN_INKS } from '@koma-b2c/design-tokens/komi-consumer';
import { getAppliedGuideFilters, MARKET_CATEGORY_LABELS, removeAppliedGuideFilter, type GuideFilters, type getGuideFilterOptions } from '@koma-b2c/domain/prototype-explore';
import { KomaIcon } from './KomaIcon';
import { JourneyAction, type JourneyPalette, journeyStyles } from './NativeJourney';

export const guideSortLabels: Record<GuideFilters['sort'], string> = {
  relevance: 'Relevância', rating: 'Avaliação verificada', name: 'Nome (A–Z)',
};
export const guideAvailabilityLabels: Record<GuideFilters['availability'], string> = {
  all: 'Todas as situações', open: 'Aberto no momento', orderable: 'Aceita pedidos agora', guide: 'Só no guia',
};
export const guideModalityLabels: Record<GuideFilters['modalities'][number], string> = {
  Delivery: 'Entrega', Retirada: 'Retirada',
};
export const guidePersonalLabels: Record<GuideFilters['personal'], string> = {
  all: 'Sem filtro pessoal', saved: 'Quero Provar', visited: 'Já provei',
};
const unique = <T extends string,>(options: readonly T[], active: readonly T[]) => [...new Set([...options, ...active])];
const toggle = <T extends string,>(items: readonly T[], item: T) =>
  items.includes(item) ? items.filter(value => value !== item) : [...items, item];

type Props = {
  palette: JourneyPalette;
  draft: GuideFilters;
  options: ReturnType<typeof getGuideFilterOptions>;
  countLabel: string;
  dishesMode: boolean;
  occasionLabel?: string;
  onRemoveOccasion: () => void;
  onChange: (next: GuideFilters) => void;
  onApply: () => void;
  onClear: () => void;
  onCancel: () => void;
};

export function NativeGuideFiltersSheet({ palette: p, draft, options, countLabel, dishesMode, occasionLabel, onRemoveOccasion, onChange, onApply, onClear, onCancel }: Props) {
  const { top, bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const title = useRef<Text>(null);
  const cancelRef = useRef(onCancel);
  cancelRef.current = onCancel;
  const translate = useSharedValue(reduced ? 0 : 28);
  const animatedPanel = useAnimatedStyle(() => ({ transform: [{ translateY: translate.value }] }));
  const canceled = () => cancelRef.current();

  // The Modal has a dedicated native window on Android. Restrict drag to the
  // handle so vertical scrolling of the filter options remains independent.
  const drag = useMemo(() => Gesture.Pan()
    .withTestId('native-guide-filters-drag')
    .maxPointers(1)
    .activeOffsetY(5)
    .failOffsetX([-15, 15])
    .onStart(() => cancelAnimation(translate))
    .onUpdate(event => { if (!reduced) translate.value = Math.max(0, event.translationY); })
    .onEnd((event, success) => {
      if (!success) return;
      if (event.translationY > 72 || (event.translationY > 28 && event.velocityY > 1000)) {
        if (reduced) runOnJS(canceled)();
        else translate.value = withTiming(height, { duration: 160 }, done => { if (done) runOnJS(canceled)(); });
      } else translate.value = reduced ? 0 : withTiming(0, { duration: 145 });
    })
    .onFinalize((_, success) => {
      if (!success) translate.value = reduced ? 0 : withTiming(0, { duration: 145 });
    }), [height, reduced, translate]);

  useEffect(() => {
    if (!reduced) translate.value = withTiming(0, { duration: 195 });
    return () => { cancelAnimation(translate); };
  }, [reduced, translate]);

  function focusTitle() {
    const node = findNodeHandle(title.current);
    if (node) AccessibilityInfo.setAccessibilityFocus(node);
  }

  const sort: GuideFilters['sort'][] = options.canSortByRating || draft.sort === 'rating'
    ? ['relevance', 'rating', 'name'] : ['relevance', 'name'];
  const categoryChoices = unique(options.categories, draft.categories);
  const modalities = unique(options.modalities, draft.modalities);
  const availability = unique(options.availability, [draft.availability]);
  const personal = unique(options.personal, [draft.personal]);
  const draftChanges = getAppliedGuideFilters(draft);

  return <Modal visible transparent animationType="none" onShow={focusTitle} onRequestClose={onCancel} testID="native-guide-filters-modal">
    <GestureHandlerRootView style={styles.overlay}>
      <Pressable onPress={onCancel} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        style={[StyleSheet.absoluteFill, { backgroundColor: KOMI_CAMPAIGN_INKS.shadow, opacity: .44 }]} />
      <Animated.View accessibilityViewIsModal onAccessibilityEscape={onCancel} testID="native-guide-filters-panel"
        style={[styles.panel, { backgroundColor: p.page, maxHeight: Math.max(200, height - top - 16) }, !reduced && animatedPanel]}>
        <GestureDetector gesture={drag}>
          <View collapsable={false} style={styles.handleArea}>
            <View style={[styles.handle, { backgroundColor: p.border }]} />
          </View>
        </GestureDetector>
        <View style={[styles.header, { borderColor: p.border }]}>
          <Text accessibilityRole="header" ref={title} style={[journeyStyles.sectionTitle, styles.headerTitle, { color: p.textPrimary }]}>Filtros do Guia</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Cancelar filtros" style={styles.close} onPress={onCancel}>
            <KomaIcon name="close" size={20} color={p.textPrimary} />
          </Pressable>
        </View>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {(draftChanges.length > 0 || occasionLabel) && <View style={[styles.group, { borderColor: p.border }]}>
            <Text accessibilityRole="header" style={[journeyStyles.label, { color: p.textPrimary }]}>Recorte selecionado</Text>
            <View style={journeyStyles.wrap} testID="native-guide-draft-filters">
              {draftChanges.map(item => <RemoveFilter key={item.key} label={item.label} palette={p}
                onPress={() => onChange(removeAppliedGuideFilter(draft, item.key))} />)}
              {occasionLabel && <RemoveFilter label={occasionLabel} palette={p} onPress={onRemoveOccasion} />}
            </View>
          </View>}
          <FilterGroup title="Ordenação" palette={p} options={sort} labelFor={value => guideSortLabels[value]}
            has={value => draft.sort === value} onChoose={sort => onChange({ ...draft, sort })} />
          {categoryChoices.length > 0 && <FilterGroup title="Categorias gastronômicas" palette={p} options={categoryChoices}
            labelFor={value => MARKET_CATEGORY_LABELS[value] ?? value}
            has={value => draft.categories.includes(value)} onChoose={value => onChange({ ...draft, categories: toggle(draft.categories, value) })} multi />}
          {availability.length > 1 && <FilterGroup title="Disponibilidade" palette={p} options={availability}
            labelFor={value => guideAvailabilityLabels[value]} has={value => draft.availability === value}
            onChoose={availability => onChange({ ...draft, availability })} />}
          {modalities.length > 0 && <FilterGroup title="Modalidades" palette={p} options={modalities}
            labelFor={value => guideModalityLabels[value]} has={value => draft.modalities.includes(value)}
            onChoose={value => onChange({ ...draft, modalities: toggle(draft.modalities, value) })} multi />}
          {personal.length > 1 && <FilterGroup title="Coleções pessoais" palette={p} options={personal}
            description={dishesMode ? 'As coleções filtram os restaurantes, não os pratos.' : undefined} labelFor={value => guidePersonalLabels[value]} has={value => draft.personal === value}
            onChoose={personal => onChange({ ...draft, personal })} />}
        </ScrollView>
        <View style={[styles.footer, { borderColor: p.border, paddingBottom: Math.max(12, bottom) }]}>
          <Text accessibilityLiveRegion="polite" style={[journeyStyles.muted, styles.total, { color: p.textSecondary }]}>{countLabel}</Text>
          <View style={styles.footerActions}>
            <JourneyAction label="Limpar" palette={p} onPress={onClear} />
            <JourneyAction label="Aplicar filtros" palette={p} onPress={onApply} primary />
          </View>
        </View>
      </Animated.View>
    </GestureHandlerRootView>
  </Modal>;
}

function RemoveFilter({ label, palette: p, onPress }: { label: string; palette: JourneyPalette; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={`Remover filtro ${label}`} onPress={onPress}
    style={({ pressed }) => [styles.choice, {
      borderColor: p.border, backgroundColor: pressed ? p.raised : p.accentSoft,
    }]}>
    <Text style={[journeyStyles.muted, { color: p.accentText }]}>{label}</Text>
    <KomaIcon name="close" size={15} color={p.accentText} />
  </Pressable>;
}

function FilterGroup<T extends string,>({ title, palette: p, options, description, labelFor, has, onChoose, multi = false }: {
  title: string;
  palette: JourneyPalette;
  options: readonly T[];
  description?: string;
  labelFor: (option: T) => string;
  has: (option: T) => boolean;
  onChoose: (option: T) => void;
  multi?: boolean;
}) {
  const reduced = useReducedMotion();
  return <View style={[styles.group, { borderColor: p.border }]}>
    <Text accessibilityRole="header" style={[journeyStyles.label, { color: p.textPrimary }]}>{title}</Text>
    {description && <Text style={[journeyStyles.muted, { color: p.textSecondary }]}>{description}</Text>}
    <View style={journeyStyles.wrap}>
      {options.map(value => {
        const checked = has(value);
        return <Pressable key={value} accessibilityRole={multi ? 'checkbox' : 'radio'} accessibilityState={{ checked }}
          accessibilityLabel={labelFor(value)} onPress={() => onChoose(value)}
          style={({ pressed }) => [styles.choice, {
            backgroundColor: checked || pressed ? p.accentSoft : p.panel,
            borderColor: checked ? p.actionBg : p.border,
          }]}>
          {checked && <Animated.View entering={reduced ? undefined : FadeIn.duration(120).reduceMotion(ReduceMotion.System)}>
            <KomaIcon name="checked" size={14} color={p.accentText} />
          </Animated.View>}
          <Text style={[journeyStyles.label, { color: checked ? p.accentText : p.textPrimary }]}>{labelFor(value)}</Text>
        </Pressable>;
      })}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  panel: { width: '100%', maxWidth: 680, alignSelf: 'center', borderTopLeftRadius: 22, borderTopRightRadius: 22, overflow: 'hidden' },
  handleArea: { minHeight: 28, alignItems: 'center', justifyContent: 'center' },
  handle: { width: 34, height: 4, borderRadius: 2 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, borderBottomWidth: StyleSheet.hairlineWidth },
  headerTitle: { flex: 1 },
  close: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { paddingHorizontal: 16 },
  group: { paddingVertical: 12, gap: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  choice: { minWidth: 44, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 5, paddingHorizontal: 10, borderWidth: 1, borderRadius: 22 },
  footer: { borderTopWidth: StyleSheet.hairlineWidth, gap: 6, paddingTop: 10, paddingHorizontal: 16 },
  total: { fontVariant: ['tabular-nums'] },
  footerActions: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 },
});
