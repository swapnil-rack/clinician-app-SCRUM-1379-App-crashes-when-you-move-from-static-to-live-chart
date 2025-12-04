import { useState } from 'react';

import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import DropdownPicker from '../../components/DropdownPicker';
import HSButton from '../../components/HSButton';
import constants from '../../helpers/Constants';
import enums from '../../helpers/Enums';
import HSStyles from '../../helpers/Styles';
import { setAuthenticate, setDeviceDetails } from '../../redux/Slice/UserSlice';
import ApiService from '../../service/ApiService';

const EditAdminSettings = ({ navigation, route }) => {
  const { deviceSettings } = route.params;
  const theme = useTheme();
  const dispatch = useDispatch();
  const organization = useSelector((state) => state.UserReducer.organization);
  const lookupData = useSelector((state) => state.UserReducer.lookupData);
  const authDetails = useSelector((state) => state.UserReducer.authDetails);

  const dateFormat = lookupData.codings
    .filter((item) => item.type === 'Date Format')
    .map((item) => ({
      label: item.display,
      value: item.code
    }));

  const timeFormat = lookupData.codings
    .filter((item) => item.type === 'Time Format')
    .map((item) => ({
      label: item.display,
      value: item.code
    }));

  const timeZone = lookupData.codings
    .filter((item) => item.type === 'TimeZone')
    .map((item) => ({
      label: item.display,
      value: item.code
    }));

  const [isLoading, setLoading] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState(null);

  const [deviceData, setDeviceData] = useState({
    dateFormat: deviceSettings.dateFormat,
    timeFormat: deviceSettings.timeFormat,
    timeZone: deviceSettings.timeZone,
    whereToSendReports: constants.whereToSendReports[0].label,
    additionalReports: constants.additionalReports[0].label,
    promptForEMREntry: constants.promptForEMREntry[0].label,
    enabledLoginOptions: constants.enabledLoginOptions[0].label
  });

  const handleListItemPress = (field, itemValue) => {
    setDeviceData({
      ...deviceData,
      [field]: itemValue
    });
  };

  const savePractitinerSetting = async () => {
    setLoading(true);
    const payload = {
      deviceId: organization._id,
      dateFormat: deviceData.dateFormat,
      timeFormat: deviceData.timeFormat,
      timeZone: enums.timezones[deviceData.timeZone]
    };
    const { data } = await ApiService.savePractitionerSettingAsync(payload);
    if (data) {
      dispatch(
        setAuthenticate({
          ...authDetails,
          practitioner: {
            ...authDetails.practitioner
          },
          deviceSettings: {
            dateFormat: deviceData.dateFormat,
            timeFormat: deviceData.timeFormat,
            timeZone: deviceData.timeZone
          }
        })
      );
      dispatch(
        setDeviceDetails({
          dateFormat: deviceData.dateFormat,
          timeFormat: deviceData.timeFormat,
          timeZone: deviceData.timeZone
        })
      );
      navigation.goBack();
      setLoading(false);
    }
  };

  const renderFooter = () => {
    return (
      <View
        style={[
          HSStyles(theme).mainContainer,
          {
            elevation: 2,
            borderTopWidth: 1,
            borderTopColor: 'transparent'
          }
        ]}
      >
        <TouchableOpacity style={{ padding: constants.paddingLarge }} onPress={() => navigation.goBack()}>
          <Text variant='bodyMedium' style={{ color: theme.colors.iconText }}>
            Cancel
          </Text>
        </TouchableOpacity>
        <View style={{ padding: constants.paddingLarge }}>
          <HSButton text={'Save'} width={'auto'} onPress={savePractitinerSetting} loading={isLoading} />
        </View>
      </View>
    );
  };

  const handleToggleDropdown = (id) => {
    setOpenDropdownId(openDropdownId === id ? null : id);
  };

  const renderView = () => {
    return (
      <ScrollView style={styles.container}>
        <Text variant='titleLarge'>Admin Settings</Text>
        <Text variant='displaySmall'>Changes made to these settings will be applied to all displays in the clinic.</Text>
        <DropdownPicker
          data={dateFormat}
          label={deviceData.dateFormat}
          title={'Date Format'}
          onListItemPress={(value) => handleListItemPress('dateFormat', value.label)}
          isExpanded={openDropdownId === 'dateFormat'}
          onToggle={() => handleToggleDropdown('dateFormat')}
        />

        <DropdownPicker
          data={timeFormat}
          label={enums.timeFormat[deviceData.timeFormat]}
          title={'Time Format'}
          onListItemPress={(value) => handleListItemPress('timeFormat', value.value)}
          isExpanded={openDropdownId === 'timeFormat'}
          onToggle={() => handleToggleDropdown('timeFormat')}
        />

        <DropdownPicker
          data={timeZone}
          label={deviceData.timeZone}
          title={'Timezone'}
          onListItemPress={(value) => handleListItemPress('timeZone', value.label)}
          isExpanded={openDropdownId === 'timeZone'}
          onToggle={() => handleToggleDropdown('timeZone')}
        />

        <DropdownPicker
          data={constants.whereToSendReports}
          label={constants.whereToSendReports[0].label}
          title={'Where to send reports'}
          onListItemPress={() => {}}
          showInfoIcon={true}
          isExpanded={openDropdownId === 'whereToSendReports'}
          onToggle={() => handleToggleDropdown('whereToSendReports')}
        />

        <DropdownPicker
          data={constants.additionalReports}
          label={constants.additionalReports[0].label}
          title={'Additional reports'}
          showInfoIcon={true}
          onListItemPress={() => {}}
          isExpanded={openDropdownId === 'additionalReports'}
          onToggle={() => handleToggleDropdown('additionalReports')}
        />

        <DropdownPicker
          data={constants.promptForEMREntry}
          label={constants.promptForEMREntry[0].label}
          title={'Prompt for EMR# Entry?'}
          showInfoIcon={true}
          onListItemPress={() => {}}
          isExpanded={openDropdownId === 'promptForEMREntry'}
          onToggle={() => handleToggleDropdown('promptForEMREntry')}
        />

        <DropdownPicker
          data={constants.enabledLoginOptions}
          label={constants.enabledLoginOptions[0].label}
          title={'Enable login options'}
          showInfoIcon={true}
          onListItemPress={() => {}}
          isExpanded={openDropdownId === 'enabledLoginOptions'}
          onToggle={() => handleToggleDropdown('enabledLoginOptions')}
        />
        <View
          style={{
            marginBottom: 72
          }}
        />
      </ScrollView>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      {renderView()}
      {renderFooter()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: constants.paddingLarge,
    gap: 4
  }
});

export default EditAdminSettings;
