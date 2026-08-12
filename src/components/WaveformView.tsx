import React, { useEffect, useMemo, useState } from 'react';
import Svg, { Line } from 'react-native-svg';

type Props = {
  color: string;
  barCount?: number;
};

const WIDTH = 96;
const HEIGHT = 40;
const TICK_MS = 80; // fréquence de rafraîchissement de l'animation

/**
 * Visualiseur d'ondes en pointillés colorés, animé en continu,
 * représentant "depuis la bibliothèque locale" — sans timer ni barre de
 * progression.
 *
 * Portage de WaveformView.kt (Canvas Compose → react-native-svg). On
 * utilise un setInterval simple plutôt que l'API Animated : le rendu SVG
 * avec valeurs Animated interpolées n'est pas fiable partout, alors qu'un
 * re-render à intervalle fixe donne un résultat visuel identique et un
 * code plus simple à lire.
 */
export function WaveformView({ color, barCount = 28 }: Props) {
  const baseHeights = useMemo(() => {
    return Array.from({ length: barCount }, (_, i) => {
      const base = (Math.sin(i * 0.9) + 1) / 2;
      const seededRandom = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
      return 0.25 + 0.75 * base + seededRandom * 0.15;
    });
  }, [barCount]);

  const [tick, setTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), TICK_MS);
    return () => clearInterval(interval);
  }, []);

  const phase = (tick * TICK_MS) / 1400;
  const barWidth = WIDTH / (barCount * 1.6);
  const gap = barWidth * 0.6;

  return (
    <Svg width={WIDTH} height={HEIGHT}>
      {baseHeights.map((baseHeight, index) => {
        const x = index * (barWidth + gap) + barWidth / 2;
        const alpha = 0.45 + 0.55 * baseHeight;
        const wobble = 0.55 + 0.45 * Math.sin(phase * 6.28 + index * 0.5);
        const barHeight = Math.min(HEIGHT, Math.max(HEIGHT * 0.12, HEIGHT * baseHeight * wobble));

        return (
          <Line
            key={index}
            x1={x}
            x2={x}
            y1={HEIGHT / 2 - barHeight / 2}
            y2={HEIGHT / 2 + barHeight / 2}
            stroke={color}
            strokeOpacity={alpha}
            strokeWidth={barWidth}
            strokeLinecap="round"
          />
        );
      })}
    </Svg>
  );
}
