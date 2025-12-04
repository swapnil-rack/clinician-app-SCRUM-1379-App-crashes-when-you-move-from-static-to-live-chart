import { useEffect } from 'react';

import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import RoundBlackPuck from '../../assets/images/round_black_reader_puck.svg';
import WhiteStars from '../../assets/images/white_stars.svg';
import PuckBottomButtons from '../../components/PuckBottomButtons';
import Constants from '../../helpers/Constants';
import { HeightPercentage, WidthPercentage } from '../../helpers/ResponsiveDesign';

export default function PuckProgress() {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withRepeat(
      withTiming(0.4, { duration: 2000 }), // Animation to repeat
      -1, // Infinite loop
      true // Reverse on repeat
    );
  }, [scale]);

  const scaleStar = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value } // Scale between 1 and 1.2
    ]
  }));

  const renderView = () => {
    return (
      <View style={styles.container}>
        <View
          style={{
            padding: 20,
            flex: 2
          }}
        >
          <Text variant='headlineLarge'>Getting close!</Text>
          <Text variant='headlineMedium' style={{ paddingVertical: 4 }}>
            Center the puck directly over the implant.
          </Text>
          <Text variant='bodyLarge'>Puck will vibrate and light will be solid green once the implant is found.</Text>
        </View>

        <View style={styles.puck}>
          <Animated.View style={[styles.whiteStars, scaleStar]}>
            <WhiteStars width={HeightPercentage(19)} height={HeightPercentage(19)} />
          </Animated.View>
          <RoundBlackPuck width={HeightPercentage(40)} height={HeightPercentage(40)} />
        </View>
        <View style={{ paddingHorizontal: Constants.paddingMedium }}>
          <PuckBottomButtons />
        </View>
      </View>
    );
  };

  return <>{renderView()}</>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  puck: {
    flex: 3,
    justifyContent: 'center',
    alignItems: 'center',
    bottom: HeightPercentage(4.5)
  },
  whiteStars: {
    bottom: HeightPercentage(19.5),
    position: 'absolute',
    left: WidthPercentage(31),
    zIndex: 99
  }
});
