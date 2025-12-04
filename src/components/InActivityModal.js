import { useEffect, useMemo, useRef, useState } from 'react';

import { useNavigation } from '@react-navigation/native';
import { PanResponder, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import HSButton from './HSButton';
import HSModal from './HSModal';
import constants from '../helpers/Constants';
import dateUtils from '../helpers/dateUtils';
import { resetChartSliceData } from '../redux/Slice/ChartSlice';
import { setLogout } from '../redux/Slice/UserSlice';
import { store } from '../redux/Store/configureStores';

const InActivityModal = ({ children }) => {
  const inactivityTimeoutRef = useRef(null);
  const countdownIntervalRef = useRef(null);
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { getState } = store;

  const authDetails = useSelector((state) => state.UserReducer.authDetails);
  const organization = useSelector((state) => state.UserReducer.organization);
  const currentScreen = useSelector((state) => state.UserReducer.currentScreen);

  const idleSleepTimeInMs = organization && organization.idleSleepTime * 60 * 1000; //In-Ms
  const timeout = organization && organization.timeout * 60; //In-Sec

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [remainingTime, setRemainingTime] = useState(null);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponderCapture: () => {
          handleStayConnected();
          return false;
        },
        onMoveShouldSetPanResponderCapture: () => {
          handleStayConnected();
          return false;
        }
      }),
    []
  );

  useEffect(() => {
    setRemainingTime(timeout);
  }, [timeout]);

  useEffect(() => {
    if (authDetails.isAuthenticated && idleSleepTimeInMs && timeout) {
      startInactivityTimer();
    }
    return () => {
      clearTimeout(inactivityTimeoutRef.current);
      clearInterval(countdownIntervalRef.current);
    };
  }, [authDetails, idleSleepTimeInMs, timeout, currentScreen]);

  useEffect(() => {
    if (isModalVisible) {
      startCountdown();
    } else {
      clearInterval(countdownIntervalRef.current);
      setRemainingTime(timeout);
    }
  }, [isModalVisible]);

  useEffect(() => {
    if (remainingTime <= 0 && isModalVisible) {
      clearInterval(countdownIntervalRef.current);
      dispatch({ type: 'CLEAR_INTERVAL' });
      dispatch(setLogout());
      setIsModalVisible(false);
      dispatch(resetChartSliceData());
      navigation.navigate(constants.screen.homeScreen);
    }
  }, [remainingTime, isModalVisible, authDetails]);

  const startInactivityTimer = () => {
    clearTimeout(inactivityTimeoutRef.current);
    const { UserReducer } = getState();
    const currentScreen = UserReducer.currentScreen;
    if (currentScreen && currentScreen != constants.screen.chart) {
      const authDetails = UserReducer.authDetails.isAuthenticated;
      const organization = UserReducer.organization;
      const idleSleepTimeInMs = organization && organization.idleSleepTime * 60 * 1000; //In-Ms
      if (authDetails && idleSleepTimeInMs) {
        inactivityTimeoutRef.current = setTimeout(() => {
          setIsModalVisible(true);
        }, idleSleepTimeInMs);
      }
    }
  };

  const startCountdown = () => {
    clearInterval(countdownIntervalRef.current);
    setRemainingTime(timeout);
    countdownIntervalRef.current = setInterval(() => {
      setRemainingTime((prev) => prev - 1);
    }, constants.intervalTime);
  };

  const handleStayConnected = () => {
    setIsModalVisible(false);
    startInactivityTimer();
  };

  return (
    <>
      <View style={{ flex: 1 }} {...panResponder.panHandlers}>
        {children}
        <View>
          <HSModal isModalVisible={isModalVisible} onClose={handleStayConnected}>
            <View>
              <Text variant='titleLarge'>You’re About to Time Out</Text>
              <Text variant='bodyLarge' style={{ paddingVertical: constants.paddingSmall }}>
                Due to inactivity, you’re about to lose connection to this patient.
              </Text>
              <View
                style={{ alignItems: 'center', paddingVertical: constants.padding, flexDirection: 'row', justifyContent: 'space-between' }}
              >
                <Text variant='titleSmall' style={{ paddingLeft: constants.padding }}>
                  {dateUtils.formatTime(remainingTime, true)}
                </Text>
                <HSButton text='Stay Connected' onPress={handleStayConnected} width={'auto'} />
              </View>
            </View>
          </HSModal>
        </View>
      </View>
    </>
  );
};

export default InActivityModal;
