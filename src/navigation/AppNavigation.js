import { useEffect } from 'react';

import { createNavigationContainerRef, NavigationContainer, DefaultTheme as NavigationLightTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import merge from 'deepmerge';
import { Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import 'react-native-gesture-handler';
import { adaptNavigationTheme, MD3LightTheme, PaperProvider } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import AppCustomTheme from '../../AppCustomTheme';
import InActivityModal from '../components/InActivityModal';
import BluetoothManager from '../helpers/BluetoothManager';
import Config from '../helpers/Config';
import Constants from '../helpers/Constants';
import enums from '../helpers/Enums';
import { fineLocationPermissionRequest, PermissionManager, permissionsToRequest } from '../helpers/PermissionManager';
import utils from '../helpers/Utils';
import { setBlePermission } from '../redux/Slice/AppSlice';
import { setICPUnit } from '../redux/Slice/ChartSlice';
import { setAuthenticate, setCurrentScreen, setDeviceDetails, setDeviceId, setMenuStatus, setOrganization } from '../redux/Slice/UserSlice';
import AboutDisplay from '../screens/admin/AboutDisplay';
import AdminSettings from '../screens/admin/AdminSettings';
import EditAdminSettings from '../screens/admin/EditAdminSettings';
import Header from '../screens/header/Header';
import ChartScreen from '../screens/home/ChartScreen';
import HomeScreen from '../screens/home/HomeScreen';
import ScanPreImplantationChart from '../screens/home/ScanPreImplantationChart';
import StaticChartScreen from '../screens/home/StaticChartScreen';
import LogBook from '../screens/ICP/LogBook';
import LogBookGraph from '../screens/ICP/LogBookGraph';
import ICPStudies from '../screens/ICPStudies/ICPStudies';
import ICPStudyConfirmation from '../screens/ICPStudies/ICPStudyConfirmation';
import ICPStudyDetail from '../screens/ICPStudies/ICPStudyDetail';
import ICPStudyDetailView from '../screens/ICPStudies/ICPStudyDetailView';
import ICPStudyParameters from '../screens/ICPStudies/ICPStudyParameters';
import ICPStudyType from '../screens/ICPStudies/ICPStudyType';
import OrderedHomeStudyDetail from '../screens/ICPStudies/OrderedHomeStudyDetail';
import ReviewStudySettings from '../screens/ICPStudies/ReviewStudySettings';
import TemplateReviewSettings from '../screens/ICPStudies/TemplateReviewSettings';
import LoginModal from '../screens/login/LoginModal';
import AddPatientInfo from '../screens/Patient/AddPatientInfo';
import ImplantInPatient from '../screens/Patient/ImplantInPatient';
import PatientInfo from '../screens/Patient/PatientInfo';
import SearchPatientRecord from '../screens/Patient/SearchPatientRecord';
import PuckEnd from '../screens/PuckWizard/PuckEnd';
import PuckWizard from '../screens/PuckWizard/PuckWizard';
import PairingScreen from '../screens/Startup/PairingScreen';
import apiService from '../service/ApiService';

// main stack navigator
const Stack = createNativeStackNavigator();

export const navigationRef = createNavigationContainerRef();

// themes
const { LightTheme } = adaptNavigationTheme({
  reactNavigationLight: NavigationLightTheme
});

// combined themes
const combinedLightTheme = merge(MD3LightTheme, LightTheme);

// custom themes
const customLightTheme = AppCustomTheme.getCustomLightTheme(combinedLightTheme);

export function navigate(name, params) {
  if (navigationRef.isReady()) {
    navigationRef.navigate(name, params);
  }
}

export default function AppNavigation() {
  const dispatch = useDispatch();
  const authDetails = useSelector((state) => state.UserReducer.authDetails);
  const peripheralId = useSelector((state) => state.ChartReducer.peripheralId);

  useEffect(() => {
    requestUserPermission();
    saveDeviceConfig();
    const bleStateChange = BluetoothManager.onBleStateChange(({ state }) => {
      if (state === enums.bleCurrentState.off) {
        dispatch(setMenuStatus(enums.status.bluetoothDisConnected));
      }
    });

    const disconnectPeripheral = BluetoothManager.onDisconnectPeripheral(() => {
      dispatch(setMenuStatus(enums.status.bluetoothDisConnected));
    });

    return () => {
      bleStateChange.remove();
      disconnectPeripheral.remove();
    };
  }, []);

  const requestUserPermission = () => {
    if (utils.isPlatformAndroid() && Platform.Version >= 31) {
      PermissionManager.requestMultiple(permissionsToRequest).then((result) => {
        if (result) {
          dispatch(setBlePermission(true));
        } else {
          console.error('[handleAndroidPermissions] User refuses runtime permissions android 12+');
        }
      });
    } else if (utils.isPlatformAndroid() && Platform.Version >= 23) {
      PermissionManager.check(fineLocationPermissionRequest).then((checkResult) => {
        if (checkResult) {
          console.debug('[handleAndroidPermissions] runtime permission Android <12 already OK');
        } else {
          PermissionManager.request(fineLocationPermissionRequest).then((requestResult) => {
            if (requestResult) {
              dispatch(setBlePermission(true));
            } else {
              console.error('[handleAndroidPermissions] User refuses runtime permission android <12');
            }
          });
        }
      });
    }
  };

  const saveDeviceConfig = async () => {
    const deviceJSON = {
      serialNumber: await DeviceInfo.getUniqueId(),
      osName: await DeviceInfo.getSystemName(),
      osVersion: await DeviceInfo.getSystemVersion(),
      ipAddress: await DeviceInfo.getIpAddress(),
      deviceName: await DeviceInfo.getDeviceName(),
      appVersion: await DeviceInfo.getVersion(),
      modelNumber: await DeviceInfo.getModel(),
      type: Config.deviceType,
      manufacturer: await DeviceInfo.getManufacturer(),
      kioskConfig: {
        batteryLevel: await DeviceInfo.getBatteryLevel(),
        bluetoothCharging: await DeviceInfo.isBatteryCharging(),
        simStatus: (await DeviceInfo.getIpAddress()) === '0.0.0.0' ? true : false,
        airplaneMode: await DeviceInfo.isAirplaneMode(),
        bluetoothStatus: peripheralId ? true : false,
        totalDiskCapacity: utils.formatBytes(await DeviceInfo.getTotalDiskCapacity()),
        freeDiskCapacity: utils.formatBytes(await DeviceInfo.getFreeDiskStorage()),
        totalMemory: utils.formatBytes(await DeviceInfo.getTotalMemory()),
        locationEnabled: await DeviceInfo.isLocationEnabled(),
        lowRamDevice: DeviceInfo.isLowRamDevice(),
        brightness: await DeviceInfo.getBrightness()
      }
    };
    const { data } = await apiService.saveDeviceConfigAsync(deviceJSON);
    if (data) {
      dispatch(setDeviceId(data.serialNumber));
      dispatch(setOrganization(data));
      dispatch(setDeviceDetails(data));
      dispatch(setICPUnit(data.icpUnitsType));
    }
  };

  return (
    <PaperProvider theme={customLightTheme}>
      <NavigationContainer
        theme={customLightTheme}
        ref={navigationRef}
        onStateChange={() => {
          const currentRouteName = navigationRef.current.getCurrentRoute().name;
          dispatch(setCurrentScreen(currentRouteName));
        }}
      >
        <InActivityModal>
          <Stack.Navigator
            initialRouteName={Constants.screen.homeScreen}
            screenOptions={{
              header: (props) => <Header {...props} />
            }}
          >
            <Stack.Screen name={Constants.screen.pairingScreen} component={PairingScreen} options={{ title: '' }} />
            <Stack.Screen name={Constants.screen.homeScreen} component={HomeScreen} options={{ title: '' }} />
            <Stack.Screen name={Constants.screen.puckWizard} component={PuckWizard} options={{ title: '' }} />
            <Stack.Screen
              name={Constants.screen.chart}
              component={ChartScreen}
              options={{
                gestureEnabled: false,
                headerLeft: () => null
              }}
            />
            <Stack.Screen name={Constants.screen.puckEnd} component={PuckEnd} options={{ title: '' }} />
            <Stack.Screen name={Constants.screen.adminSettings} component={AdminSettings} options={{ title: '' }} />
            <Stack.Screen name={Constants.screen.editAdminSettings} component={EditAdminSettings} options={{ title: '' }} />
            <Stack.Screen name={Constants.screen.aboutDisplay} component={AboutDisplay} />
            <Stack.Screen name={Constants.screen.addPatientInfo} component={AddPatientInfo} options={{ headerShown: false }} />
            <Stack.Screen name={Constants.screen.implantInPatient} component={ImplantInPatient} />
            <Stack.Screen name={Constants.screen.logBook} component={LogBook} />

            <Stack.Screen name={Constants.screen.logBookGraph} component={LogBookGraph} options={{ headerShown: false }} />

            <Stack.Screen name={Constants.screen.searchPatientRecord} component={SearchPatientRecord} />
            <Stack.Screen name={Constants.screen.staticChartScreen} component={StaticChartScreen} />
            <Stack.Screen name={Constants.screen.patientInfo} component={PatientInfo} />
            <Stack.Screen name={Constants.screen.icpStudies} component={ICPStudies} />
            <Stack.Screen name={Constants.screen.icpStudyType} component={ICPStudyType} options={{ headerShown: false }} />
            <Stack.Screen name={Constants.screen.icpStudyParameters} component={ICPStudyParameters} options={{ headerShown: false }} />
            <Stack.Screen name={Constants.screen.icpStudyConfirmation} component={ICPStudyConfirmation} options={{ headerShown: false }} />
            <Stack.Screen name={Constants.screen.reviewStudySettings} component={ReviewStudySettings} options={{ headerShown: false }} />
            <Stack.Screen
              name={Constants.screen.templateReviewSettings}
              component={TemplateReviewSettings}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name={Constants.screen.scanPreImplantationChart}
              component={ScanPreImplantationChart}
              options={{ headerShown: false }}
            />
            <Stack.Screen name={Constants.screen.icpStudyDetail} component={ICPStudyDetail} options={{ headerShown: false }} />
            <Stack.Screen
              name={Constants.screen.orderedHomeStudyDetail}
              component={OrderedHomeStudyDetail}
              options={{ headerShown: false }}
            />
            <Stack.Screen name={Constants.screen.icpStudyDetailView} component={ICPStudyDetailView} options={{ headerShown: false }} />
          </Stack.Navigator>
        </InActivityModal>
        {authDetails && authDetails.isAuthModalVisible ? (
          <LoginModal
            visible={authDetails.isAuthModalVisible}
            onClose={() => dispatch(setAuthenticate({ isAuthModalVisible: false }))}
            currentRouteName={navigationRef.getCurrentRoute()}
          />
        ) : null}
      </NavigationContainer>
    </PaperProvider>
  );
}
