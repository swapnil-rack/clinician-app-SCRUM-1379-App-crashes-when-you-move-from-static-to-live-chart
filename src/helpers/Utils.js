import AsyncStorage from '@react-native-async-storage/async-storage';
import { Buffer } from 'buffer';
import { Dimensions, PixelRatio, Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import RNFS from 'react-native-fs';
import Toast from 'react-native-toast-message';
import { unzip } from 'react-native-zip-archive';

import Constants from './Constants';
import Enums from './Enums';

const screenWidth = Dimensions.get('window').width;
const screenHeight = Dimensions.get('window').height;

function isPlatformAndroid() {
  return Platform.OS === Constants.platform.android;
}

function isPlatformIos() {
  return Platform.OS === Constants.platform.ios;
}

function getAppVersion() {
  return DeviceInfo.getVersion();
}

function getDevicePx() {
  return screenWidth * PixelRatio.get();
}

const getImageForPosition = (imagePosition, position) => {
  if (Constants.positionImg[imagePosition]) {
    return Constants.positionImg[imagePosition];
  }

  switch (position) {
    case Enums.position.upright:
      return Constants.positionImg['CustomUpright'];
    case Enums.position.lyingDown:
      return Constants.positionImg['CustomLyingDown'];
    default:
      return null;
  }
};

function getImageHeight(width, height) {
  const aspectRatio = width / height;
  // Calculate the new dimensions based on the screen size
  const imageHeight = screenWidth / aspectRatio;
  return imageHeight;
}

const getPxToDp = (px) => {
  return PixelRatio.roundToNearestPixel(px / PixelRatio.get());
};

async function setInSecureStoreAsync(key, value) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

async function getFromSecureStoreAsync(key) {
  const value = await AsyncStorage.getItem(key);
  if (value) {
    return JSON.parse(value);
  }
  return value;
}

async function deleteFromSecureStoreAsync(key) {
  await AsyncStorage.removeItem(key);
}

// Function to reconstruct JSON from hex-prepended chunks with sequence validation
const reconstructJsonFromChunks = (chunks) => {
  const reconstructedChunks = [];
  let expectedSequence = 0;

  for (const chunk of chunks) {
    // Extract the hex prefix (first 5 characters)
    const hexPrefix = chunk.slice(0, 5);
    const sequenceNumber = parseInt(hexPrefix, 16); // Convert hex to number

    // Validate the sequence
    if (sequenceNumber !== expectedSequence) {
      throw new Error(`Invalid sequence. Expected ${expectedSequence}, but got ${sequenceNumber}`);
    }

    // Append the actual data (without the hex prefix)
    reconstructedChunks.push(chunk.slice(5));

    // Increment the expected sequence
    expectedSequence++;
  }

  // Combine the chunks into a single string
  const combinedString = reconstructedChunks.join('');

  // Parse the combined string back into JSON
  try {
    const jsonData = JSON.parse(combinedString);
    return jsonData;
  } catch (error) {
    throw new Error('Failed to parse JSON: ' + error.message);
  }
};

const getDisplayColorByCode = (severityArray, code) => {
  const item = severityArray.find((severity) => severity.code === code.toString());
  return item ? item.display : null;
};

function generateUniqueName(existingNames) {
  let counter = 1;
  const baseName = 'Untitled template';
  let newName = `${baseName} ${counter}`;

  while (existingNames.includes(newName)) {
    counter++;
    newName = `${baseName} ${counter}`;
  }
  return newName;
}

const formatBytes = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1000;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

//conversion of data from byte to string
const byteToString = (buffer) => {
  return String.fromCharCode.apply(null, new Uint8Array(buffer));
};

const stringToBuffer = (string) => {
  return Buffer.from(string, 'utf-8').toJSON().data;
};

// ------------------------------------------------------------------- For showToast Functions
function showToastMessage(message, theme = null) {
  Toast.show({
    type: 'success',
    position: 'bottom',
    bottomOffset: 85,
    text2: message,
    text2Style: { color: theme ? theme.colors.primary : '#49A542', fontSize: 16 },
    visibilityTime: 5000,
    autoHide: true
  });
}

// this will be used later once we pass theme
function showToastMessageError(message, theme = null) {
  Toast.show({
    type: 'error',
    position: 'bottom',
    bottomOffset: 85,
    text2: message,
    text2Style: { color: theme ? theme.colors.error : '#BA1A1A', fontSize: 16 },
    visibilityTime: 5000,
    autoHide: true
  });
}

function calculateScanSettings(durationInHours, icpLength, unit = 's') {
  const icpLengthInSeconds = unit === 'm' ? icpLength * 60 : icpLength;
  const scanFrequency = icpLengthInSeconds / 2;
  const numberofMeasurments = (120 * durationInHours) / icpLengthInSeconds;
  return {
    scanFrequency,
    numberofMeasurments
  };
}

const calculateDataPoints = (timeInSeconds) => {
  return Math.ceil(timeInSeconds * Constants.dataPerSecond);
};

const calculateXAxisPositions = (arr, timeInSeconds) => {
  if (arr.length < timeInSeconds * Constants.dataPerSecond) {
    // Returns the first data point if the visible data is less than the average over selection value.
    return arr[0];
  } else {
    const dataPoints = calculateDataPoints(timeInSeconds);
    return arr[arr.length - dataPoints];
  }
};

const calculatePercentage = (idx, data) => {
  return (idx / data[data.length - 1].index) * 95;
};

const downloadAndUnzip = async (zipUrl) => {
  const targetDirectory = `${RNFS.DocumentDirectoryPath}/unzipped_content`;
  const zipFilePath = `${RNFS.DocumentDirectoryPath}/myFile.zip`;
  try {
    // Step 1: Download file
    await RNFS.downloadFile({
      fromUrl: zipUrl,
      toFile: zipFilePath
    }).promise;

    // Step 2: Unzip
    await unzip(zipFilePath, targetDirectory);
    return true;
  } catch (error) {
    if (await RNFS.exists(zipFilePath)) {
      await RNFS.unlink(zipFilePath);
    }
    return false;
  }
};

// Function to read the file
const readFile = async (index) => {
  try {
    const targetDirectory = `${RNFS.DocumentDirectoryPath}/unzipped_content`;
    // Define the specific file name you want to read
    const specificFileName = `file${index}.json`;
    // Construct the full, absolute file path
    const fullFilePath = `${targetDirectory}/${specificFileName}`;
    // Check if the file exists before attempting to read it
    const fileContentString = await RNFS.readFile(fullFilePath, 'utf8');
    const jsonData = JSON.parse(fileContentString);
    return jsonData;
  } catch (error) {
    console.error('Error reading file:', error);
    throw error;
  }
};

export default {
  screenHeight,
  screenWidth,
  isPlatformAndroid,
  isPlatformIos,
  getAppVersion,
  getImageForPosition,
  getImageHeight,
  getPxToDp,
  setInSecureStoreAsync,
  getFromSecureStoreAsync,
  deleteFromSecureStoreAsync,
  reconstructJsonFromChunks,
  generateUniqueName,
  formatBytes,
  byteToString,
  stringToBuffer,
  getDisplayColorByCode,
  showToastMessage,
  showToastMessageError,
  calculateDataPoints,
  calculateXAxisPositions,
  calculateScanSettings,
  getDevicePx,
  calculatePercentage,
  downloadAndUnzip,
  readFile
};
