import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Text, View, StyleSheet, TextStyle, LayoutChangeEvent } from 'react-native';

type Props = {
  text: string;
  color: string;
  fontSize?: number;
  fontWeight?: TextStyle['fontWeight'];
  style?: TextStyle;
};

/**
 * Texte sur une seule ligne qui défile automatiquement en boucle quand il
 * est trop long pour l'espace disponible, et reste statique sinon.
 *
 * Implémentation maison avec Animated (pas de dépendance externe) : on
 * mesure la largeur du texte et du conteneur, et on n'anime que si le
 * texte dépasse. Plus fiable qu'une lib tierce peu maintenue.
 *
 * Portage de MarqueeText.kt.
 */
export function MarqueeText({ text, color, fontSize = 16, fontWeight, style }: Props) {
  const [containerWidth, setContainerWidth] = useState(0);
  const [textWidth, setTextWidth] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;

  const needsScroll = textWidth > containerWidth && containerWidth > 0;

  useEffect(() => {
    if (!needsScroll) {
      translateX.setValue(0);
      return;
    }

    const distance = textWidth - containerWidth + 16;
    const duration = distance * 40; // vitesse constante, proportionnelle à la distance

    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(1000),
        Animated.timing(translateX, { toValue: -distance, duration, easing: Easing.linear, useNativeDriver: true }),
        Animated.delay(1000),
        Animated.timing(translateX, { toValue: 0, duration: 300, easing: Easing.linear, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [needsScroll, textWidth, containerWidth, translateX]);

  function onContainerLayout(e: LayoutChangeEvent) {
    setContainerWidth(e.nativeEvent.layout.width);
  }

  function onTextLayout(e: LayoutChangeEvent) {
    setTextWidth(e.nativeEvent.layout.width);
  }

  return (
    <View style={styles.container} onLayout={onContainerLayout}>
      <Animated.Text
        onLayout={onTextLayout}
        numberOfLines={1}
        style={[
          { color, fontSize, fontWeight, transform: [{ translateX }] },
          needsScroll ? styles.noWrap : undefined,
          style,
        ]}
      >
        {text}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { overflow: 'hidden' },
  noWrap: { width: 2000 }, // large, pour que le texte ne soit jamais tronqué pendant le défilement
});
