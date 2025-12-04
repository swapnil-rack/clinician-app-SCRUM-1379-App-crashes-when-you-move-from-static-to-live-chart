import AsyncStorage from '@react-native-async-storage/async-storage';
import { configureStore } from '@reduxjs/toolkit';
import { persistReducer, persistStore } from 'redux-persist';

import BluetoothManager from '../../helpers/BluetoothManager';
import constants from '../../helpers/Constants';
import dateUtils from '../../helpers/dateUtils';
import Enums from '../../helpers/Enums';
import rootReducer from '../reducers'; // Import your root reducer which includes all slices
import { setChartData, setPeripheralId, setServiceUUId } from '../Slice/ChartSlice';
import { setMenuStatus } from '../Slice/UserSlice';

// Persist configuration
const persistConfig = {
  key: 'root',
  storage: AsyncStorage, // Use AsyncStorage for persistence in React Native
  whitelist: ['AppReducer'] // Specify which reducers to persist
};

// Apply persistReducer to your rootReducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

const pollingInterval = 200;

let sec = 0;
let intervalId = null;
let bufferFlushIntervalId = null;
const buffer = [];
const endText = 'hydroedf';
const currentHash = {
  current: 0,
  next: 0
};
let sameDataCount = 0;
const pauseTimeLimit = 10;
let lossCount = 0;
let pause = null;

const processReadings = (dataArray) => {
  if (!dataArray[1]) return [];
  const readings = dataArray[1].split(',').map((reading) => {
    const readingJson = {
      time: sec,
      icp: Number(Number(reading).toFixed(4))
    };
    sec = sec + 1;
    return readingJson;
  });

  return readings;
};

const handleRead = async (dispatch, peripheralId, serviceUUId) => {
  const data = await BluetoothManager.readDataFromBle(peripheralId, serviceUUId, serviceUUId);
  if (data === endText) {
    dispatch(setMenuStatus(Enums.status.pairEndWithImpant));
    dispatch(setPeripheralId(''));
    dispatch(setServiceUUId(''));
    return;
  }
  if (data) {
    const dataArray = data.split('##');
    if (dataArray.length === 0) return;
    const currentIndex = parseInt(dataArray[0], 16);
    if (currentHash.next < currentIndex) {
      lossCount++;
      console.log(`Loss, ${currentHash.next}, count: ${lossCount}`);
    }
    if (currentHash.current !== currentIndex) {
      currentHash.current = currentIndex;
      currentHash.next = currentIndex + 1;
      sameDataCount = 0;
      if (pause) {
        const pauseTimeInSec = dateUtils.getSeconds(pause.startTime);
        const pauseData = [{ time: pause.time, icp: null, gap: pauseTimeInSec * constants.dataPerSecond }];
        dispatch(setChartData(pauseData));
        pause = null;
        sec = sec + 1;
        dispatch(setMenuStatus(Enums.status.pairedWithAll));
      }
      const readings = await processReadings(dataArray);
      buffer.push(...readings);
    } else {
      checkReadingPause(dispatch);
    }
  }
  else {
    checkReadingPause(dispatch);
  }
};

const checkReadingPause = (dispatch) => {
  sameDataCount = sameDataCount + 1;
  if (sameDataCount === pauseTimeLimit) {
    sec = sec + (constants.dataPerSecond - 1); //gap
    pause = { time: sec, startTime: new Date() };
    dispatch(setMenuStatus(Enums.status.bluetoothDisConnected));
  }
}

const intervalMiddleware = (store) => (next) => (action) => {
  switch (action.type) {
    case 'START_INTERVAL':
      if (!intervalId) {
        const { ChartReducer } = store.getState();
        const peripheralId = ChartReducer.peripheralId;
        const serviceUUId = ChartReducer.serviceUUId;

        intervalId = setInterval(() => {
          handleRead(store.dispatch, peripheralId, serviceUUId);
        }, pollingInterval);
      }
      // Start buffer flush interval
      if (!bufferFlushIntervalId) {
        bufferFlushIntervalId = setInterval(() => {
          if (buffer.length > 0) {
            store.dispatch(setChartData([...buffer]));
            buffer.length = 0;
          }
        }, 1000);
      }
      break;

    case 'CLEAR_INTERVAL':
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
      if (bufferFlushIntervalId) {
        clearInterval(bufferFlushIntervalId);
        bufferFlushIntervalId = null;
      }
      sec = 0;
      buffer.length = 0;
      pause = null;
      break;

    default:
      break;
  }

  return next(action);
};

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({ serializableCheck: false }).concat(intervalMiddleware) // Disables serializable check for AsyncStorage
});

export const persistor = persistStore(store); // Create a persistor instance

export default store;
