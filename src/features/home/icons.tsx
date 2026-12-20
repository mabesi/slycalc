import { colors } from '@/theme/tokens';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export const HEART_PATH =
  'M12 20.2s-7.2-4.5-7.2-9.5A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.2 3.5c0 5-7.2 9.5-7.2 9.5Z';

export type IconName =
  | 'descontos'
  | 'comparador'
  | 'divisao'
  | 'cupom'
  | 'parcelas'
  | 'conversores'
  | 'combustivel'
  | 'regra3'
  | 'orcamento'
  | 'margem'
  | 'datas'
  | 'areas'
  | 'heart'
  | 'globe'
  | 'sliders'
  | 'grid'
  | 'gear'
  | 'backspace'
  | 'help'
  | 'history'
  | 'trash'
  | 'star'
  | 'starFilled'
  | 'back';

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function Icon({ name, size = 24, color = colors.accent, strokeWidth = 1.6 }: IconProps) {
  const common = {
    stroke: color,
    strokeWidth,
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'descontos' && (
        <>
          <Circle cx={8} cy={16} r={2.3} {...common} />
          <Circle cx={16} cy={8} r={2.3} {...common} />
          <Path d="M5.4 18.6 18.6 5.4" {...common} />
        </>
      )}
      {name === 'comparador' && (
        <>
          <Path d="M12 4.2v15.6M6.6 19.8h10.8M5 8.4h14" {...common} />
          <Path d="M5 8.4 2.7 13.6a3.3 3.3 0 0 0 4.6 0L5 8.4Z" {...common} />
          <Path d="M19 8.4l-2.3 5.2a3.3 3.3 0 0 0 4.6 0L19 8.4Z" {...common} />
        </>
      )}
      {name === 'divisao' && (
        <>
          <Path d="M5 12h14" {...common} />
          <Circle cx={12} cy={6.6} r={1.5} {...common} />
          <Circle cx={12} cy={17.4} r={1.5} {...common} />
        </>
      )}
      {name === 'cupom' && (
        <>
          <Path d="M6 3.5h12v16.2l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3V3.5Z" {...common} />
          <Path d="M9 8h6M9 11.4h6M9 14.8h4" {...common} />
        </>
      )}
      {name === 'parcelas' && (
        <>
          <Rect x={4.2} y={6} width={15.6} height={14} rx={2} {...common} />
          <Path d="M4.2 10.2h15.6M8.6 4v3M15.4 4v3" {...common} />
        </>
      )}
      {name === 'conversores' && (
        <Path d="M4 8h12M13 5l3.2 3-3.2 3M20 16H8M11 13l-3.2 3 3.2 3" {...common} />
      )}
      {name === 'combustivel' && (
        <>
          <Path d="M12 4s5 5.6 5 9a5 5 0 0 1-10 0c0-3.4 5-9 5-9Z" {...common} />
          <Path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5" {...common} />
        </>
      )}
      {name === 'regra3' && (
        <>
          <Rect x={4.5} y={4.5} width={15} height={15} rx={3} {...common} />
          <Path d="M9 9l6 6M15 9l-6 6" {...common} />
        </>
      )}
      {name === 'margem' && (
        <>
          <Path d="M4 17.5 9.5 12l3 3L20 7.5" {...common} />
          <Path d="M15.5 7.5H20V12" {...common} />
        </>
      )}
      {name === 'datas' && (
        <>
          <Rect x={4.2} y={5.2} width={15.6} height={14.8} rx={2} {...common} />
          <Path d="M4.2 9.4h15.6M8.4 3.6v3.2M15.6 3.6v3.2" {...common} />
          <Circle cx={15.6} cy={15.4} r={3} {...common} />
          <Path d="M15.6 13.8v1.8l1.3.9" {...common} />
        </>
      )}
      {name === 'areas' && (
        <>
          <Rect x={3.4} y={8} width={17.2} height={8} rx={1.5} {...common} />
          <Path d="M7 8v2.4M10.4 8v3.4M13.8 8v2.4M17.2 8v3.4" {...common} />
        </>
      )}
      {name === 'orcamento' && (
        <>
          <Circle cx={12} cy={12} r={7.4} {...common} />
          <Path d="M12 12V4.6M12 12h7.4" {...common} />
          <Path d="M12 12V4.6A7.4 7.4 0 0 1 19.4 12Z" fill={color} fillOpacity={0.16} stroke="none" />
        </>
      )}
      {name === 'heart' && (
        <Path d={HEART_PATH} {...common} />
      )}
      {name === 'globe' && (
        <>
          <Circle cx={12} cy={12} r={8.4} {...common} />
          <Path d="M3.6 12h16.8M12 3.6c2.6 2.4 2.6 14.4 0 16.8M12 3.6c-2.6 2.4-2.6 14.4 0 16.8" {...common} />
        </>
      )}
      {name === 'gear' && (
        <>
          <Circle cx={12} cy={12} r={6.4} {...common} />
          <Circle cx={12} cy={12} r={2.8} {...common} />
          <Path
            d="M12 3.2v2.4M12 18.4v2.4M3.2 12h2.4M18.4 12h2.4M5.7 5.7l1.7 1.7M16.6 16.6l1.7 1.7M18.3 5.7l-1.7 1.7M7.4 16.6l-1.7 1.7"
            {...common}
          />
        </>
      )}
      {name === 'grid' && (
        <>
          <Rect x={4} y={4} width={6.5} height={6.5} rx={1.4} {...common} />
          <Rect x={13.5} y={4} width={6.5} height={6.5} rx={1.4} {...common} />
          <Rect x={4} y={13.5} width={6.5} height={6.5} rx={1.4} {...common} />
          <Rect x={13.5} y={13.5} width={6.5} height={6.5} rx={1.4} {...common} />
        </>
      )}
      {name === 'sliders' && (
        <>
          <Path d="M4 7h9M17 7h3M4 17h3M11 17h9" {...common} />
          <Circle cx={15} cy={7} r={2.2} {...common} />
          <Circle cx={8.5} cy={17} r={2.2} {...common} />
        </>
      )}
      {name === 'backspace' && (
        <>
          <Path d="M9 5h10a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9L3 12z" {...common} strokeWidth={1.8} />
          <Path d="M12.5 9.5l5 5M17.5 9.5l-5 5" {...common} strokeWidth={1.8} />
        </>
      )}
      {name === 'help' && (
        <>
          <Circle cx={12} cy={12} r={8.4} {...common} />
          <Path d="M9.5 9.4a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.1 1-1.1 1.9" {...common} />
          <Circle cx={12} cy={17} r={0.9} fill={color} stroke="none" />
        </>
      )}
      {name === 'history' && (
        <>
          <Path d="M4.2 12a7.8 7.8 0 1 0 2.1-5.3" {...common} />
          <Path d="M4.2 4.2v4.4h4.4" {...common} />
          <Path d="M12 8.2v4.4l3 1.8" {...common} />
        </>
      )}
      {name === 'star' && (
        <Path
          d="M12 4.2l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 9.9l5.4-.8L12 4.2Z"
          {...common}
        />
      )}
      {name === 'starFilled' && (
        <Path
          d="M12 4.2l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 9.9l5.4-.8L12 4.2Z"
          {...common}
          fill={color}
        />
      )}
      {name === 'trash' && (
        <>
          <Path d="M4.5 7h15M9.5 7V5.2h5V7M6.5 7l.9 12.2h9.2L17.5 7" {...common} />
          <Path d="M10.2 11v5.4M13.8 11v5.4" {...common} />
        </>
      )}
      {name === 'back' && <Path d="M14.5 5 8 12l6.5 7" {...common} strokeWidth={1.8} />}
    </Svg>
  );
}
