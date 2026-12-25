import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { RENAISSANCE_FACADE_INKS as inks } from '@koma-b2c/design-tokens/renaissance';
import { RENAISSANCE_FACADES as buildings } from '@koma-b2c/design-tokens/renaissance-facades';

const scenes: Record<string, { wall: string; ink: string }> = {
  'rest-01': { wall: inks.tomato, ink: inks.corn },
  'rest-03': { wall: inks.berry, ink: inks.pistachio },
  'rest-04': { wall: inks.black, ink: inks.orange },
  'guia-aloa': { wall: inks.black, ink: inks.corn },
  'guia-tabuleiro': { wall: inks.berry, ink: inks.orange },
  'guia-mandacaru': { wall: inks.palm, ink: inks.pistachio },
  'guia-forno': { wall: inks.tomato, ink: inks.corn },
  'guia-luar': { wall: inks.black, ink: inks.pistachio },
};
const fallback = { wall: inks.palm, ink: inks.corn };
const rays = Array.from({ length: 48 }, (_, i) => ({
  transform: `rotate(${7.5 * i})`, d: i % 3 ? 'M-4 -125 -1 -160 3 -124Z' : 'M-4 -125 3 -182 3 -124Z',
}));
const ridges = Array.from({ length: 23 }, (_, i) => `translate(${i * 22 - 12} ${282 + Math.cos(i * .6) * 8}) rotate(-15)`);
const pavement = Array.from({ length: 15 }, (_, i) => `translate(${i * 17} ${23 + 5 * Math.cos(i)})`);

function Facade({ id, wall, ink }: { id: string; wall: string; ink: string }) {
  const house = buildings[id] ?? buildings['rest-02'];
  return <Svg width="100%" height="100%" viewBox="0 0 128 120" accessible={false}>
    <Path fill={inks.cream} d="M8 104 17 102 19 49 110 49 112 102 122 104 121 109 9 110Z"/>
    <Path fill={inks.cream} d={house.roof}/>
    <G fill={wall}>
      <Path d={house.icon}/>
      <Path d="M26 95 27 68 53 68 53 94ZM77 94 76 68 103 69 103 95ZM57 103 58 70Q64 61 71 70L72 103Z"/>
    </G>
    <Path fill="none" stroke={inks.cream} strokeWidth={3} d="M39 69V96M89 67V96M61 84H66M26 84H52M78 84H102"/>
    <Path fill={inks.cream} stroke={wall} strokeWidth={3} d="M13 50 115 50 123 65Q112 72 102 65Q91 74 81 65Q71 74 60 65Q51 73 41 65Q34 73 24 65Q11 71 5 65Z"/>
    <G fill={ink}>
      {Array.from({ length: house.windows }, (_, i) => <Path key={i} d="M-4 51H4L6 64Q0 70 -6 64Z"
        transform={`translate(${13 + (i + .5) * 102 / house.windows} 0)`}/>)}
      <Path d="M10 100 7 85 22 86 20 101M7 85Q1 82 2 73Q11 76 12 85Q8 76 14 70Q20 78 15 85Q17 78 25 76Q25 85 17 85M106 101V80L121 82 119 101M105 81Q97 77 99 71Q108 73 110 81Q107 74 113 69Q119 75 116 82Q120 70 127 73Q126 80 117 82"/>
    </G>
  </Svg>;
}

