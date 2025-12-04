import { useState } from 'react';

import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Divider, Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import TemplateModal from './TemplateModal';
import HSCard from '../../components/Card';
import HSButton from '../../components/HSButton';
import HSModal from '../../components/HSModal';
import IcpStudyHeader from '../../components/IcpStudyHeader';
import Constants from '../../helpers/Constants';
import Enums from '../../helpers/Enums';
import HSStyles from '../../helpers/Styles';
import { clearHomeStudyIcpDetails, setHomeStudyIcpDetails } from '../../redux/Slice/ChartSlice';
import apiService from '../../service/ApiService';

export default function ReviewStudySettings({ navigation }) {
  const theme = useTheme();
  const dispatch = useDispatch();
  const icpStudies = useSelector((state) => state.ChartReducer.icpStudies);
  const organization = useSelector((state) => state.UserReducer.organization);
  const patientData = useSelector((state) => state.ChartReducer.patientData);
  const [isTemplateModalVisible, setTemplateModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const onClickNext = async () => {
    setIsLoading(true);
    const apiJson = {
      patientId: patientData._id,
      organizationId: organization.owner,
      studyType: icpStudies.icpType,
      studyDuration: icpStudies.studyDuration,
      measurementLength: icpStudies.icpLength,
      scanFrequency: icpStudies.scanFrequency,
      totalMeasurements: icpStudies.numberofMeasurments,
      canLogSymptoms: icpStudies.symptomLog,
      preStartTime: icpStudies.preSetStartTime
    };
    const { data } = await apiService.saveIcpStudyAsync(apiJson);
    if (data) {
      dispatch(setHomeStudyIcpDetails({ icpStudiesId: data }));
      dispatch(clearHomeStudyIcpDetails());
      navigation.navigate(Constants.screen.icpStudies);
      setIsLoading(false);
    }
  };

  const RenderRowView = ({ label, value, paddingVertical = 0 }) => {
    return (
      <View style={[HSStyles(theme).mainContainer, { paddingHorizontal: Constants.paddingSmall, paddingVertical: paddingVertical }]}>
        <Text variant='bodyMedium' style={{ color: theme.colors.textVariant }}>
          {label}
        </Text>
        <Text variant='titleSmall'>{value}</Text>
      </View>
    );
  };

  const handleCancelTemplate = async () => {
    const { data } = await apiService.deleteHomeStudyTemplateAsync(icpStudies.icpStudiesId);
    if (data) {
      dispatch(
        setHomeStudyIcpDetails({
          ...icpStudies,
          templateName: null,
          icpStudiesId: null
        })
      );
    }
  };

  const renderTemplateView = () => {
    return icpStudies && icpStudies.templateName ? (
      <View style={[HSStyles(theme).flexRowCenter, { paddingVertical: Constants.paddingMedium }]}>
        <Text style={{ paddingRight: Constants.paddingLarge }}>Saved as template</Text>
        <TouchableOpacity onPress={handleCancelTemplate}>
          <Text variant='labelLarge' style={{ color: theme.colors.iconText }}>
            Cancel template
          </Text>
        </TouchableOpacity>
      </View>
    ) : (
      <TouchableOpacity style={{ paddingVertical: Constants.paddingMedium }} onPress={() => setTemplateModalVisible(true)}>
        <Text variant='labelLarge' style={{ color: theme.colors.iconText }}>
          Save as template
        </Text>
      </TouchableOpacity>
    );
  };

  const renderBottomButtons = () => {
    return (
      <View style={styles.container}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={{ color: theme.colors.iconText }}>Back</Text>
        </TouchableOpacity>
        <View style={{ alignItems: 'flex-end', flex: 1 }}>
          <HSButton text={'Next'} width={'auto'} onPress={() => onClickNext()} loading={isLoading} />
        </View>
      </View>
    );
  };

  const renderView = () => {
    return (
      <View style={{ padding: Constants.paddingMedium, flex: 1 }}>
        <Text variant='titleLarge' style={{ paddingBottom: Constants.paddingLarge }}>
          Review study settings
        </Text>
        {icpStudies && icpStudies.icpType ? (
          <>
            <HSCard customStyle={{ borderWidth: 1, borderColor: theme.colors.disabled, marginBottom: Constants.marginLarge }} padding={0}>
              <TouchableOpacity onPress={() => navigation.navigate(Constants.screen.icpStudyType)}>
                <RenderRowView label={'Study Type'} value={icpStudies.icpType} paddingVertical={Constants.padding} />
              </TouchableOpacity>
            </HSCard>
            {icpStudies.studyDuration && (
              <HSCard customStyle={{ borderWidth: 1, borderColor: theme.colors.disabled, marginBottom: Constants.marginLarge }} padding={0}>
                <TouchableOpacity onPress={() => navigation.navigate(Constants.screen.icpStudyParameters)}>
                  <RenderRowView
                    label={'Study Duration'}
                    value={`${icpStudies.studyDuration[0].value} ${Constants.units[icpStudies.studyDuration[0].unit]}`}
                    paddingVertical={Constants.padding}
                  />
                  {icpStudies.icpType === Enums.studyType.regularStudy ? (
                    <>
                      <Divider />
                      <View style={{ paddingVertical: Constants.paddingMedium }}>
                        <RenderRowView
                          label={'Data Density'}
                          value={`${icpStudies.icpLength[0].value} ${Constants.units[icpStudies.icpLength[0].unit]} every ${icpStudies.scanFrequency.value} ${Constants.displayUnits[icpStudies.scanFrequency.unit]}`}
                        />
                        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: Constants.paddingLarge }}>
                          <Text variant='titleSmall'>(x{icpStudies.numberofMeasurments})</Text>
                        </View>
                      </View>
                    </>
                  ) : null}
                </TouchableOpacity>
              </HSCard>
            )}
            <HSCard customStyle={{ borderWidth: 1, borderColor: theme.colors.disabled, marginBottom: Constants.marginLarge }} padding={0}>
              <TouchableOpacity onPress={() => navigation.navigate(Constants.screen.icpStudyConfirmation)}>
                <RenderRowView label={'Symptom and Notes'} value={icpStudies.symptomLog ? 'Log ON' : 'Log OFF'} paddingVertical={Constants.padding} />
              </TouchableOpacity>
            </HSCard>
          </>
        ) : null}
        {renderTemplateView()}
        {renderBottomButtons()}
        {isTemplateModalVisible && (
          <View>
            <HSModal isModalVisible={isTemplateModalVisible} onClose={() => setTemplateModalVisible(false)} isBorder={true}>
              <View>
                <TemplateModal onClose={() => setTemplateModalVisible(false)} />
              </View>
            </HSModal>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={HSStyles(theme).container}>
      <IcpStudyHeader navigation={navigation} />
      {renderView()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    flexDirection: 'row',
    padding: Constants.paddingLarge,
    borderTopColor: 'rgba(0,0,0,0.2)',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flex: 1
  }
});
