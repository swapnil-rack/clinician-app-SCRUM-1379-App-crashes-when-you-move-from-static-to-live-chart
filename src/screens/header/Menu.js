// ModalComponent.js
import { useState } from 'react';

import { useNetInfo } from '@react-native-community/netinfo';
import _ from 'lodash';
import { Alert, Image, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Divider, Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import HSIcon from '../../components/Icon';
import Loader from '../../components/Loader';
import Constants from '../../helpers/Constants';
import Enums from '../../helpers/Enums';
import HSStyles from '../../helpers/Styles';
import { closeRecord, resetChartSliceData, setPatientData } from '../../redux/Slice/ChartSlice';
import { setAuthenticate, setLogout, setMenuStatus } from '../../redux/Slice/UserSlice';

export default function Menu({ navigation, status, route, onOpen, onClose }) {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { isWifiEnabled } = useNetInfo();

  const patientData = useSelector((state) => state.ChartReducer.patientData);
  const bleHeaderData = useSelector((state) => state.ChartReducer.bleHeaderData);
  const authDetails = useSelector((state) => state.UserReducer.authDetails);
  const icpUnit = useSelector((state) => state.ChartReducer.icpUnit);

  const [isLoading, setIsLoading] = useState(false);
  const [expanded, setExpanded] = useState({
    patient: false,
    clinical: false,
    preferences: false,
    admin: false
  });

  const stopAdvertising = async (isFromLogOut = false) => {
    if (isFromLogOut) {
      dispatch(setLogout());
    }
    dispatch({ type: 'CLEAR_INTERVAL' });
    dispatch(resetChartSliceData());
    navigation.navigate(Constants.screen.homeScreen);
  };

  const onCloseRecord = async (value) => {
    setIsLoading(true);
    if (!_.isEmpty(patientData) && !_.isEmpty(bleHeaderData)) {
      await dispatch(closeRecord()).unwrap();
    }
    dispatch(setMenuStatus(Enums.status.prePaired));
    stopAdvertising(value);
    setIsLoading(false);
  };

  const handleClose = (value) => {
    if (!authDetails.isAuthenticated) {
      Alert.alert('Not Logged In', 'Any unsaved data will be lost. Do you want to continue?', [
        {
          text: 'No',
          style: 'cancel'
        },
        {
          text: 'Yes',
          style: 'destructive',
          onPress: () => {
            stopAdvertising(value);
            dispatch(setMenuStatus(Enums.status.prePaired));
          }
        }
      ]);
    } else {
      onCloseRecord(value);
    }
  };

  const ModalItems = ({ subTitle, label, onPress, isBorderBottom = true, icon = null, isDisabled = false, disabledIcon = false }) => (
    <TouchableOpacity
      onPress={onPress}
      style={{
        borderBottomWidth: isBorderBottom ? 1 : 0,
        borderBottomColor: '#DEE2F4',
        flexDirection: 'row',
        justifyContent: icon ? 'space-between' : 'flex-start',
        alignItems: 'center'
      }}
      disabled={isDisabled}
    >
      <Text
        variant='bodyLarge'
        style={
          subTitle
            ? {
                paddingVertical: Constants.paddingSmall,
                paddingLeft: Constants.paddingMedium,
                borderBottomColor: '#DEE2F4',
                color: isDisabled ? theme.colors.textVariant : theme.colors.text
              }
            : [styles.modalItem, { color: isDisabled ? theme.colors.textVariant : theme.colors.text }]
        }
      >
        {label}
      </Text>

      {subTitle ? (
        <Text variant='bodySmall' style={{ paddingTop: 3, paddingLeft: 4, color: theme.colors.text }}>
          {subTitle}
        </Text>
      ) : null}

      {icon ? <Image source={isDisabled ? disabledIcon : icon} style={{ marginRight: isDisabled ? Constants.paddingSmall : 0 }} /> : null}
    </TouchableOpacity>
  );

  const DropDownItems = ({ title, buttonPress, buttonName, isDisabled = false, children, isExpanded, onPress }) => {
    return (
      <View>
        <TouchableOpacity onPress={onPress} activeOpacity={0.8} disabled={isDisabled}>
          <View
            style={{
              borderBottomColor: '#DEE2F4',
              borderBottomWidth: isExpanded ? 1 : 0,
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingVertical: Constants.paddingSmall
            }}
          >
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ maxWidth: '70%' }}>
                <Text
                  variant='titleSmall'
                  numberOfLines={1}
                  ellipsizeMode='tail'
                  style={{
                    color: isDisabled ? theme.colors.textVariant : theme.colors.text,
                    marginLeft: Constants.marginMedium
                  }}
                >
                  {title}
                </Text>
              </View>

              {buttonName && (
                <View style={{ paddingLeft: Constants.padding, paddingTop: 2 }}>
                  <TouchableOpacity hitSlop={{ right: 50, top: 50, bottom: 20 }} onPress={buttonPress}>
                    <Text variant='labelSmall' style={{ color: theme.colors.iconText }}>
                      {buttonName}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            <View style={{ marginRight: Constants.marginMedium }}>
              <HSIcon name={isExpanded ? 'chevron-up' : 'chevron-down'} color={theme.colors.text} size={15} />
            </View>
          </View>
        </TouchableOpacity>
        {isExpanded && children}
      </View>
    );
  };

  const handleConfirmation = (title, message, onConfirm, closeText, isCancelButton = true) => {
    return Alert.alert(title, message, [
      isCancelButton ? { text: 'Cancel', style: 'cancel' } : null,
      { text: closeText, onPress: onConfirm }
    ]);
  };

  const renderConnectivityIcons = () => {
    const icons = [
      {
        src: require('../../assets/images/inapp_head.png'),
        style: { width: 28, height: 48 },
        condition: true
      },
      {
        src: require('../../assets/images/puckConnected.png'),
        condition:
          status === Enums.status.pairedWithAll &&
          status !== Enums.status.pairEndWithImpant &&
          status !== Enums.status.bluetoothDisConnected,
        showPlaceholder: status !== Enums.status.pairEndWithImpant ? true : false
      },
      {
        src: require('../../assets/images/puckDisconnected.png'),
        condition: status === Enums.status.pairEndWithImpant,
        showPlaceholder: false
      },
      {
        src: require('../../assets/images/puckNotConnected.png'),
        condition: status === Enums.status.bluetoothDisConnected,
        showPlaceholder: false
      },
      {
        src: require('../../assets/images/roundReaderPuck.png'),
        condition: true
      },
      {
        src: require('../../assets/images/bluetoothConnected.png'),
        condition: [Enums.status.pairedWithAll, Enums.status.pairedWithPuck, Enums.status.pairEndWithImpant].includes(status),
        showPlaceholder: true
      },
      {
        src: require('../../assets/images/bluetoothDisconnected.png'),
        condition: [Enums.status.bluetoothDisConnected].includes(status),
        showPlaceholder: false
      },
      { src: require('../../assets/images/reader.png'), condition: true },
      {
        src: isWifiEnabled ? require('../../assets/images/serverConnected.png') : require('../../assets/images/serverDisconnected.png'),
        condition: true,
        showPlaceholder: true
      },
      { src: require('../../assets/images/cloud.png'), condition: true }
    ];

    const renderIcon = (icon, index) => {
      if (icon.condition) {
        return <Image source={icon.src} style={icon.style} key={icon.src} />;
      } else if (icon.showPlaceholder) {
        return <View key={index} />;
      } else {
        return null;
      }
    };

    return (
      <View style={[HSStyles(theme).mainContainer, styles.modalItem, { marginHorizontal: Constants.margin }]}>
        {icons.map((icon, index) => renderIcon(icon, index))}
      </View>
    );
  };

  const renderBanner = () => {
    return (
      <>
        {status === Enums.status.prePaired || status === Enums.status.pairedWithPuck || status === Enums.status.pairedViaRemote ? (
          <TouchableOpacity
            style={[HSStyles(theme).mainContainer, styles.modalItem, { backgroundColor: theme.colors.bannerBackgroundPrimary }]}
          >
            <Text variant='labelSmall' style={{ color: theme.colors.iconText }}>
              Pair puck with implant
            </Text>
          </TouchableOpacity>
        ) : null}
        {status === Enums.status.pairedWithAll ? (
          <TouchableOpacity>
            <LinearGradient colors={theme.colors.gradientColors} style={[HSStyles(theme).mainContainer, styles.modalItem]}>
              <Text variant='labelSmall' style={{ color: theme.colors.onPrimary }}>
                All elements connected
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : null}
        {status === Enums.status.pairEndWithImpant ? (
          <TouchableOpacity
            style={[HSStyles(theme).mainContainer, styles.modalItem, { backgroundColor: theme.colors.bannerBackgroundSecondary }]}
          >
            <Text variant='labelSmall' style={{ color: theme.colors.text }}>
              Implant disconnected from puck
            </Text>
          </TouchableOpacity>
        ) : null}

        {status === Enums.status.bluetoothDisConnected ? (
          <TouchableOpacity
            onPress={() => {
              onClose(), onOpen('bluetoothLost');
            }}
            style={[HSStyles(theme).mainContainer, styles.modalItem, { backgroundColor: theme.colors.bannerBackgroundSecondary }]}
          >
            <Text variant='labelSmall' style={{ color: theme.colors.text }}>
              Bluetooth connection lost or turned off
            </Text>
          </TouchableOpacity>
        ) : null}
        {!isWifiEnabled ? (
          <TouchableOpacity
            style={[HSStyles(theme).mainContainer, styles.modalItem, { backgroundColor: theme.colors.bannerBackgroundSecondary }]}
          >
            <Text variant='labelSmall' style={{ color: theme.colors.text }}>
              No wifi
            </Text>
          </TouchableOpacity>
        ) : null}
      </>
    );
  };

  const renderView = () => {
    const isMenuDisabled = status === Enums.status.prePaired || status === Enums.status.pairedWithPuck;
    return (
      <View style={styles.flex1}>
        <View style={[styles.modalItem, HSStyles(theme).mainContainer, { borderBottomWidth: 1 }]}>
          <TouchableOpacity hitSlop={{ right: 50, left: 50, top: 50 }} onPress={onClose}>
            <HSIcon name='angle-left' color={theme.colors.disabled} size={30} />
          </TouchableOpacity>
          {status === Enums.status.pairedWithAll || status === Enums.status.pairEndWithImpant ? (
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text variant='bodyMedium'>Puck battery 55% (≈ 70 min)</Text>
              <HSIcon name='battery-half' size={16} color='#4F4F4F' style={{ marginHorizontal: 12 }} />
            </View>
          ) : null}
        </View>
        {renderConnectivityIcons()}
        {renderBanner()}
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={{ padding: Constants.paddingSmall, flex: 1 }}>
            <View style={[HSStyles(theme).outlineBorder, { borderRadius: 16, marginVertical: Constants.margin }]}>
              <DropDownItems
                title={!_.isEmpty(patientData) && patientData.name ? `${patientData.name.family}, ${patientData.name.given}` : 'Patient'}
                buttonName={
                  bleHeaderData && !_.isEmpty(bleHeaderData)
                    ? 'Close Record'
                    : !_.isEmpty(patientData)
                      ? 'Close Patient'
                      : 'Access Remotely'
                }
                buttonPress={
                  bleHeaderData && !_.isEmpty(bleHeaderData)
                    ? () =>
                        handleConfirmation(
                          'Confirm Close Record',
                          'Disconnect patient from this device.',
                          () => handleClose(false),
                          'Yes, Close'
                        )
                    : !_.isEmpty(patientData)
                      ? () => {
                          dispatch(
                            setPatientData({}),
                            dispatch(setMenuStatus(Enums.status.prePaired)),
                            navigation.navigate(Constants.screen.homeScreen)
                          );
                        }
                      : () => {
                          if (authDetails && !authDetails.isAuthenticated) {
                            onClose();
                            dispatch(setAuthenticate({ isAuthModalVisible: true }));
                          } else {
                            navigation.navigate(Constants.screen.searchPatientRecord);
                          }
                        }
                }
                isExpanded={expanded.patient}
                onPress={() => setExpanded((prev) => ({ ...prev, patient: !prev.patient }))}
              >
                <>
                  <ModalItems
                    label={
                      status === Enums.status.pairEndWithImpant || status === Enums.status.bluetoothDisConnected
                        ? 'Live ICP Trace (not live)'
                        : 'Live ICP Trace'
                    }
                    onPress={() => {
                      route.name === Constants.screen.chart ? onClose() : navigation.navigate(Constants.screen.chart), onClose();
                    }}
                    icon={require('../../assets/images/menuBrainIcon.png')}
                    disabledIcon={require('../../assets/images/brainICPIcon.png')}
                    isDisabled={isMenuDisabled || status === Enums.status.pairedViaRemote}
                  />
                  <ModalItems
                    label='Logbook'
                    onPress={() => {
                      if (
                        status === Enums.status.pairedViaRemote ||
                        status === Enums.status.pairedWithAll ||
                        status === Enums.status.bluetoothDisConnected ||
                        !_.isEmpty(patientData)
                      ) {
                        onClose();
                        navigation.navigate(Constants.screen.logBook, {
                          patientId: patientData ? patientData._id : null,
                          fromScreen: route.name,
                          status: status
                        });
                      } else if (authDetails && !authDetails.isAuthenticated) {
                        onClose();
                        dispatch(setAuthenticate({ isAuthModalVisible: true }));
                      } else {
                        navigation.navigate(Constants.screen.searchPatientRecord, {
                          isICPStudyClick: false
                        });
                      }
                    }}
                    icon={require('../../assets/images/logbook.png')}
                    disabledIcon={require('../../assets/images/logbook_icon.png')}
                  />

                  <ModalItems
                    label='ICP Studies'
                    onPress={() => {
                      if (
                        status === Enums.status.pairedViaRemote ||
                        status === Enums.status.pairedWithAll ||
                        status === Enums.status.bluetoothDisConnected ||
                        !_.isEmpty(patientData)
                      ) {
                        onClose();
                        navigation.navigate(Constants.screen.icpStudies);
                      } else if (authDetails && !authDetails.isAuthenticated) {
                        onClose();
                        dispatch(setAuthenticate({ isAuthModalVisible: true }));
                      } else {
                        navigation.navigate(Constants.screen.searchPatientRecord, {
                          isICPStudyClick: true
                        });
                      }
                    }}
                    isDisabled={
                      bleHeaderData && _.isEmpty(patientData) && status !== Enums.status.prePaired && status !== Enums.status.pairedWithPuck
                    }
                  />

                  <ModalItems
                    label='Patient Info'
                    isDisabled={isMenuDisabled}
                    onPress={() => {
                      onClose, handleConfirmation('Coming Soon', '', null, 'Ok', null);
                    }}
                  />

                  <ModalItems
                    label='Calibrate Puck Accelerometer'
                    isBorderBottom={false}
                    isDisabled={isMenuDisabled}
                    onPress={() => {
                      onClose, handleConfirmation('Coming Soon', '', null, 'Ok', null);
                    }}
                  />
                </>
              </DropDownItems>
            </View>

            <View style={[HSStyles(theme).outlineBorder, { borderRadius: 16, marginVertical: Constants.margin }]}>
              <DropDownItems
                title='Clinical Prep'
                isExpanded={expanded.clinical}
                onPress={() => setExpanded((prev) => ({ ...prev, clinical: !prev.clinical }))}
              >
                <>
                  <ModalItems
                    label='Register New Implant'
                    onPress={() => {
                      onClose, handleConfirmation('Coming Soon', '', null, 'Ok', null);
                    }}
                  />
                  <ModalItems
                    label='Create ICP Study Template'
                    isBorderBottom={false}
                    onPress={() => {
                      onClose, handleConfirmation('Coming Soon', '', null, 'Ok', null);
                    }}
                  />
                </>
              </DropDownItems>
            </View>

            <View style={[HSStyles(theme).outlineBorder, { borderRadius: 16, marginVertical: Constants.margin }]}>
              <DropDownItems
                title={'Clinician Preferences'}
                buttonName={authDetails && authDetails.isAuthenticated ? 'Logout' : 'Login'}
                buttonPress={
                  authDetails && authDetails.isAuthenticated
                    ? () =>
                        handleConfirmation(
                          'Confirm Logout',
                          `Disconnect ${authDetails.practitioner ? authDetails.practitioner.name : null} from this device.`,
                          () => {
                            handleClose(true);
                          },
                          'Yes, Logout'
                        )
                    : () => {
                        onClose(), dispatch(setAuthenticate({ isAuthModalVisible: true }));
                      }
                }
                isExpanded={expanded.preferences}
                onPress={() => setExpanded((prev) => ({ ...prev, preferences: !prev.preferences }))}
              >
                <>
                  <ModalItems
                    label='Units'
                    subTitle={icpUnit}
                    onPress={() => {
                      handleConfirmation('Coming Soon', '', null, 'Ok', null);
                    }}
                  />
                  <ModalItems
                    label='Font Size'
                    subTitle='standard'
                    isBorderBottom={false}
                    onPress={() => {
                      handleConfirmation('Coming Soon', '', null, 'Ok', null);
                    }}
                  />
                </>
              </DropDownItems>
            </View>
            <View style={[HSStyles(theme).outlineBorder, { borderRadius: 16, marginVertical: Constants.margin }]}>
              <DropDownItems
                title='Admin Controls'
                isExpanded={expanded.admin}
                onPress={() => setExpanded((prev) => ({ ...prev, admin: !prev.admin }))}
              >
                <>
                  <ModalItems
                    label='Admin Settings'
                    onPress={() => {
                      navigation.navigate(Constants.screen.adminSettings);
                      onClose();
                    }}
                  />
                  <ModalItems
                    label='About Device'
                    onPress={() => {
                      navigation.navigate(Constants.screen.aboutDisplay);
                      onClose();
                    }}
                  />
                  <ModalItems
                    label='Accounts Management'
                    onPress={() => {
                      handleConfirmation('Coming Soon', '', null, 'Ok', null);
                    }}
                  />
                  <ModalItems
                    label='Audit Trail'
                    onPress={() => {
                      handleConfirmation('Coming Soon', '', null, 'Ok', null);
                    }}
                    isBorderBottom={false}
                  />
                </>
              </DropDownItems>
            </View>
            <Divider
              style={{
                borderBottomWidth: 1,
                borderBottomColor: '#DEE2F4'
              }}
            />
            <ModalItems
              label='Help'
              onPress={() => {
                handleConfirmation('Coming Soon', '', null, 'Ok', null);
              }}
            />
          </View>
        </ScrollView>
      </View>
    );
  };

  return (
    <>
      {isLoading && (
        <View style={styles.loader}>
          <Loader />
        </View>
      )}
      {renderView()}
    </>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1
  },
  modalItem: {
    paddingVertical: Constants.paddingSmall,
    paddingHorizontal: Constants.paddingMedium,
    borderBottomColor: '#DEE2F4'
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
