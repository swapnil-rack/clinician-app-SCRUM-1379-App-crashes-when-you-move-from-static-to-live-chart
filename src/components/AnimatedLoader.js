import { useEffect, useRef, useState } from 'react';

import { View, StyleSheet, Animated } from 'react-native';
import { useTheme } from 'react-native-paper';

const SIZE = 26;
const MARGIN = 12;
const dots = [0, 1, 2];

const AnimatedLoader = () => {
  const theme = useTheme();
  const [active, setActive] = useState(0);
  const scales = useRef(dots.map(() => new Animated.Value(1))).current;

  useEffect(() => {
    const interval = setInterval(() => {
      setActive((prev) => (prev >= 2 ? 0 : prev + 1));
    }, 300);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    scales.forEach((scale, i) => {
      Animated.timing(scale, {
        toValue: i === active ? 1.4 : 1,
        duration: 400,
        useNativeDriver: true
      }).start();
    });
  }, [active, scales]);

  return (
    <View style={styles.main}>
      {dots.map((i) => (
        <Animated.View
          key={i}
          style={{
            height: SIZE,
            width: SIZE,
            borderRadius: SIZE / 2,
            marginHorizontal: MARGIN,
            backgroundColor: theme.colors.disabled,
            transform: [{ scale: scales[i] }]
          }}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center'
  }
});

export default AnimatedLoader;
