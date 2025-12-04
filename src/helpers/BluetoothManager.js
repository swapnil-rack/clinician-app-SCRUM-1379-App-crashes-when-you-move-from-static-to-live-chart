import bleManager from 'react-native-ble-manager';

import config from './Config';
import utils from './Utils';

const readDataFromBle = async (peripheralId, serviceUUId, characteristicId) => {
  try {
    const data = await bleManager.read(peripheralId, serviceUUId, characteristicId);
    return utils.byteToString(data);
  } catch (err) {
    console.log('readDataFromBle error', err);
    return null;
  }
};

const connectPeripheral = async (peripheral) => {
  await bleManager.createBond(peripheral.id);
  await bleManager.connect(peripheral.id);

  // Ensure proper connection stabilization
  await new Promise((resolve) => setTimeout(resolve, 900)); // Increased delay

  // Request highest possible MTU
  await bleManager.requestMTU(peripheral.id, config.mtu);

  await bleManager.requestConnectionPriority(peripheral.id, 1); // High

  // Retrieve available services
  const peripheralData = await bleManager.retrieveServices(peripheral.id);
  return peripheralData;
};

const onDiscoverPeripheral = async (callback) => {
  return bleManager.onDiscoverPeripheral(callback);
};

const enableBluetooth = async () => {
  return bleManager.enableBluetooth();
};

const startBluetooth = async () => {
  return bleManager.start({ showAlert: false });
};

const scanBluetooth = async (serviceUUIDs, seconds, allowDuplicates) => {
  return await bleManager.scan(serviceUUIDs, seconds, allowDuplicates);
};

const stopScan = async () => {
  return await bleManager.stopScan();
};

export const WriteData = (peripheralId, serviceUUID, characteristicUUID, data) => {
  try {
    return bleManager.write(peripheralId, serviceUUID, characteristicUUID, utils.stringToBuffer(data));
  } catch (error) {
    console.log('write data error', error);
  }
};

export const onBleStateChange = (callback) => {
  return bleManager.onDidUpdateState(callback);
};

export const onDisconnectPeripheral = (callback) => {
  return bleManager.onDisconnectPeripheral(callback);
};

export default {
  readDataFromBle,
  connectPeripheral,
  onDiscoverPeripheral,
  enableBluetooth,
  startBluetooth,
  scanBluetooth,
  stopScan,
  WriteData,
  onBleStateChange,
  onDisconnectPeripheral
};
