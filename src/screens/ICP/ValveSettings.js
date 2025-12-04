import { useState } from 'react';

import { Image, TouchableOpacity, View } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { Icon, Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import HSButton from '../../components/HSButton';
import HSTextInput from '../../components/HSTextInput';
import Constants from '../../helpers/Constants';
import dateUtils from '../../helpers/dateUtils';
import Enums from '../../helpers/Enums';
import HSStyles from '../../helpers/Styles';
import { setObservationId, updateIcpData } from '../../redux/Slice/ChartSlice';
import apiService from '../../service/ApiService';

const ValveSettings = ({ onClose }) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const authDetails = useSelector((state) => state.UserReducer.authDetails);
  const deviceId = useSelector((state) => state.UserReducer.deviceId);
  const organization = useSelector((state) => state.UserReducer.organization);
  const icpData = useSelector((state) => state.ChartReducer.icpData);
  const bleHeaderData = useSelector((state) => state.ChartReducer.bleHeaderData);
  const patientData = useSelector((state) => state.ChartReducer.patientData);
  const observationId = useSelector((state) => state.ChartReducer.observationId);
  const deviceDetails = useSelector((state) => state.UserReducer.deviceDetails);
  const [valveSetting, setValveSetting] = useState('');
  const timezone = Enums.timezones[deviceDetails.timeZone];

  const handleSave = () => {
    if (valveSetting.trim() !== '') {
      saveValveSettings();
      onClose();
    }
  };

  const saveValveSettings = async () => {
    const apiJson = {
      valueInteger: valveSetting.trim()
    };
    if (observationId) {
      apiJson._id = observationId;
    } else {
      apiJson.kioskId = deviceId;
      apiJson.organizationId = organization.owner;
      apiJson.subject = patientData._id;
      apiJson.puckId = bleHeaderData.puckId;
      apiJson.implantId = bleHeaderData.implantNo;
      apiJson.sessionId = bleHeaderData.sessionId;
      apiJson.appVersion = DeviceInfo.getVersion();
    }
    const { data } = await apiService.saveIcpToLogAsync(apiJson);
    if (data) {
      dispatch(setObservationId(data));
      dispatch(updateIcpData({ valveValue: valveSetting.trim() }));
      dispatch(updateIcpData({ valveValueDate: new Date() }));
    }
  };

  return (
    <View style={{ padding: Constants.paddingLarge, flex: 1 }}>
      <TouchableOpacity onPress={onClose} style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
        <Icon source='close' color={theme.colors.disabled} size={24} />
      </TouchableOpacity>
      <Text variant='titleLarge'>Check valve setting</Text>
      {patientData && patientData.shunt && patientData.shunt[0].model ? (
        <View>
          <Text
            variant='bodyMedium'
            style={{
              paddingTop: Constants.padding,
              color: theme.colors.textVariant
            }}
          >
            Type of Shunt
          </Text>
          <Text variant='titleSmall' numberOfLines={2}>
            {patientData.shunt[0].model}
          </Text>
        </View>
      ) : null}
      <View
        style={{
          alignItems: 'center',
          padding: Constants.paddingLarge,
          marginTop: Constants.marginLarge
        }}
      >
        <Image source={require('../../assets/images/valveSettings.png')} />
        {icpData && icpData.valveValue ? (
          <Text style={{ textAlign: 'center', paddingTop: Constants.paddingLarge }}>
            {`Last setting recorded on ${dateUtils.displayDateFormat(icpData.valveValueDate, deviceDetails.dateFormat, timezone)} by ${authDetails && authDetails.practitioner ? authDetails.practitioner.name : null} — Valve Setting: ${icpData.valveValue}`}
          </Text>
        ) : null}
      </View>

      <View style={[HSStyles(theme).mainContainer, { paddingTop: Constants.padding }]}>
        <HSTextInput
          name='valveSettings'
          keyboardType='numeric'
          maxLength={8}
          containerWidth={'38%'}
          value={valveSetting}
          onChangeText={setValveSetting}
        />
        <HSButton text='Record Setting' width='auto' onPress={handleSave} disabled={!valveSetting} />
      </View>
    </View>
  );
};

export default ValveSettings;
