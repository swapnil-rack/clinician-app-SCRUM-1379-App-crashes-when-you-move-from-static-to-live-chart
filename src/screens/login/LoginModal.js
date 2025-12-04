import { useEffect, useState } from 'react';

import _ from 'lodash';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Modal, Portal, Text, IconButton, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import PinInput from '../../components/PinInput';
import Constants from '../../helpers/Constants';
import { setAuthenticate, setDeviceDetails } from '../../redux/Slice/UserSlice';
import apiService from '../../service/ApiService';

const LoginModal = ({ visible, onClose, currentRouteName }) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const deviceId = useSelector((state) => state.UserReducer.deviceId);
  const initState = {
    pin: null,
    errors: {}
  };
  const [state, setState] = useState(initState);
  const [practitioner, setPractitioner] = useState(null);

  useEffect(() => {
    if (practitioner) {
      const timer = setTimeout(() => {
        onClose(); // Close modal after 5 seconds
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [practitioner]);

  async function onVerifyOtp() {
    const apiData = {
      password: state.pin,
      serialNumber: deviceId
    };
    const { data, error } = await apiService.practitionerLoginAsync(apiData);
    if (data) {
      setPractitioner(data.practitioner);
      dispatch(
        setAuthenticate({
          isAuthenticated: true,
          sessionToken: data.sessionToken,
          refreshToken: data.refreshToken,
          practitioner: data.practitioner,
          deviceSettings: data.deviceSetting
        })
      );
      dispatch(setDeviceDetails(data.deviceSetting));
    } else if (error) {
      setState({
        ...state,
        errors: error
      });
    }
  }

  const onApply = (value) => {
    // Regular expression to match only alphanumeric characters
    const alphanumericRegex = /^[a-zA-Z0-9]+$/;
    // Check if the input value is alphanumeric
    if (alphanumericRegex.test(value) || value === '') {
      // Allow empty string as well
      setState({
        ...state,
        pin: value,
        errors: {
          ...state.errors,
          pin: ''
        }
      });
      if (value.length === 6 && !_.isNull(value)) {
        // Check again inside if block to prevent calling onVerifyOtp with non-alphanumeric data.
        if (alphanumericRegex.test(value)) {
          state.pin = value;
          onVerifyOtp();
        }
      }
    }
  };

  return (
    <Portal>
      <Modal visible={visible} onDismiss={onClose} contentContainerStyle={styles(theme).modalContainer}>
        {practitioner ? (
          <View style={{ padding: Constants.paddingLarge }}>
            <Text variant='headlineSmall' style={{ paddingBottom: Constants.padding }}>
              Welcome,
            </Text>
            <Text variant='headlineSmall'>{practitioner ? practitioner.name : null}</Text>
            <View
              style={{
                alignItems: 'center',
                paddingVertical: Constants.paddingLarge
              }}
            >
              <Image source={require('../../assets/images/big_checkmark.png')} />
            </View>
          </View>
        ) : (
          <>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'flex-end',
                alignItems: 'center'
              }}
            >
              {currentRouteName && currentRouteName.name !== Constants.screen.searchPatientRecord ? (
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'flex-end',
                    alignItems: 'center'
                  }}
                >
                  <IconButton icon='close' size={25} onPress={onClose} style={{ height: 20, width: 25 }} />
                </View>
              ) : (
                <View style={{ marginTop: Constants.marginMedium }} />
              )}
            </View>
            <View style={{ paddingHorizontal: Constants.paddingLarge }}>
              <Text variant='titleLarge' style={{ paddingBottom: Constants.paddingLarge }}>
                Login
              </Text>
              <Text variant='bodyMedium'>Personal Pin</Text>
              <PinInput value={state.pin} setValue={(text) => onApply(text)} errorText={state.errors.pin} cellCount={6} />
              <Text variant='bodyLarge' style={{ paddingTop: Constants.paddingLarge }}>
                Forgot your pin?
              </Text>
              <Text variant='bodyLarge'>Contact your administrator</Text>
            </View>
            <TouchableOpacity style={{ paddingVertical: Constants.paddingLarge }}>
              <Text style={{ textAlign: 'center', color: theme.colors.iconText }}>Use biometric authentication</Text>
            </TouchableOpacity>
          </>
        )}
      </Modal>
    </Portal>
  );
};

const styles = (theme) =>
  StyleSheet.create({
    modalContainer: {
      backgroundColor: theme.colors.onPrimary,
      margin: Constants.marginLarge,
      borderRadius: 10
    }
  });

export default LoginModal;
