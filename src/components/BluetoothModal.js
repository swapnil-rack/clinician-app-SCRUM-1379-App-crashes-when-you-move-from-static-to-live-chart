import { useEffect, useState } from 'react';

import { useNavigation } from '@react-navigation/native';
import { Alert, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import HSButton from './HSButton';
import Loader from './Loader';
import ConnectStatus from '../assets/images/connectStatus.svg';
import BluetoothManager from '../helpers/BluetoothManager';
import Config from '../helpers/Config';
import Constants from '../helpers/Constants';
import Enums from '../helpers/Enums';
import { HeightPercentage, WidthPercentage } from '../helpers/ResponsiveDesign';
import { closeRecord, resetChartSliceData } from '../redux/Slice/ChartSlice';
import { setAuthenticate, setMenuStatus } from '../redux/Slice/UserSlice';

const BluetoothModal = ({ onClose }) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const [isScanStarted, setScanStarted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const menuStatus = useSelector((state) => state.UserReducer.menuStatus);
  const authDetails = useSelector((state) => state.UserReducer.authDetails);
  const deviceName = useSelector((state) => state.UserReducer.deviceName);

  useEffect(() => {
    if (isScanStarted) {
      BluetoothManager.onDiscoverPeripheral(connectBlePeripheral);
    }
  }, [isScanStarted]);

  const initializeBluetooth = async () => {
    // Turn on Bluetooth if it is not on
    await BluetoothManager.enableBluetooth();
    // Start Bluetooth manager
    await BluetoothManager.startBluetooth();
    // Start Scan
    startScan();
  };

  const stopAdvertising = async () => {
    dispatch({ type: 'CLEAR_INTERVAL' });
    dispatch(resetChartSliceData());
    dispatch(setMenuStatus(Enums.status.prePaired));
    setIsLoading(false);
    onClose();
    navigation.navigate(Constants.screen.homeScreen);
  };

  const onCloseRecord = async () => {
    setIsLoading(true);
    await dispatch(closeRecord()).unwrap();
    stopAdvertising();
  };

  let isDetected = false;

  const connectBlePeripheral = async (peripheral) => {
    if (
      peripheral &&
      peripheral.name &&
      peripheral.name.includes(Config.pheripheralName) &&
      peripheral.name !== deviceName &&
      !isDetected
    ) {
      isDetected = true;
      return Alert.alert('New Device Detected', 'Do you want to Save previous data?', [
        {
          text: 'Discard',
          onPress: () => {
            onClose();
          },
          style: 'destructive'
        },
        {
          text: 'Save',
          onPress: () => {
            if (!authDetails.isAuthenticated) {
              Alert.alert('Authentication Required', 'You must be logged in to save your data. Please log in to continue.', [
                {
                  text: 'Okay',
                  onPress: () => {
                    onClose();
                    dispatch(setAuthenticate({ isAuthModalVisible: true }));
                  }
                }
              ]);
            } else {
              onCloseRecord();
            }
          }
        }
      ]);
    }

    if (peripheral.name && peripheral.name.includes(Config.pheripheralName) && peripheral.name === deviceName) {
      await BluetoothManager.stopScan();
      const peripheralData = await BluetoothManager.connectPeripheral(peripheral);
      if (peripheralData.advertising && peripheralData.advertising.serviceUUIDs && peripheralData.advertising.serviceUUIDs[0]) {
        dispatch(setMenuStatus(Enums.status.pairedWithAll));
        onClose();
      }
    }
  };

  const startScan = () => {
    setIsLoading(true);
    BluetoothManager.scanBluetooth([], Constants.scanInterval, true)
      .then(() => {
        setScanStarted(true);
      })
      .catch((error) => {
        console.error(error);
      });
  };

  const handleConnect = () => {
    if (menuStatus === Enums.status.bluetoothDisConnected) {
      initializeBluetooth();
    } else {
      startScan();
    }
  };

  return (
    <>
      {isLoading && (
        <View style={styles.loader}>
          <Loader />
        </View>
      )}
      <View style={styles.container}>
        <Text variant='headlineMedium' style={{ paddingVertical: Constants.paddingSmall }}>
          Lost Bluetooth Connection to Puck
        </Text>
        <View
          style={{
            paddingVertical: 8,
            justifyContent: 'flex-start',
            alignItems: 'flex-start'
          }}
        >
          <ConnectStatus width={WidthPercentage(74)} height={HeightPercentage(14)} />
        </View>
        <View style={{ paddingVertical: Constants.paddingSmall }}>
          <Text variant='displaySmall'>Make sure that:</Text>
          <View style={{ flexDirection: 'row', paddingVertical: Constants.paddingSmall }}>
            <Text variant='displaySmall'>1. </Text>
            <Text variant='displaySmall'>Puck is within Bluetooth range of the display.</Text>
          </View>
          <Text variant='displaySmall' style={{ paddingVertical: Constants.paddingSmall }}>
            2. Puck is turned on.
          </Text>
          <Text variant='displaySmall' style={{ paddingVertical: Constants.paddingSmall }}>
            3. Puck battery is charged.
          </Text>
        </View>
        <View style={styles.button}>
          <TouchableOpacity onPress={handleConnect}>
            <Text variant='displaySmall' style={{ color: theme.colors.icon }}>
              Reconnect
            </Text>
          </TouchableOpacity>
          <HSButton width={'100%'} text={'Okay'} onPress={onClose} />
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: Constants.padding
  },
  button: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Constants.paddingSmall
  },
  loader: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(211, 211, 211, 0.4)',
    zIndex: 999
  }
});

export default BluetoothModal;
