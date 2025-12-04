import { useEffect } from 'react';

import { Image, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import BlackRoundPuck from '../../assets/images/black_round_puck.svg';
import PuckBottomButtons from '../../components/PuckBottomButtons';
import { HeightPercentage, WidthPercentage } from '../../helpers/ResponsiveDesign';

export default function PuckStart() {
  let scale = useSharedValue(0);

  useEffect(() => {
    (scale.value = withRepeat(withTiming(2.5, { duration: 1200 }), withTiming(0, { duration: 1200 }))), -1, true;
  }, []);

  const headAnimation = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { translateX: -5 * scale.value }, // Moves slightly left as it scales
      { translateY: 3 * scale.value }
    ]
  }));

  const renderView = () => {
    return (
      <View style={styles.container}>
        <View
          style={{
            padding: 12,
            gap: 8
          }}
        >
          <Text variant='headlineSmall'>Place the puck over the implant.</Text>
          <Text variant='bodyLarge'>
            Position the puck as close as possible to the implant. Puck will vibrate and light will be solid green once the implant is
            found.
          </Text>
        </View>
        <View style={styles.animation}>
          <Image source={require('../../assets/images/head.png')} />
          <Animated.View style={[styles.blackRoundPuck, headAnimation]}>
            <BlackRoundPuck width={WidthPercentage(6)} height={HeightPercentage(6)} />
          </Animated.View>
        </View>
        <PuckBottomButtons />
      </View>
    );
  };

  return <>{renderView()}</>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 12
  },
  animation: {
    flex: 3,
    paddingVertical: 20,
    justifyContent: 'center',
    alignItems: 'center'
  },
  blackRoundPuck: {
    position: 'absolute',
    top: HeightPercentage(12),
    left: WidthPercentage(30)
  }
});
