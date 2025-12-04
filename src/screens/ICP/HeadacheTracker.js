import { useEffect, useMemo, useState } from 'react';

import _ from 'lodash';
import { Modal, TouchableOpacity, View } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { Icon, Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import CustomTextModal from './CustomPositionModal';
import HSButton from '../../components/HSButton';
import HSTextInput from '../../components/HSTextInput';
import ScrollView from '../../components/ScrollView';
import Constants from '../../helpers/Constants';
import Enums from '../../helpers/Enums';
import HSStyles from '../../helpers/Styles';
import { setObservationId, updateIcpData } from '../../redux/Slice/ChartSlice';
import apiService from '../../service/ApiService';

const HeadacheTracker = ({ onClose, onsetSymptoms }) => {
  const theme = useTheme();
  const dispatch = useDispatch();

  const [selectedSeverity, setSelectedSeverity] = useState({
    color: null,
    severity: null
  });

  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [customSymptoms, setCustomSymptoms] = useState([]);
  const [note, setNote] = useState('');
  const [showCustomModal, setShowCustomModal] = useState(false);

  const lookupData = useSelector((state) => state.UserReducer.lookupData);
  const organization = useSelector((state) => state.UserReducer.organization);
  const bleHeaderData = useSelector((state) => state.ChartReducer.bleHeaderData);
  const icpData = useSelector((state) => state.ChartReducer.icpData);
  const observationId = useSelector((state) => state.ChartReducer.observationId);
  const patientData = useSelector((state) => state.ChartReducer.patientData);

  const severityLevels = lookupData && _.filter(lookupData.codings, { type: Enums.severityLevels });

  const baseSymptoms = useMemo(() => {
    return lookupData
      ? _.map(_.filter(lookupData.codings, { type: Enums.symptoms }), (item) => item.display).filter((symptom) => symptom !== 'Other')
      : [];
  }, [lookupData]);

  const symptoms = [...(baseSymptoms || []), ...customSymptoms, ...((baseSymptoms || []).includes('Other') ? [] : ['Other'])];

  useEffect(() => {
    if (icpData && icpData.unWellSymptoms) {
      const { severity, color, evidence = [], customSymptoms: savedCustom = [] } = icpData.unWellSymptoms;

      setSelectedSeverity({
        ...selectedSeverity,
        color: color,
        severity: severity
      });

      setSelectedSymptoms(evidence);
      setNote(icpData.notes);

      const customSymptom = [...new Set([...savedCustom, ...evidence.filter((s) => !baseSymptoms.includes(s) && s !== 'Other')])];

      setCustomSymptoms(customSymptom);
    }
  }, [icpData.unWellSymptoms, baseSymptoms]);

  const toggleSymptom = (symptom) => {
    if (symptom === 'Other') {
      setShowCustomModal(true);
      return;
    }

    setSelectedSymptoms((prev) => (prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]));
  };

  const handleAddCustomSymptom = (newSymptom) => {
    if (!newSymptom?.trim()) return;

    if (!customSymptoms.includes(newSymptom)) {
      setCustomSymptoms((prev) => [...prev, newSymptom]);
    }

    setSelectedSymptoms((prev) => [...prev, newSymptom]);
    setShowCustomModal(false);
  };

  const onSaveData = () => {
    onSaveSymptoms();
    onClose();
  };

  const onSaveSymptoms = async () => {

    const isSadFeeling = _.some([selectedSeverity, note, selectedSymptoms], (value) => !_.isEmpty(value));
    const apiJson = {
      valueBoolean: isSadFeeling ? false : null,
      severity: selectedSeverity.severity,
      evidence: selectedSymptoms,
      note: note,
      asserter: patientData._id,
      customSymptoms
    };
    if (observationId) {
      apiJson.subject = observationId;
    } else {
      apiJson.organizationId = organization.owner;

      apiJson.puckId = bleHeaderData.puckId;
      apiJson.implantId = bleHeaderData.implantNo;
      apiJson.sessionId = bleHeaderData.sessionId;
      apiJson.appVersion = DeviceInfo.getVersion();
    }
    const { data } = await apiService.savePatientConditionAsync(apiJson);
    if (data) {
      dispatch(setObservationId(data));
      onsetSymptoms({ severityColor: selectedSeverity.color, ...apiJson });
      dispatch(updateIcpData({ unWellSymptoms: { color: selectedSeverity.color, ...apiJson }, notes: note }));
    }
  };

  return (
    <>
      <View style={{ padding: Constants.paddingLarge, flex: 1 }}>
        <TouchableOpacity onPress={onClose} style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
          <Icon source='close' color={theme.colors.disabled} size={24} />
        </TouchableOpacity>
        <ScrollView>
          <Text variant='titleLarge' style={{ paddingBottom: Constants.paddingLarge }}>
            Headache
          </Text>
          {/* Severity Selector */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', }}>
            {severityLevels
              .sort((a, b) => a.code - b.code)
              .map(({ _id, code, display }) => (
                <TouchableOpacity
                  key={_id}
                  onPress={() => {
                    setSelectedSeverity((prev) => ({
                      color: prev === display ? null : display,
                      severity: prev === code ? null : code
                    }));
                  }}
                  style={{
                    borderColor: selectedSeverity.severity === code ? theme.colors.label : display,
                    borderWidth: 2,
                    backgroundColor: selectedSeverity.severity === code ? display : theme.colors.onPrimary,
                    borderRadius: 8
                  }}
                >
                  <Text
                    style={{
                      paddingHorizontal: code !== '10' && 6,
                      color: selectedSeverity.severity === code ? theme.colors.onPrimary : theme.colors.textVariant
                    }}
                    variant='headlineMedium'
                  >
                    {code}
                  </Text>
                </TouchableOpacity>
              ))}
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              paddingVertical: Constants.padding
            }}
          >
            <Text variant='bodyMedium' style={{ color: theme.colors.textVariant }}>
              None
            </Text>
            <Text variant='bodyMedium' style={{ color: theme.colors.textVariant }}>
              Severe
            </Text>
          </View>
          {/* Other Symptoms */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              paddingBottom: Constants.marginLarge,
              alignItems: 'center'
            }}
          >
            <Text variant='titleLarge'>Other Symptoms</Text>
            {selectedSymptoms && selectedSymptoms.length > 0 ? (
              <TouchableOpacity onPress={() => setSelectedSymptoms([])}>
                <Text variant='bodyMedium' style={{ color: theme.colors.iconText }}>
                  Clear all
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {symptoms.map((symptom) => (
              <TouchableOpacity
                key={symptom}
                onPress={() => toggleSymptom(symptom)}
                style={{
                  borderWidth: 2,
                  backgroundColor:
                    selectedSymptoms && selectedSymptoms.includes(symptom)
                      ? theme.colors.secondaryButtonBackground
                      : theme.colors.onPrimary,
                  borderRadius: 4,
                  borderColor: selectedSymptoms && selectedSymptoms.includes(symptom) ? theme.colors.primary : theme.colors.outlineVariant,
                  marginLeft: 6,
                  marginBottom: Constants.marginMedium
                }}
              >
                <Text
                  style={{
                    marginHorizontal: Constants.margin,
                    marginVertical: 4,
                    color: selectedSymptoms && selectedSymptoms.includes(symptom) ? theme.colors.text : theme.colors.textVariant
                  }}
                >
                  {symptom}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Note Input */}
          <Text variant='titleLarge'>Leave a note</Text>
          <HSTextInput
            mode='outlined'
            placeholder='(optional)'
            value={note}
            onChangeText={setNote}
            maxLength={300}
            multiline
            style={{ marginTop: 10, height: 100 }}
          />
        </ScrollView>
      </View>
      <View
        style={[
          HSStyles(theme).mainContainer,
          {
            paddingTop: Constants.paddingLarge,
            borderTopWidth: 1,
            borderTopColor: 'transparent',
            elevation: 2,
            padding: 20
          }
        ]}
      >
        <TouchableOpacity onPress={onClose}>
          <Text variant='bodyMedium' style={{ color: theme.colors.iconText }}>
            Cancel
          </Text>
        </TouchableOpacity>
        <HSButton text={'Save'} width={'auto'} onPress={() => onSaveData()} />
      </View>

      <Modal visible={showCustomModal} transparent animationType='fade'>
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.4)',
            justifyContent: 'center',
            alignItems: 'center',
            padding: Constants.paddingLarge
          }}
        >
          <View
            style={{
              backgroundColor: theme.colors.background,
              borderRadius: 12,
              padding: Constants.paddingLarge,
              width: '100%'
            }}
          >
            <CustomTextModal
              title={'Other'}
              onAddSubPosition={handleAddCustomSymptom}
              customSubPosition=''
              onClose={() => {
                setShowCustomModal(false);
              }}
            />
          </View>
        </View>
      </Modal>
    </>
  );
};

export default HeadacheTracker;
