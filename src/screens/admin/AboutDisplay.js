import { useEffect, useState } from 'react';

import _ from 'lodash';
import { ScrollView, View } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { Divider, Text, useTheme } from 'react-native-paper';
import { useSelector } from 'react-redux';

import HSButton from '../../components/HSButton';
import Constants from '../../helpers/Constants';
import dateUtils from '../../helpers/dateUtils';
import Enums from '../../helpers/Enums';
import HSStyles from '../../helpers/Styles';
import utils from '../../helpers/Utils';

export default function AboutDisplay({ navigation }) {
  const theme = useTheme();
  const organization = useSelector((state) => state.UserReducer.organization);
  const peripheralId = useSelector((state) => state.ChartReducer.peripheralId);
  const deviceDetails = useSelector((state) => state.UserReducer.deviceDetails);

  const [deviceInfo, setDeviceInfo] = useState({});
  const timezone = Enums.timezones[deviceDetails.timeZone];

  useEffect(() => {
    getDeviceInfo();
  }, []);

  const getDeviceInfo = async () => {
    const deviceJSON = {
      powerStatus: await DeviceInfo.getBatteryLevel(),
      isCharging: await DeviceInfo.isBatteryCharging(),
      ipAddress: await DeviceInfo.getIpAddress(),
      isAirplaneMode: await DeviceInfo.isAirplaneMode(),
      deviceCapacity: await DeviceInfo.getTotalDiskCapacity(),
      freeDiskStorage: await DeviceInfo.getFreeDiskStorage(),
      totalMemory: await DeviceInfo.getTotalMemory(),
      brightness: await DeviceInfo.getBrightness(),
      isLocationEnabled: await DeviceInfo.isLocationEnabled()
    };
    setDeviceInfo(deviceJSON);
  };

  const LabelValueView = ({ label, value }) => {
    return (
      <View style={{ paddingVertical: Constants.paddingLarge }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text variant='bodyMedium' style={{ paddingRight: Constants.padding }}>
            {label}
          </Text>
        </View>
        <Text variant='titleSmall'>{value}</Text>
      </View>
    );
  };

  const renderFooter = () => {
    return (
      <View
        style={[
          HSStyles(theme).mainContainer,
          {
            elevation: 2,
            borderTopWidth: 1,
            borderTopColor: 'transparent',
            flexDirection: 'row',
            justifyContent: 'flex-end'
          }
        ]}
      >
        <View style={{ padding: Constants.paddingLarge }}>
          <HSButton
            text={'Okay'}
            width={'auto'}
            onPress={() => {
              navigation.goBack();
            }}
          />
        </View>
      </View>
    );
  };

  const renderLocationView = () => {
    return (
      <>
        <Text variant='labelSmall' style={{ color: theme.colors.label, paddingTop: Constants.padding }}>
          LOCATION
        </Text>
        <LabelValueView label={'Location Enabled'} value={_.capitalize(deviceInfo.isLocationEnabled)} />
      </>
    );
  };

  const renderMemoryView = () => {
    return (
      <>
        <Text variant='labelSmall' style={{ color: theme.colors.label, paddingTop: Constants.padding }}>
          MEMORY
        </Text>
        <LabelValueView label={'Total Disk Capacity'} value={utils.formatBytes(deviceInfo.deviceCapacity)} />
        <LabelValueView label={'Free Disk Storage'} value={utils.formatBytes(deviceInfo.freeDiskStorage)} />
        <LabelValueView label={'Total Memory'} value={utils.formatBytes(deviceInfo.totalMemory)} />
        <LabelValueView label={'Low RAM device'} value={_.capitalize(DeviceInfo.isLowRamDevice())} />
      </>
    );
  };

  const renderPowerView = () => {
    const power = (deviceInfo.powerStatus * 100).toFixed(0);
    return (
      <>
        <Text variant='labelSmall' style={{ color: theme.colors.label, paddingTop: Constants.padding }}>
          POWER
        </Text>
        <LabelValueView label={'Power State'} value={`Battery Level at ${power}%`} />
        <LabelValueView label={'Battery Charging'} value={deviceInfo.isCharging ? `Yes currently charging` : 'Not currently charging'} />
      </>
    );
  };

  const renderConnectivityView = () => {
    return (
      <>
        <Text variant='labelSmall' style={{ color: theme.colors.label, paddingTop: Constants.padding }}>
          CONNECTIVITY
        </Text>
        <LabelValueView label={'SIM Status'} value={deviceInfo.ipAddress && deviceInfo.ipAddress === '0.0.0.0' ? 'Active' : 'Inactive'} />
        <LabelValueView label={'IP Address'} value={deviceInfo.ipAddress} />
        <LabelValueView label={'Airplane Mode'} value={_.capitalize(deviceInfo.isAirplaneMode)} />
        <LabelValueView label={'Bluetooth Status'} value={peripheralId ? 'Connected' : 'Disconnected'} />
      </>
    );
  };

  const renderSoftwareView = () => {
    return (
      <>
        <Text variant='labelSmall' style={{ color: theme.colors.label, paddingTop: Constants.padding }}>
          SOFTWARE
        </Text>
        <LabelValueView label={'Application Name'} value={_.capitalize(DeviceInfo.getApplicationName())} />
        <LabelValueView label={'Application Version'} value={`Version ${DeviceInfo.getVersion()}`} />
        <LabelValueView
          label={'Application Last Updated'}
          value={dateUtils.displayDateFormat(organization.installDate, deviceDetails.dateFormat, timezone)}
        />
      </>
    );
  };

  const renderOrganizationView = () => {
    if (organization && !organization.ownerName) {
      return (
        <>
          <Text
            variant='labelSmall'
            style={{
              color: theme.colors.label,
              paddingTop: Constants.padding
            }}
          >
            ORGANIZATION
          </Text>
          <Text
            style={{
              paddingBottom: Constants.padding
            }}
            variant='titleSmall'
            numberOfLines={2}
          >
            This device is not registered with any organisation. Please contact admin.
          </Text>
        </>
      );
    }
    return (
      <>
        {organization ? (
          <>
            <Text
              variant='labelSmall'
              style={{
                color: theme.colors.label,
                paddingTop: Constants.padding
              }}
            >
              ORGANIZATION
            </Text>
            <LabelValueView label={'Organization'} value={organization.ownerName} />
            <LabelValueView label={'Organization Locale'} value={`${organization.timeZone}-${organization.language}`} />
          </>
        ) : null}
      </>
    );
  };

  const renderHardwareView = () => {
    return (
      <>
        <Text variant='labelSmall' style={{ color: theme.colors.label, paddingTop: Constants.padding }}>
          HARDWARE
        </Text>
        <LabelValueView label={'App Version'} value={DeviceInfo.getVersion()} />
        <LabelValueView label={'Device Unique Id'} value={DeviceInfo.getUniqueId()} />
        <LabelValueView label={'Device Status'} value={'Active'} />
        <LabelValueView label={'Device Brand'} value={DeviceInfo.getBrand()} />
        <LabelValueView label={'System Version'} value={DeviceInfo.getSystemVersion()} />
      </>
    );
  };

  const renderView = () => {
    return (
      <View style={{ padding: Constants.paddingLarge, flex: 1 }}>
        <ScrollView>
          <Text variant='titleLarge' style={{ paddingBottom: Constants.paddingLarge }}>
            About Device
          </Text>
          <Divider style={{ color: theme.colors.outlineVariant }} />
          {renderHardwareView()}
          <Divider style={{ color: theme.colors.outlineVariant }} />
          {renderOrganizationView()}
          <Divider style={{ color: theme.colors.outlineVariant }} />
          {renderSoftwareView()}
          {deviceInfo ? (
            <>
              <Divider style={{ color: theme.colors.outlineVariant }} />
              {renderPowerView()}
              <Divider style={{ color: theme.colors.outlineVariant }} />
              {renderConnectivityView()}
              <Divider style={{ color: theme.colors.outlineVariant }} />
              {renderMemoryView()}
              <Divider style={{ color: theme.colors.outlineVariant }} />
              {renderLocationView()}
            </>
          ) : null}
        </ScrollView>
      </View>
    );
  };

  return (
    <View style={HSStyles(theme).container}>
      {renderView()}
      {renderFooter()}
    </View>
  );
}
