import { KOMANDINHA as art } from '@koma-b2c/design-tokens/icons/komandinha';
import Svg, { Ellipse, G, Path } from 'react-native-svg';

export function KomandinhaLocal({ size = 94 }: { size?: number }) {
  return (
    <Svg accessible={false} width={size} height={size} viewBox="0 0 112 108">
      <G fill="none" stroke={art.ink} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
        <Path d={art.leftHand} fill={art.paper} />
        <Path d={art.body} fill={art.paper} />
        <Path d={art.foldPath} fill={art.fold} />
        <Path d={art.rightHand} fill={art.paper} />
        <Path d={art.eyes} />
        <Path d={art.smile} />
        <Path d={art.lines} stroke={art.fold} strokeWidth={3} />
        <Ellipse cx={44} cy={54} rx={3.1} ry={1.8} fill={art.cheeks} stroke="none" />
        <Ellipse cx={76} cy={54} rx={3.1} ry={1.8} fill={art.cheeks} stroke="none" />
      </G>
    </Svg>
  );
}
