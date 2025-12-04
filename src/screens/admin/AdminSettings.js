import { ScrollView, TouchableOpacity, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import HSButton from '../../components/HSButton';
import HSIcon from '../../components/Icon';
import Constants from '../../helpers/Constants';
import Enums from '../../helpers/Enums';
import HSStyles from '../../helpers/Styles';
import { setAuthenticate } from '../../redux/Slice/UserSlice';

export default function AdminSettings({ navigation }) {
  const theme = useTheme();
  const dispatch = useDispatch();
  const authDetails = useSelector((state) => state.UserReducer.authDetails);
  const deviceDetails = useSelector((state) => state.UserReducer.deviceDetails);
  const icpUnit = useSelector((state) => state.ChartReducer.icpUnit);

  const LabelValueView = ({ label, value, isInfo }) => {
    return (
      <View style={{ paddingVertical: Constants.paddingLarge }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text variant='bodyMedium' style={{ paddingRight: Constants.padding }}>
            {label}
          </Text>
          {isInfo ? <HSIcon name={'circle-info'} color={theme.colors.disabled} size={16} /> : null}
        </View>
        <Text variant='titleSmall'>{value}</Text>
      </View>
    );
  };

  const renderView = () => {
    return (
      <View style={{ padding: Constants.paddingLarge, flex: 1 }}>
        <Text variant='titleLarge'>Admin Settings</Text>
        <LabelValueView label={'Units for ICP'} value={icpUnit} />
        <LabelValueView label={'Date Format'} value={deviceDetails.dateFormat} />
        <LabelValueView label={'Time Format'} value={Enums.timeFormat[deviceDetails.timeFormat]} />
        <LabelValueView label={'Timezone'} value={deviceDetails.timeZone} />
        <LabelValueView label={'Where to send reports'} value={Constants.adminSettings.whereToSendReports} isInfo={true} />
        <LabelValueView label={'Additional reports'} value={Constants.adminSettings.additionalReports} isInfo={true} />
        <LabelValueView label={'Prompt for EMR# Entry?'} value={Constants.adminSettings.promptForEMREntry} isInfo={true} />
        <LabelValueView label={'Enabled login options'} value={Constants.adminSettings.enabledLoginOptions} isInfo={true} />
        <TouchableOpacity>
          <Text style={{ color: theme.colors.iconText }}>Create/change PINs</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderFooter = () => {
    return (
      <View
        style={[
          HSStyles(theme).mainContainer,
          {
            elevation: 8,
            borderTopWidth: 1,
            borderTopColor: 'transparent',
            backgroundColor: theme.colors.background
          }
        ]}
      >
        <TouchableOpacity
          style={{ padding: Constants.paddingLarge }}
          onPress={() => {
            if (authDetails && !authDetails.isAuthenticated) {
              dispatch(setAuthenticate({ isAuthModalVisible: true }));
            } else {
              navigation.navigate(Constants.screen.editAdminSettings, { deviceSettings: deviceDetails });
            }
          }}
        >
          <Text variant='bodyMedium' style={{ color: theme.colors.iconText }}>
            Edit
          </Text>
        </TouchableOpacity>
        <View style={{ padding: Constants.paddingLarge }}>
          <HSButton text={'Okay'} width={'auto'} onPress={() => navigation.goBack()} />
        </View>
      </View>
    );
  };

  return (
    <View style={HSStyles(theme).container}>
      <ScrollView>{renderView()}</ScrollView>
      {renderFooter()}
    </View>
  );
}
