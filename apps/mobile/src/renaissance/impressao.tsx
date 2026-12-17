import { View } from 'react-native';
import Svg, { Path, G } from 'react-native-svg';
import { RENAISSANCE } from '@koma-b2c/design-tokens/renaissance';
import { useStudio } from './context';

// Desenho em duas chapas. Os cortes vazados na cuia acompanham o papel do tema.
export function Impressao({ size = 122, motif = 'cuia' }: { size?: number; motif?: 'cuia' | 'cafe' }) {
  const { p } = useStudio();
  const tinta = p.textPrimary;
  const papel = p.page;
  const barro = RENAISSANCE.brand;
  return <View aria-hidden style={{ width: size, height: size * .75 }}>
    <Svg width="100%" height="100%" viewBox="0 0 168 126" accessible={false}>
      <Path fill={barro} d="M93 19L98 3 100 18 107 9 105 20 121 6 113 23 129 16 119 28 137 25 123 35 145 37 125 42 139 50 124 48 135 61 118 55 126 70 114 61 104 72 77 66 61 58 48 60 58 50 40 52 57 43 42 39 58 36 48 26 61 31 54 18 67 26 64 10 76 22 78 5 84 20 88 10 89 19Z" />
      <Path fill={papel} d="M62 42C63 12 113 8 120 39 125 78 60 81 62 42Z" />
      <Path fill={barro} d="M66 41C69 12 116 15 117 43 119 77 62 68 66 41Z" />
      <Path fill={tinta} d="M2 96Q20 78 42 75L53 67 62 72 87 60 103 67 141 47 166 64 151 61 136 66 151 65 164 74 144 70 117 82 144 76 162 90 82 106Z" />
      <Path fill={papel} d="M110 69L140 52 157 62 141 57 129 62 141 55ZM118 74L145 60 131 70 151 66 130 73Z" />
      <Path fill={tinta} d="M19 87L18 68Q5 65 7 48Q8 44 12 47L13 58 18 61 17 36Q20 29 24 35L25 51 30 47 30 40Q35 33 37 41L36 50Q32 57 25 58L26 86ZM41 76L41 60 44 58 46 65 49 62 52 63 48 70 46 70 46 76Z" />
      <Path fill={papel} d="M20 37L22 43 22 80 20 67ZM9 51L11 60 16 64 9 61ZM27 55L33 49 33 42 35 50Z" />
      <Path fill={tinta} d="M26 19L33 21 44 13 38 21 45 24 34 24ZM126 8L135 11 143 6 138 14 133 15Z" />
      <Path fill={tinta} d="M3 105L50 96 98 92 160 100 139 102 166 109 115 108 145 114 94 114 118 119 54 119 39 115 13 114 36 109Z" />
      <Path fill={papel} d="M21 105L56 100 36 105ZM112 101L151 105 122 105ZM36 112L67 110 58 113ZM85 115L111 112 102 115Z" />
      {motif === 'cuia' ? <G>
        <Path fill={tinta} stroke={papel} strokeWidth={3} d="M90 73L138 22Q147 16 150 24L148 30 101 76Z" />
        <Path fill={tinta} stroke={papel} strokeWidth={3} d="M29 65Q41 49 78 53L118 57 136 64Q130 95 103 101L100 110 65 110 60 104Q37 99 29 65Z" />
        <Path fill={papel} d="M36 65C46 51 119 56 129 65 118 74 54 76 36 65Z" />
        <Path fill={barro} d="M44 65Q56 53 120 65L102 69 61 69ZM63 98L103 98 96 106 68 105Z" />
        <Path fill={papel} d="M38 72Q80 84 128 71L122 76Q87 85 42 76ZM44 79L57 81 55 91ZM61 82L71 83 69 95ZM76 84H87L82 96ZM92 83L104 82 95 95ZM109 81L121 78 110 91Z" />
      </G> : <G>
        <Path fill={tinta} stroke={papel} strokeWidth={3} fillRule="evenodd" d="M47 52Q73 40 109 51L110 59Q144 51 133 81L123 89 106 89Q96 106 88 107H67Q48 100 47 52ZM110 70L109 80Q129 81 123 68Z" />
        <Path fill={papel} d="M52 52Q80 43 104 52 89 64 52 52ZM53 61L58 63 62 94 56 85ZM65 67L69 66 70 91 68 96Z" />
        <Path fill={barro} d="M58 53Q80 48 97 53 81 58 58 53ZM88 67L94 76 88 87 80 76Z" />
      </G>}
      <Path fill={tinta} d="M70 42Q58 37 68 27L75 22Q77 28 70 31L67 36ZM82 43Q74 37 86 28L87 17Q96 26 85 34L81 38Z" />
    </Svg>
  </View>;
}
