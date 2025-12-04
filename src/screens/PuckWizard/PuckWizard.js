import { useEffect, useState } from 'react';

import { Image, StyleSheet, View } from 'react-native';
import { PanGestureHandler } from 'react-native-gesture-handler';
import { Text } from 'react-native-paper';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSelector, useDispatch } from 'react-redux';

import PuckEnd from './PuckEnd';
import PuckProgress from './PuckProgress';
import PuckStart from './PuckStart';
import Images from '../../assets/images';
import RoundBlackPuck from '../../assets/images/round_black_reader_puck.svg';
import StarsLightWide from '../../assets/images/stars_light_wide.svg';
import StarsWide from '../../assets/images/stars_wide.svg';
import Tick from '../../assets/images/tick.svg';
import BluetoothManager from '../../helpers/BluetoothManager';
import Constants from '../../helpers/Constants';
import Enums from '../../helpers/Enums';
import { HeightPercentage, WidthPercentage } from '../../helpers/ResponsiveDesign';
import utils from '../../helpers/Utils';
import { setBleHeaderData, setPatientData } from '../../redux/Slice/ChartSlice';
import { setMenuStatus } from '../../redux/Slice/UserSlice';
import apiService from '../../service/ApiService';

export default function PuckWizard({ navigation }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const peripheralId = useSelector((state) => state.ChartReducer.peripheralId);
  const serviceUUId = useSelector((state) => state.ChartReducer.serviceUUId);
  const dispatch = useDispatch();

  const received = 'headerReceived';

  const opacity = useSharedValue(1);
  const opacityLight = useSharedValue(0);

  useEffect(() => {
    let intervalId;
    let parsedData;
    const handleRead = async () => {
      const data = await BluetoothManager.readDataFromBle(peripheralId, serviceUUId, serviceUUId);
      const splitString = data.split('hydrost-')[1];
      parsedData = JSON.parse(splitString);
      if (parsedData) {
        dispatch(setBleHeaderData(parsedData));
        getPatientInfoById(parsedData.implantNo);
      }
    };
    intervalId = setInterval(() => {
      if (!parsedData) {
        handleRead();
      }
    }, 1000); // Read every second
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      opacity.value = opacity.value === 1 ? 0 : 1;
      opacityLight.value = opacityLight.value === 1 ? 0 : 1;
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const getPatientInfoById = async (implantNo) => {
    const { data, error } = await apiService.getPatientInfoByIdAsync(implantNo);
    if (data) {
      dispatch(setPatientData(data));
      BluetoothManager.WriteData(peripheralId, serviceUUId, serviceUUId, received);
      navigation.navigate(Constants.screen.chart, { fromScreen: Constants.screen.puckWizard });
      dispatch(setMenuStatus(Enums.status.pairedWithAll));
      dispatch({ type: 'START_INTERVAL' });
    }
    if (error) {
      utils.showToastMessageError(error);
    } else if (!data) {
      navigation.navigate(Constants.screen.implantInPatient);
    }
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value
    };
  });

  const animatedStyleLight = useAnimatedStyle(() => {
    return {
      opacity: opacityLight.value
    };
  });

  const renderView = () => {
    return (
      <View style={styles.container}>
        <View style={{ padding: Constants.paddingSmall }}>
          <Text variant='headlineSmall'>Puck connected to Display</Text>
        </View>
        <View style={styles.tick}>
          <Tick width={WidthPercentage(32)} height={HeightPercentage(32)} />
        </View>

        <Animated.View style={[styles.lightStars, animatedStyleLight]}>
          <StarsLightWide width={WidthPercentage(27)} height={HeightPercentage(27)} />
        </Animated.View>
        <Animated.View style={[styles.stars, animatedStyle]}>
          <StarsWide width={WidthPercentage(27)} height={HeightPercentage(27)} />
        </Animated.View>
        <View style={styles.Puck}>
          <RoundBlackPuck width={WidthPercentage(51)} height={HeightPercentage(51)} />
        </View>

        <View style={{ paddingHorizontal: Constants.paddingSmall }}>
          <Text variant='headlineSmall' style={{ paddingBottom: 8 }}>
            Next, connect with implant
          </Text>
          <Text variant='bodyLarge'>Position the Puck as close as possible to the implant.</Text>
        </View>
        <View
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            padding: Constants.paddingSmall
          }}
        >
          <Image source={Images.inapp_head} style={{ width: 92, height: 156 }} />
        </View>
      </View>
    );
  };

  const components = [
    <View style={styles.container}>{renderView()}</View>,
    <View style={styles.container}>
      <PuckStart />
    </View>,
    <View style={styles.container}>
      <PuckProgress />
    </View>,
    <View style={styles.container}>
      <PuckEnd navigation={navigation} />
    </View>
  ];

  const onHandlerStateChange = (event) => {
    if (event.nativeEvent.state === 5) {
      if (event.nativeEvent.translationX < -50 && currentIndex < components.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else if (event.nativeEvent.translationX > 50 && currentIndex > 0) {
        setCurrentIndex(currentIndex - 1);
      }
    }
  };

  const renderDots = () => {
    return (
      <View style={styles.alignDots}>
        {components.map((_, index) => (
          <View key={index} style={[styles.dot, currentIndex === index ? styles.activeDot : styles.inactiveDot]} />
        ))}
      </View>
    );
  };

  return (
    <>
      <PanGestureHandler onHandlerStateChange={onHandlerStateChange}>{components[currentIndex]}</PanGestureHandler>
      {renderDots()}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  tick: {
    position: 'absolute',
    zIndex: 99,
    right: WidthPercentage(16),
    top: HeightPercentage(4)
  },
  lightStars: {
    position: 'absolute',
    zIndex: 99,
    left: WidthPercentage(36),
    top: HeightPercentage(14.5)
  },
  stars: {
    position: 'absolute',
    zIndex: 99,
    left: WidthPercentage(36),
    top: HeightPercentage(14.5)
  },
  Puck: {
    left: WidthPercentage(24),
    top: HeightPercentage(0),
    flex: 1
  },
  alignDots: {
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    paddingVertical: 16
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginHorizontal: 5
  },
  activeDot: {
    backgroundColor: 'blue'
  },
  inactiveDot: {
    backgroundColor: 'gray'
  }
});
