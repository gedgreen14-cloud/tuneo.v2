import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

type Props = {
  isPlaying: boolean;
  color?: string;
  barWidth?: number;
  maxHeight?: number;
};

/**
 * Icône d'égaliseur pour le morceau en cours de lecture dans la liste des
 * chansons. Anime 3 barres en boucle tant que isPlaying == true ; s'arrête
 * net et reste figée en pause. Seul le morceau actif doit utiliser ce
 * composant : les autres gardent une icône égaliseur statique classique.
 *
 * Portage direct de EqualizerBars.kt.
 */
export function EqualizerBars({ isPlaying, color = '#FFFFFF', barWidth = 3, maxHeight = 16 }: Props) {
  const bar1 = useRef(new Animated.Value(0.25)).current;
  const bar2 = useRef(new Animated.Value(0.25)).current;
  const bar3 = useRef(new Animated.Value(0.25)).current;

  useEffect(() => {
    if (!isPlaying) {
      bar1.stopAnimation();
      bar2.stopAnimation();
      bar3.stopAnimation();
      return;
    }

    const loop = (value: Animated.Value, duration: number, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(value, { toValue: 1, duration, delay, easing: Easing.linear, useNativeDriver: false }),
          Animated.timing(value, { toValue: 0.25, duration, easing: Easing.linear, useNativeDriver: false }),
        ]),
      );

    const animations = [loop(bar1, 420, 0), loop(bar2, 560, 90), loop(bar3, 480, 180)];
    animations.forEach((a) => a.start());

    return () => animations.forEach((a) => a.stop());
  }, [isPlaying, bar1, bar2, bar3]);

  if (!isPlaying) {
    // En pause : icône égaliseur statique classique, pas d'animation.
    return <Icon name="equalizer" size={maxHeight} color={color} />;
  }

  const bars = [bar1, bar2, bar3];

  return (
    <View style={styles.row}>
      {bars.map((bar, index) => (
        <Animated.View
          key={index}
          style={[
            styles.bar,
            {
              width: barWidth,
              marginLeft: index > 0 ? 2 : 0,
              backgroundColor: color,
              height: bar.interpolate({ inputRange: [0, 1], outputRange: [0, maxHeight] }),
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end' },
  bar: { borderRadius: 1 },
});
