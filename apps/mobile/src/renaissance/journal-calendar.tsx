import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { RENAISSANCE, RENAISSANCE_HOME_INKS } from '@koma-b2c/design-tokens/renaissance';
import { KomaIcon } from '../components/KomaIcon';
import { useStudio } from './context';
import { Copy, design } from './ui';
import { journalMonthTitle, type JournalDay } from './journal-month';

function MonthButton({ label, icon, disabled, onPress }: {
  label: string; icon: 'back' | 'arrow'; disabled: boolean; onPress: () => void;
}) {
  const { p } = useStudio();
  const [focused, setFocused] = useState(false);
  return <Pressable accessibilityRole="button" accessibilityLabel={label}
    accessibilityHint="Folhear meses que possuem registros" accessibilityState={{ disabled }} disabled={disabled}
    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onPress={onPress}
    style={({ pressed }) => [design.touch, styles.monthButton, { borderColor: p.border,
      backgroundColor: pressed || focused ? p.accentSoft : p.panel, opacity: disabled ? .48 : 1,
      outlineWidth: focused ? 2 : 0, outlineColor: p.accentText,
    }]}>
    <KomaIcon name={icon} size={19} color={p.textPrimary}/>
  </Pressable>;
}

export function JournalCalendar({ month, cells, records, days, older, newer, onOlder, onNewer }: {
  month: string; cells: (JournalDay | null)[]; records: number; days: number;
  older: boolean; newer: boolean; onOlder: () => void; onNewer: () => void;
}) {
  const { p, theme } = useStudio();
  const palette = RENAISSANCE_HOME_INKS[theme];
  const title = journalMonthTitle(month);
  const label = cells.filter((cell): cell is JournalDay => Boolean(cell?.count))
    .map(cell => `dia ${cell.day}, ${cell.count} ${cell.count === 1 ? 'registro' : 'registros'}`).join('; ');
  const strongText = theme === 'dark' ? RENAISSANCE.black : palette.paper;
  return <View style={[styles.calendar, { backgroundColor: palette.paper, borderColor: palette.line }]}>
    <View style={styles.monthHead}>
      <MonthButton label="Mês anterior" icon="back" disabled={!older} onPress={onOlder}/>
      <View style={styles.heading}>
        <Copy kind="head" style={styles.title}>{title}</Copy>
        <Copy kind="meta" style={styles.summary}>{records} {records === 1 ? 'registro' : 'registros'} · {days} {days === 1 ? 'dia' : 'dias'}</Copy>
      </View>
      <MonthButton label="Mês seguinte" icon="arrow" disabled={!newer} onPress={onNewer}/>
    </View>
    <View testID="journal-month-calendar" accessible accessibilityLabel={`Calendário de ${title}. Dias com registros: ${label || 'nenhum'}.`}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.grid}>
        {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((letter, index) => <View key={'weekday-' + index} style={styles.weekday}>
          <Copy kind="meta" style={styles.dayNumber}>{letter}</Copy>
        </View>)}
        {cells.map((cell, index) => <View key={cell?.date ?? 'blank-' + index} style={styles.slot}>
          {cell && <View style={[styles.day, {
            backgroundColor: cell.count >= 2 ? palette.accent : cell.count ? palette.selected : palette.tint,
            borderColor: cell.count === 1 ? palette.accent : palette.line,
          }]}><Copy kind="meta" style={styles.dayNumber} color={cell.count >= 2 ? strongText : cell.count ? palette.ink : palette.muted}>{cell.day}</Copy></View>}
        </View>)}
      </View>
    </View>
    <View style={styles.legend} accessible={false} importantForAccessibility="no-hide-descendants">
      <View style={[styles.legendSquare, { backgroundColor: palette.selected, borderColor: palette.accent }]}/>
      <Copy kind="meta" style={styles.legendText}>1 registro no dia</Copy>
      <View style={[styles.legendSquare, { backgroundColor: palette.accent, borderColor: palette.accent }]}/>
      <Copy kind="meta" style={styles.legendText}>2 ou mais</Copy>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  calendar: { borderWidth: 1, borderRadius: 11, padding: 11, gap: 11 },
  monthHead: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  monthButton: { width: 44, height: 44, borderWidth: 1, borderRadius: 8 },
  heading: { flex: 1, minWidth: 0, gap: 3, alignItems: 'center' },
  title: { fontSize: 18, lineHeight: 22, letterSpacing: -.35, textAlign: 'center' },
  summary: { textAlign: 'center', fontSize: 12, lineHeight: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  weekday: { width: '14.2857%', alignItems: 'center', paddingBottom: 4 },
  slot: { width: '14.2857%', padding: 2, aspectRatio: 1.25 },
  day: { flex: 1, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: 5 },
  dayNumber: { fontSize: 11, lineHeight: 15, textAlign: 'center' },
  legend: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  legendSquare: { width: 12, height: 12, borderRadius: 3, borderWidth: 1 },
  legendText: { fontSize: 11, lineHeight: 15, marginRight: 6 },
});
