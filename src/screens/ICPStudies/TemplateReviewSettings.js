import { useEffect, useState } from 'react';

import _ from 'lodash';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import Dropdown from '../../components/Dropdown';
import HSButton from '../../components/HSButton';
import IcpStudyHeader from '../../components/IcpStudyHeader';
import Constants from '../../helpers/Constants';
import dateUtils from '../../helpers/dateUtils';
import Enums from '../../helpers/Enums';
import HSStyles from '../../helpers/Styles';
import { setHomeStudyIcpDetails } from '../../redux/Slice/ChartSlice';
import apiService from '../../service/ApiService';

export default function TemplateReviewSettings({ navigation, route }) {
  const { seletctedTemplateId } = route.params;
  const theme = useTheme();
  const dispatch = useDispatch();
  const [seletctedTemplate, setSelectedTemplate] = useState();
  const [icpStudyTemplateData, setIcpStudyTemplateData] = useState();
  const [isLoading, setIsLoading] = useState(false);
  const icpStudies = useSelector((state) => state.ChartReducer.icpStudies);
  const patientData = useSelector((state) => state.ChartReducer.patientData);
  const organization = useSelector((state) => state.UserReducer.organization);
  const deviceDetails = useSelector((state) => state.UserReducer.deviceDetails);
  const format = Enums.displayTimeFormat[deviceDetails.timeFormat];
  const timezone = Enums.timezones[deviceDetails.timeZone];

  useEffect(() => {
    let selectedId = seletctedTemplateId;
    if (seletctedTemplateId || seletctedTemplate) {
      if (seletctedTemplate) {
        const templateItem = _.find(icpStudies.templateList, { label: seletctedTemplate });
        selectedId = templateItem.value;
      }
      getIcpTemplateDetail(selectedId);
    }
  }, [seletctedTemplateId, seletctedTemplate]);

  const getIcpTemplateDetail = async (selectedId) => {
    const { data } = await apiService.getIcpTemplateDetailAsync(selectedId);
    if (data) {
      setIcpStudyTemplateData(data);
      const templateItem = _.find(icpStudies.templateList, { label: data.name });
      setSelectedTemplate(templateItem.label);
    }
  };

  const onPressEdit = () => {
    dispatch(
      setHomeStudyIcpDetails({
        icpType: icpStudyTemplateData.studyType,
        studyDuration: icpStudyTemplateData.studyDuration,
        icpLength: icpStudyTemplateData.measurementLength,
        scanFrequency: icpStudyTemplateData.scanFrequency,
        preSetStartTime: icpStudyTemplateData.preSetStartTime,
        numberofMeasurments: icpStudyTemplateData.totalMeasurements,
        symptomLog: icpStudyTemplateData.canLogSymptoms
      })
    );
    navigation.navigate(Constants.screen.icpStudyParameters);
  };

  const onPressOrderStudy = async () => {
    setIsLoading(true);
    const apiJson = {
      patientId: patientData._id,
      organizationId: organization.owner,
      studyType: icpStudyTemplateData.studyType,
      studyDuration: icpStudyTemplateData.studyDuration,
      measurementLength: icpStudyTemplateData.measurementLength,
      scanFrequency: icpStudyTemplateData.scanFrequency,
      preSetStartTime: icpStudyTemplateData.preSetStartTime,
      totalMeasurements: icpStudyTemplateData.totalMeasurements,
      canLogSymptoms: icpStudyTemplateData.canLogSymptoms
    };
    const { data } = await apiService.saveIcpStudyAsync(apiJson);
    if (data) {
      dispatch(setHomeStudyIcpDetails({ icpStudiesId: data }));
      navigation.navigate(Constants.screen.icpStudies);
      setIsLoading(false);
    }
  };

  const RenderTemplateView = ({ label, value }) => {
    return (
      <View style={[HSStyles(theme).flexRowCenter, { paddingBottom: Constants.paddingMedium }]}>
        <Text variant='bodyMedium' style={{ color: theme.colors.textVariant, paddingRight: Constants.padding }}>
          {label}
        </Text>
        <Text variant='labelLarge'>{value}</Text>
      </View>
    );
  };

  const renderBottoButtons = () => {
    return (
      <View style={styles.container}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={{ color: theme.colors.iconText }}>Back</Text>
        </TouchableOpacity>
        <View style={{ alignItems: 'flex-end', flex: 1 }}>
          <HSButton text={'Order Study'} width={'auto'} onPress={onPressOrderStudy} loading={isLoading} />
        </View>
      </View>
    );
  };

  const renderView = () => {
    return (
      <View style={{ padding: Constants.paddingMedium, flex: 1 }}>
        <Text variant='titleLarge' style={{ paddingBottom: Constants.paddingSmall }}>
          Review study settings
        </Text>
        <Text variant='bodyLarge'>Make edits as needed than click Order Study when ready.</Text>
        {icpStudies && icpStudies.templateList ? (
          <>
            <View style={{ paddingVertical: Constants.paddingLarge, alignItems: 'center' }}>
              <Dropdown
                options={icpStudies.templateList}
                selectedValue={seletctedTemplate}
                onValueChange={(value) => {
                  const templateItem = _.find(icpStudies.templateList, { label: value });
                  setSelectedTemplate(templateItem.label);
                }}
                width={'84%'}
              />
            </View>
            {icpStudyTemplateData ? (
              <View style={{ paddingVertical: Constants.paddingLarge }}>
                <RenderTemplateView label={'Type'} value={icpStudyTemplateData.studyType} />
                <RenderTemplateView
                  label={'Duration'}
                  value={`${icpStudyTemplateData.studyDuration[0].value} ${Constants.units[icpStudyTemplateData.studyDuration[0].unit]}`}
                />
                {icpStudyTemplateData.studyType === Enums.studyType.regularStudy ? (
                  <RenderTemplateView
                    label={'Data Density'}
                    value={`${icpStudyTemplateData.measurementLength[0].value} ${Constants.units[icpStudyTemplateData.measurementLength[0].unit]} every ${icpStudyTemplateData.scanFrequency.value} ${Constants.displayUnits[icpStudyTemplateData.scanFrequency.unit]} (x${icpStudyTemplateData.totalMeasurements})`}
                  />
                ) : icpStudyTemplateData.preStartTime ? (
                  <RenderTemplateView
                    label={'Start Time'}
                    value={dateUtils.displayDateTime(deviceDetails.dateFormat, format, icpStudyTemplateData.preStartTime, timezone)}
                  />
                ) : null}
                <RenderTemplateView label={'Symptoms and Notes'} value={icpStudyTemplateData.canLogSymptoms ? 'Log ON' : 'Log OFF'} />
              </View>
            ) : null}
            <TouchableOpacity style={{ paddingVertical: Constants.paddingMedium }} onPress={() => onPressEdit()}>
              <Text variant='labelLarge' style={{ color: theme.colors.iconText }}>
                Edit these settings
              </Text>
            </TouchableOpacity>
          </>
        ) : null}
        {renderBottoButtons()}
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
