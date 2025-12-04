// Header.js
import { useState } from 'react';

import _ from 'lodash';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import Menu from './Menu';
import BluetoothDisconnect from '../../assets/images/bluetooth.svg';
import BluetoothModal from '../../components/BluetoothModal';
import CustomDrawerModal from '../../components/CustomDrawerModal';
import HSModal from '../../components/HSModal';
import HSIcon from '../../components/Icon';
import Constants from '../../helpers/Constants';
import Enums from '../../helpers/Enums';
import { setAuthenticate } from '../../redux/Slice/UserSlice';

export default function Header({ navigation, route }) {
  const theme = useTheme();
  const dispatch = useDispatch();
  const [modalState, setModalState] = useState({
    customDrawer: false,
    puckModal: false,
    bluetoothLost: false
  });
  const menuStatus = useSelector((state) => state.UserReducer.menuStatus);
  const patientData = useSelector((state) => state.ChartReducer.patientData);
  const bleHeaderData = useSelector((state) => state.ChartReducer.bleHeaderData);
  const authDetails = useSelector((state) => state.UserReducer.authDetails);

  const deviceStatus = [Enums.status.prePaired, Enums.status.pairedWithPuck, Enums.status.pairedViaRemote].includes(menuStatus);
  const fullHeaderScreens = [Constants.screen.chart, Constants.screen.logBook, Constants.screen.icpStudies].includes(route.name);
  const loginHeaderScreens = [
    Constants.screen.searchPatientRecord,
    Constants.screen.homeScreen,
    Constants.screen.puckWizard,
    Constants.screen.pairingScreen
  ].includes(route.name);
  const adminHeaderScreens = [Constants.screen.adminSettings, Constants.screen.aboutDisplay].includes(route.name);

  const openModal = (type) => {
    setModalState((prev) => ({ ...prev, [type]: true }));
  };

  const closeModal = (type) => {
    setModalState((prev) => ({ ...prev, [type]: false }));
  };

  return (
    <>
      {_.isEmpty(patientData) && route.name === Constants.screen.chart ? (
        <TouchableOpacity
          style={{
            backgroundColor: theme.colors.headerBackground,
            paddingVertical: Constants.padding,
            alignItems: 'center'
          }}
          onPress={() =>
            navigation.navigate(Constants.screen.addPatientInfo, {
              isBannerClick: true
            })
          }
        >
          <Text variant='titleSmall'>Enter Patient Info</Text>
        </TouchableOpacity>
      ) : null}
      {menuStatus === Enums.status.bluetoothDisConnected &&
      route.name !== Constants.screen.pairingScreen &&
      route.name !== Constants.screen.staticChartScreen ? (
        <TouchableOpacity
          style={{
            backgroundColor: theme.colors.headerBackground,
            paddingVertical: Constants.padding,
            alignItems: 'center',
            flexDirection: 'row',
            justifyContent: 'center'
          }}
          onPress={() => openModal('bluetoothLost')}
        >
          <Text variant='titleSmall' style={{ paddingRight: 16 }}>
            Lost Bluetooth Connection to Puck
          </Text>
          <BluetoothDisconnect />
        </TouchableOpacity>
      ) : null}

      <View style={styles.headerContainer}>
        {route.name !== Constants.screen.staticChartScreen && (
          <TouchableOpacity hitSlop={{ right: 50, left: 50, top: 50, bottom: 50 }} onPress={() => openModal('customDrawer')}>
            <HSIcon
              name='bars'
              color={theme.colors.icon}
              style={{
                marginLeft: Constants.marginMedium,
                marginBottom: Constants.margin
              }}
            />
          </TouchableOpacity>
        )}

        {(loginHeaderScreens || fullHeaderScreens || adminHeaderScreens) && authDetails && (
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              {authDetails.isAuthenticated ? (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: !fullHeaderScreens && !adminHeaderScreens ? Constants.marginLarge : 0,
                    gap: 2
                  }}
                >
                  <Image
                    source={require('../../assets/images/login_icon.png')}
                    style={{
                      width: 25,
                      height: 25,
                      marginRight: 4
                    }}
                  />
                  <Text
                    style={{
                      textAlign: 'center',
                      color: theme.colors.textVariant
                    }}
                  >
                    {authDetails.practitioner.name}
                  </Text>
                </View>
              ) : (
                <TouchableOpacity
                  onPress={() => {
                    dispatch(setAuthenticate({ isAuthModalVisible: true }));
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: !fullHeaderScreens && !adminHeaderScreens ? Constants.marginLarge : 0,
                      gap: 2
                    }}
                  >
                    <Image
                      source={require('../../assets/images/login_icon.png')}
                      style={{
                        width: 25,
                        height: 25,
                        marginRight: 4
                      }}
                    />
                    <Text
                      style={{
                        textAlign: 'center',
                        color: theme.colors.iconText
                      }}
                    >
                      Clinic login
                    </Text>
                  </View>
                </TouchableOpacity>
              )}

              {(fullHeaderScreens || adminHeaderScreens) && (
                <Text variant='labelMedium' style={{ color: theme.colors.textVariant }} numberOfLines={2}>
                  {patientData && patientData.name ? (
                    <>
                      <Text style={{ color: theme.colors.textVariant }}>Patient: </Text>
                      <Text variant='labelMedium'>
                        {patientData.name.given} {patientData.name.family}
                      </Text>
                    </>
                  ) : (
                    <Text variant='labelMedium' style={{ textAlign: 'center' }}>
                      {bleHeaderData.implantNo}
                    </Text>
                  )}
                </Text>
              )}
            </View>
            {route.name === Constants.screen.chart ? (
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate(Constants.screen.logBook, {
                    patientId: patientData._id
                  })
                }
              >
                <Image source={require('../../assets/images/logbook.png')} />
              </TouchableOpacity>
            ) : fullHeaderScreens && menuStatus !== Enums.status.pairedViaRemote && !_.isEmpty(bleHeaderData) ? (
              <TouchableOpacity onPress={() => navigation.navigate(Constants.screen.chart)}>
                <Image source={require('../../assets/images/menuBrainIcon.png')} />
              </TouchableOpacity>
            ) : adminHeaderScreens ? null : (
              <View style={{ width: '12%' }} />
            )}
          </View>
        )}

        {modalState.customDrawer && (
          <CustomDrawerModal isVisible={modalState.customDrawer} onClose={() => closeModal('customDrawer')} navigation={navigation}>
            <Menu
              navigation={navigation}
              status={menuStatus}
              route={route}
              onOpen={(type) => openModal(type)}
              onClose={() => closeModal('customDrawer')}
            />
          </CustomDrawerModal>
        )}

        {adminHeaderScreens &&
          (menuStatus === Enums.status.pairedWithAll || menuStatus === Enums.status.bluetoothDisConnected) &&
          !_.isEmpty(bleHeaderData) && (
            <TouchableOpacity onPress={() => navigation.navigate(Constants.screen.chart)}>
              <Image source={require('../../assets/images/menuBrainIcon.png')} />
            </TouchableOpacity>
          )}

        {adminHeaderScreens && deviceStatus && (
          <Image
            style={{ marginRight: Constants.marginSmall, width: 25, height: 25 }}
            source={require('../../assets/images/brainICPIcon.png')}
          />
        )}

        {route.name === Constants.screen.staticChartScreen && (
          <View
            style={{
              flex: 1,
              justifyContent: 'space-between',
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: Constants.paddingSmall
            }}
          >
            <Text variant='labelSmall'>FULL WAVEFORM</Text>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <HSIcon name={'minimize'} size={16} color={theme.colors.iconText} />
            </TouchableOpacity>
          </View>
        )}
        {modalState.bluetoothLost ? (
          <HSModal isModalVisible={modalState.bluetoothLost} onClose={() => closeModal('bluetoothLost')}>
            <BluetoothModal onClose={() => closeModal('bluetoothLost')} />
          </HSModal>
        ) : null}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: 'white',
    height: 60,
    elevation: 1,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between'
  }
});