// The illustration is decorative. Restaurant names remain real text in the row.
export function HomeFacade({ id, editorial, width }: { id: string; editorial?: boolean; width: number }) {
  const { wall, ink } = scenes[id] ?? fallback;
  return <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
    testID={`home-${editorial ? 'street' : 'facade'}-${id}`}
    style={[styles.art, { width, height: editorial ? 86 : width, backgroundColor: wall,
      borderRadius: editorial ? 4 : width / 2, borderTopRightRadius: editorial ? 20 : width / 2 }]}>
    {editorial && <Svg width="100%" height="100%" viewBox="0 0 480 300" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill} accessible={false}>
      <G transform="translate(391 153)" fill={ink}>
        {rays.map(({ d, transform }, i) => <Path key={i} d={d} transform={transform}/>)}
        <Path d="M-118 7Q-124 -112 -3 -117C152 -117 158 113 3 120Q-100 118 -118 7Z"/>
      </G>
      <G fill={ink}>
        <Path d="M0 287Q50 250 99 270T201 268Q266 212 335 258L420 213 480 239V301H0Z"/>
        <Path d="M194 285Q158 260 165 216Q197 231 195 266Q184 220 211 191Q227 237 201 266Q219 230 244 234Q231 269 194 285"/>
        <Path d="M0 33 22 39 0 40M0 9 31 32 0 18M24 0 38 25 16 0"/>
      </G>
      <G fill={wall}>
        <Path d="M198 267 207 216 203 248M190 264 172 233 182 254M209 264 230 244 219 257"/>
        {ridges.map((transform, i) => <Path key={i} d="M0 7Q13 -4 33 2L18 2Z" transform={transform}/>)}
      </G>
    </Svg>}
    <View style={editorial ? styles.streetFacade : styles.roundFacade}>
      <Facade id={id} wall={wall} ink={ink}/>
    </View>
    {editorial && <Svg width="100%" height="20%" viewBox="0 0 240 44" preserveAspectRatio="none" style={styles.pavement} accessible={false}>
      <Path fill={inks.cream} d="M0 20Q18 14 29 19L85 14 160 15 208 11 240 13V44H0Z"/>
      {pavement.map((transform, i) => <Path key={i} d="M-5 8 5 0 12 1Z" transform={transform} fill={wall}/>)}
    </Svg>}
  </View>;
}

export function HomeDockMark({ color }: { color: string }) {
  return <Svg accessible={false} testID="renaissance-dock-current-mark" width={26} height={4} viewBox="0 0 100 100" preserveAspectRatio="none">
    <Path fill={color} d="M0 35 24 14 88 0 100 62 77 64 90 84 15 100Z"/>
  </Svg>;
}

export function HomeDockTicket({ color, filled }: { color: string; filled: boolean }) {
  return <Svg accessible={false} testID="renaissance-dock-ticket" width={54} height={51} viewBox="-2 -2 104 104" preserveAspectRatio="none">
    <Path testID="renaissance-dock-ticket-shape" fill={filled ? color : "none"} stroke={color} strokeWidth={2.5} strokeLinejoin="round" d="M49 0 59 6 70 3 77 12 89 14 91 26 99 34 96 46 100 56 93 65 93 77 82 81 77 92 65 92 55 100 45 96 33 99 24 90 12 88 10 77 1 70 4 57 0 46 6 38 6 25 17 20 22 9 34 10Z"/>
  </Svg>;
}

export function HomeAccentIcon({ name, color, size = 22 }: { name: 'star' | 'compass' | 'book'; color: string; size?: number }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}
    fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    {name === 'star' ? <Path fill={color} d="M12 2l3 6.2 6.9 1-5 4.8 1.2 6.8-6.1-3.2-6.1 3.2 1.2-6.8-5-4.8 6.9-1Z"/>
      : name === 'compass' ? <><Circle cx={12} cy={12} r={10}/><Path d="m16.2 7.8-2.4 6-6 2.4 2.4-6z"/></>
      : <><Path d="M12 7v14M3 18V5h4a5 5 0 0 1 5 2 5 5 0 0 1 5-2h4v13h-4a6 6 0 0 0-5 3 6 6 0 0 0-5-3z"/></>}
  </Svg>;
}

const styles = StyleSheet.create({
  art: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  roundFacade: { width: '85%', height: '84%', marginTop: '-3%' },
  streetFacade: { width: '100%', height: '91%', position: 'absolute', bottom: '4%' },
  pavement: { position: 'absolute', bottom: 0, left: 0 },
});
