import { useEffect, useRef, useState } from 'react';

import { InteractionManager, StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming
} from 'react-native-reanimated';
import { useDispatch, useSelector } from 'react-redux';

import BlackScreen from '../../assets/images/black_screen.svg';
import Blue from '../../assets/images/blue.svg';
import HandPresssing from '../../assets/images/hand_pressing_big.svg';
import IconBattery from '../../assets/images/icon_battery.svg';
import RoundPuck from '../../assets/images/round_reader_puck.svg';
import BluetoothManager from '../../helpers/BluetoothManager';
import config from '../../helpers/Config';
import Constants from '../../helpers/Constants';
import Enums from '../../helpers/Enums';
import { HeightPercentage, WidthPercentage } from '../../helpers/ResponsiveDesign';
import { setPeripheralId, setServiceUUId } from '../../redux/Slice/ChartSlice';
import { setAuthenticate, setDeviceName, setMenuStatus } from '../../redux/Slice/UserSlice';

export default function PairingScreen({ navigation }) {
  const theme = useTheme();
  const dispatch = useDispatch();
  let handPosition = useSharedValue(0);
  let glowOpacity = useSharedValue(0);
  const intervalId = useRef();
  const listenerRef = useRef(null);
  const taskRef = useRef(null);
  const [isNavigate, setIsNavigate] = useState(false);

  const peripheralId = useSelector((state) => state.ChartReducer.peripheralId);
  const blePermission = useSelector((state) => state.AppReducer.blePermission);

  useEffect(() => {
    dispatch(setMenuStatus(Enums.status.prePaired));
    dispatch(setPeripheralId(''));
    dispatch(setServiceUUId(''));
    dispatch(setAuthenticate({ isAuthModalVisible: false }));
  }, []);

  useEffect(() => {
    if (!peripheralId) {
      intervalId.current = setInterval(() => {
        startScan(); // Assuming startScan is a function that handles scanning
      }, Constants.pollingInterval);
    }
    return () => {
      clearInterval(intervalId.current);
    };
  }, [peripheralId]);

  useEffect(() => {
    if (isNavigate) {
      taskRef.current.cancel();
      if (listenerRef.current) {
        listenerRef.current.remove();
      }
      navigation.navigate(Constants.screen.puckWizard, {
        navigation: navigation
      });
    }
  }, [isNavigate]);

  useEffect(() => {
    taskRef.current = InteractionManager.runAfterInteractions(async () => {
      if (blePermission) {
        initializeBluetooth();
        listenerRef.current = await BluetoothManager.onDiscoverPeripheral(connectBlePeripheral);
      }
    });
  }, [blePermission]);

  useEffect(() => {
    // Animate the glow to blink
    glowOpacity.value = withRepeat(
      withSequence(
        withDelay(1500, withTiming(1, { duration: 500 })),
        withTiming(0, { duration: 500 }),
        withTiming(1, { duration: 500 }),
        withTiming(0, { duration: 500 }),
        withTiming(1, { duration: 500 }),
        withTiming(1, { duration: 500 })
      ),
      -1,
      true
    );
  }, [handPosition, glowOpacity]);

  useEffect(() => {
    // Animate hand movement back and forth smoothly with a delay at the top
    handPosition.value = withRepeat(
      withSequence(
        withDelay(2000, withTiming(-10, { duration: 500, easing: Easing.inOut(Easing.ease) })),
        withTiming(0, { duration: 500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, [handPosition]);

  const initializeBluetooth = () => {
    // Turn on Bluetooth if it is not on
    BluetoothManager.enableBluetooth();
    // Start Bluetooth manager
    BluetoothManager.startBluetooth();
  };

  const connectBlePeripheral = async (peripheral) => {
    // Check if the peripheral's id or name matches any in your database
    if (peripheral.name && peripheral.name.includes(config.pheripheralName)) {
      await BluetoothManager.stopScan();
      const peripheralData = await BluetoothManager.connectPeripheral(peripheral);
      if (peripheralData.advertising && peripheralData.advertising.serviceUUIDs && peripheralData.advertising.serviceUUIDs[0]) {
        await BluetoothManager.WriteData(
          peripheral.id,
          peripheralData.advertising.serviceUUIDs[0],
          peripheralData.advertising.serviceUUIDs[0],
          'Connected'
        );
        dispatch(setServiceUUId(peripheralData.advertising.serviceUUIDs[0]));
        dispatch(setPeripheralId(peripheral.id));
        dispatch(setMenuStatus(Enums.status.pairedWithPuck));
        dispatch(setDeviceName(peripheral.name));
        setIsNavigate(true);
      }
    }
  };

  const startScan = () => {
    BluetoothManager.scanBluetooth([], Constants.scanInterval, true)
      .then(() => {
        console.log('Scanning...');
      })
      .catch((error) => {
        console.error(error);
      });
  };

  const handStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${handPosition.value * 3}deg` }]
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value
  }));

  const RenderView = () => {
    return (
      <View style={styles(theme).container}>
        <View style={{ padding: Constants.paddingSmall }}>
          <Text variant='headlineSmall'>Turn on the HydroSense Puck</Text>
          <Text variant='bodyLarge' style={{ paddingTop: Constants.paddingSmall }}>
            Hold the button until you see a blinking blue light that indicates it is ready to pair with this HydroSense Display
          </Text>
        </View>
        <View style={styles(theme).pressPuck}>
          <Animated.View style={styles(theme).puck}>
            <Animated.View style={styles(theme).blackGlow}>
              <BlackScreen width={WidthPercentage(22)} height={HeightPercentage(8)} />
            </Animated.View>
            <Animated.View style={styles(theme).batteryGlow}>
              <IconBattery width={WidthPercentage(28)} height={HeightPercentage(1)} />
            </Animated.View>
            <Animated.View style={[styles(theme).blueGlow, glowStyle]}>
              <Blue width={WidthPercentage(16)} height={HeightPercentage(8)} />
            </Animated.View>
            <RoundPuck width={WidthPercentage(28)} height={HeightPercentage(12)} />
          </Animated.View>
          <Animated.View style={[styles(theme).hand, handStyle]}>
            <HandPresssing width={WidthPercentage(64)} height={HeightPercentage(38)} />
          </Animated.View>
        </View>
        <View style={{ justifyContent: 'flex-end', padding: Constants.paddingSmall }}>
          <Text variant='bodyMedium' style={styles(theme).help}>
            Help
          </Text>
        </View>
      </View>
    );
  };

  return <RenderView />;
}

const styles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1
    },
    help: {
      color: theme.colors.iconText,
      textAlign: 'center'
    },
    pressPuck: {
      flex: 2,
      justifyContent: 'center',
      alignItems: 'center'
    },
    puck: {
      position: 'absolute',
      top: HeightPercentage(28),
      left: WidthPercentage(10)
    },
    hand: {
      position: 'absolute',
      justifyContent: 'center',
      right: WidthPercentage(0)
    },
    blueGlow: {
      position: 'absolute',
      left: WidthPercentage(6.5),
      top: WidthPercentage(0.8),
      zIndex: 99
    },
    blackGlow: {
      position: 'absolute',
      left: WidthPercentage(3),
      zIndex: 99
    },
    batteryGlow: {
      position: 'absolute',
      top: WidthPercentage(2),
      zIndex: 99
    }
  });
