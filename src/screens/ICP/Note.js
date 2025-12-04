import { useEffect, useState } from 'react';

import { TouchableOpacity, View } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { Icon, Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import HSButton from '../../components/HSButton';
import HSTextInput from '../../components/HSTextInput';
import Constants from '../../helpers/Constants';
import HSStyles from '../../helpers/Styles';
import { setObservationId, updateIcpData } from '../../redux/Slice/ChartSlice';
import apiService from '../../service/ApiService';

const Note = ({ onClose }) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const organization = useSelector((state) => state.UserReducer.organization);
  const icpData = useSelector((state) => state.ChartReducer.icpData);
  const patientData = useSelector((state) => state.ChartReducer.patientData);
  const observationId = useSelector((state) => state.ChartReducer.observationId);
  const bleHeaderData = useSelector((state) => state.ChartReducer.bleHeaderData);

  const [note, setNote] = useState('');

  useEffect(() => {
    if (icpData && icpData.notes) {
      setNote(icpData.notes);
    }
  }, [icpData.notes]);

  const onSaveNote = () => {
    if (note.trim() !== '') {
      saveNote();
      onClose();
    } else {
      saveNote();
      dispatch(updateIcpData({ notes: '' }));
      onClose();
    }
  };

  const saveNote = async () => {
    const apiJson = {
      note: note.trim(),
      asserter: patientData._id,
    };
    if (observationId) {
      apiJson.subject = observationId;
    } else {
      apiJson.organizationId = organization.owner;

      apiJson.puckId = bleHeaderData.puckId;
      apiJson.implantId = bleHeaderData.implantNo;
      apiJson.sessionId = bleHeaderData.sessionId;
      apiJson.organizationId = organization.owner;
      apiJson.appVersion = DeviceInfo.getVersion();
    }
    const { data } = await apiService.savePatientConditionAsync(apiJson);
    if (data) {
      dispatch(setObservationId(data));
      dispatch(updateIcpData({ notes: note }));
    }
  };

  const renderView = () => {
    return (
      <View style={{ padding: Constants.paddingLarge, flex: 1 }}>
        <TouchableOpacity onPress={onClose} style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
          <Icon source='close' color={theme.colors.disabled} size={24} />
        </TouchableOpacity>
        <Text variant='titleLarge' style={{ paddingBottom: Constants.paddingLarge }}>
          Leave a note
        </Text>
        <HSTextInput multiline placeholder={'(optinal)'} value={note} onChangeText={setNote} style={{ height: 300 }} maxLength={300} />
        <View style={[HSStyles(theme).mainContainer, { paddingTop: Constants.paddingLarge }]}>
          {note ? (
            <TouchableOpacity
              onPress={() => {
                setNote('');
              }}
            >
              <Text variant='bodyMedium' style={{ color: theme.colors.iconText }}>
                Clear
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={onClose}>
              <Text variant='bodyMedium' style={{ color: theme.colors.iconText }}>
                Cancel
              </Text>
            </TouchableOpacity>
          )}
          <HSButton text={'Done'} width={'auto'} onPress={onSaveNote} />
        </View>
      </View>
    );
  };

  return <>{renderView()}</>;
};

export default Note;
