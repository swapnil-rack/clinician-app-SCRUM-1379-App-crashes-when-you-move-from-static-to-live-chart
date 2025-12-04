import { useEffect, useState } from 'react';

import { Image, TouchableOpacity, View } from 'react-native';
import { Divider, Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import HSCard from '../../components/Card';
import HSButton from '../../components/HSButton';
import IcpStudyHeader from '../../components/IcpStudyHeader';
import Constants from '../../helpers/Constants';
import Enums from '../../helpers/Enums';
import HSStyles from '../../helpers/Styles';
import { setHomeStudyIcpDetails } from '../../redux/Slice/ChartSlice';

export default function ICPStudyConfirmation({ navigation }) {
  const theme = useTheme();
  const dispatch = useDispatch();
  const icpStudies = useSelector((state) => state.ChartReducer.icpStudies);
  const [isSymptomLog, setSymptomLog] = useState(true);

  useEffect(() => {
    if (icpStudies && icpStudies.symptomLog != null) {
      setSymptomLog(icpStudies.symptomLog);
    } else {
      setSymptomLog(true);
    }
  }, [icpStudies && icpStudies.symptomLog]);

  const onNextClick = () => {
    dispatch(
      setHomeStudyIcpDetails({
        symptomLog: isSymptomLog
      })
    );
    navigation.navigate(Constants.screen.reviewStudySettings);
  };

  const renderConfirmationView = () => {
    return (
      <HSCard customStyle={{ borderWidth: 2, borderColor: theme.colors.disabled }} padding={0}>
        <View style={{ padding: Constants.paddingLarge, marginLeft: Constants.marginLarge }}>
          <Text variant='titleLarge' style={{ paddingBottom: Constants.padding }}>
            Should patient log symptoms during study?
          </Text>
        </View>
        <View style={{ alignItems: 'center' }}>
          <Image source={require('../../assets/images/illustration.png')} />
        </View>
        <Divider />
        <View style={[HSStyles(theme).mainContainer, { paddingHorizontal: Constants.padding, paddingTop: Constants.paddingSmall }]}>
          <View style={{ width: '50%' }}>
            <Text variant='labelMedium'>Symptom log</Text>
            <View style={{ padding: Constants.padding }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingLeft: Constants.paddingLarge }}>
                {Constants.symptomLog.map((log) => (
                  <TouchableOpacity
                    key={log.value}
                    onPress={() => setSymptomLog(log.value)}
                    style={{
                      borderWidth: 2,
                      backgroundColor: isSymptomLog === log.value ? theme.colors.secondaryButtonBackground : theme.colors.onPrimary,
                      borderRadius: 4,
                      borderColor: isSymptomLog === log.value ? theme.colors.primary : theme.colors.outlineVariant,
                      marginVertical: Constants.margin,
                      marginRight: Constants.margin
                    }}
                  >
                    <Text
                      style={{
                        marginHorizontal: Constants.margin,
                        marginVertical: 4,
                        color: isSymptomLog === log.value ? theme.colors.text : theme.colors.textVariant
                      }}
                    >
                      {log.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
          <View style={{ width: '50%' }}>
            {isSymptomLog ? (
              <Text>Patient can log notes and symptoms at any time during the study.</Text>
            ) : (
              <Text numberOfLines={4}>Symptom Log + Notes will be disabled on the ICP Study App.</Text>
            )}
          </View>
        </View>
        <Divider />
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', padding: Constants.paddingMedium }}>
          <HSButton text={'Next'} width={'auto'} onPress={onNextClick} />
        </View>
      </HSCard>
    );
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

  const renderView = () => {
    return (
      <View style={{ padding: Constants.paddingMedium, flex: 1 }}>
        <Text variant='labelSmall' style={[HSStyles(theme).labelTextColor, { paddingBottom: Constants.padding }]}>
          NEW ICP STUDY
        </Text>
        {icpStudies && icpStudies.icpType ? (
          <>
            <HSCard customStyle={{ borderWidth: 1, borderColor: theme.colors.disabled, marginBottom: Constants.marginLarge }}>
              <TouchableOpacity onPress={() => navigation.navigate(Constants.screen.icpStudyType)}>
                <RenderRowView label={'Study Type'} value={icpStudies.icpType} />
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
          </>
        ) : null}
        {renderConfirmationView()}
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
