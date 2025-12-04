import { useEffect, useState } from 'react';

import _ from 'lodash';
import { TouchableOpacity, View } from 'react-native';
import { Divider, Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import HSCard from '../../components/Card';
import HSButton from '../../components/HSButton';
import Constants from '../../helpers/Constants';
import HSStyles from '../../helpers/Styles';
import utils from '../../helpers/Utils';
import { setHomeStudyIcpDetails } from '../../redux/Slice/ChartSlice';

const RegularStudyParam = ({ navigation }) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const icpStudies = useSelector((state) => state.ChartReducer.icpStudies);
  const [selectedStudyDuration, setSelectedStudyDuration] = useState(Constants.regularStudyDuration[0]);
  const [selectedIcpLength, setSelectedIcpLength] = useState(Constants.icpMeasurementLength[3]);
  const [selectedDataDensity, setSelectedDataDensity] = useState({});

  useEffect(() => {
    if (icpStudies && !_.isEmpty(icpStudies.studyDuration) && !_.isEmpty(icpStudies.icpLength)) {
      setSelectedStudyDuration(icpStudies.studyDuration);
      setSelectedIcpLength(icpStudies.icpLength);
    }
  }, []);

  useEffect(() => {
    if (!_.isEmpty(selectedStudyDuration) && !_.isEmpty(selectedIcpLength)) {
      const { scanFrequency, numberofMeasurments } = utils.calculateScanSettings(
        selectedStudyDuration[0].value,
        selectedIcpLength[0].value,
        selectedIcpLength[0].unit
      );
      setSelectedDataDensity({
        scanFrequency,
        numberofMeasurments
      });
    }
  }, [selectedStudyDuration, selectedIcpLength]);

  const onSetIcpLength = (icpLength) => {
    setSelectedIcpLength(icpLength);
    const { scanFrequency, numberofMeasurments } = utils.calculateScanSettings(
      selectedStudyDuration[0].value,
      icpLength[0].value,
      icpLength[0].unit
    );
    setSelectedDataDensity({
      scanFrequency,
      numberofMeasurments
    });
  };

  const onNextClick = () => {
    dispatch(
      setHomeStudyIcpDetails({
        studyDuration: selectedStudyDuration,
        icpLength: selectedIcpLength,
        scanFrequency: {
          value: selectedDataDensity.scanFrequency,
          unit: 'minutes',
          code: 'mins'
        },
        numberofMeasurments: selectedDataDensity.numberofMeasurments
      })
    );
    navigation.navigate(Constants.screen.icpStudyConfirmation);
  };

  const renderBottomButtons = () => {
    return (
      <>
        <Divider />
        <View
          style={[
            HSStyles(theme).mainContainer,
            {
              padding: Constants.paddingMedium
            }
          ]}
        >
          <TouchableOpacity style={{ paddingLeft: Constants.paddingMedium }}>
            <Text variant='bodyMedium' style={{ color: theme.colors.iconText }}>
              More options
            </Text>
          </TouchableOpacity>
          <View>
            <HSButton text={'Next'} width={'auto'} onPress={() => onNextClick()} />
          </View>
        </View>
      </>
    );
  };

  const renderDataDensity = () => {
    return (
      <>
        <Divider />
        <View style={{ paddingHorizontal: Constants.padding, paddingVertical: Constants.paddingLarge }}>
          <Text variant='labelMedium'>Data Density</Text>
          <View
            style={{
              paddingHorizontal: Constants.paddingLarge
            }}
          >
            <View>
              <Text
                variant='bodyMedium'
                style={{
                  color: theme.colors.textVariant,
                  paddingTop: Constants.paddingLarge
                }}
              >
                ICP Measurement Length
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {Constants.icpMeasurementLength.map((icpLength) => (
                  <TouchableOpacity
                    key={icpLength[0].value}
                    onPress={() => {
                      onSetIcpLength(icpLength);
                    }}
                    style={{
                      borderWidth: 2,
                      backgroundColor: _.isEqual(selectedIcpLength, icpLength)
                        ? theme.colors.secondaryButtonBackground
                        : theme.colors.onPrimary,
                      borderRadius: 4,
                      borderColor: _.isEqual(selectedIcpLength, icpLength) ? theme.colors.primary : theme.colors.outlineVariant,
                      marginVertical: Constants.margin,
                      marginRight: Constants.margin
                    }}
                  >
                    <Text
                      style={{
                        marginHorizontal: Constants.margin,
                        marginVertical: 4,
                        color: _.isEqual(selectedIcpLength, icpLength) ? theme.colors.text : theme.colors.textVariant
                      }}
                    >
                      {icpLength[0].display}
                    </Text>
                  </TouchableOpacity>
                ))}
                <View
                  style={{
                    borderWidth: 2,
                    backgroundColor: theme.colors.onPrimary,
                    borderRadius: 4,
                    borderColor: theme.colors.outlineVariant,
                    marginVertical: Constants.margin,
                    marginRight: Constants.margin
                  }}
                >
                  <Text
                    style={{
                      marginHorizontal: Constants.margin,
                      marginVertical: 4,
                      color: theme.colors.textVariant
                    }}
                  >
                    other
                  </Text>
                </View>
              </View>
            </View>
            {selectedDataDensity ? (
              <>
                <View>
                  <Text
                    variant='bodyMedium'
                    style={{
                      color: theme.colors.textVariant,
                      paddingTop: Constants.paddingMedium
                    }}
                  >
                    Scan Frequency
                  </Text>
                  <Text variant='titleSmall'>Every {selectedDataDensity.scanFrequency} minutes</Text>
                </View>
                <View style={{ paddingTop: Constants.paddingMedium }}>
                  <Text
                    variant='bodyMedium'
                    style={{
                      color: theme.colors.textVariant
                    }}
                  >
                    Number of measurements
                  </Text>
                  <Text variant='labelLarge'>{selectedDataDensity.numberofMeasurments} spot scans</Text>
                </View>
              </>
            ) : null}
          </View>
        </View>
      </>
    );
  };

  return (
    <HSCard customStyle={{ borderWidth: 2, borderColor: theme.colors.disabled }} padding={0}>
      <View style={{ padding: Constants.paddingLarge, marginLeft: Constants.marginLarge }}>
        <Text variant='titleLarge' style={{ paddingBottom: Constants.padding }}>
          Set study parameters
        </Text>
        <Text variant='bodyMedium'>The sensor has limited storage. Data is distributed evenly across the study.</Text>
      </View>
      <Divider />
      <View>
        <View style={{ padding: Constants.padding }}>
          <Text variant='labelMedium'>Study Duration</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {Constants.regularStudyDuration.map((duration) => {
              return (
                <TouchableOpacity
                  key={duration[0].value}
                  onPress={() => {
                    setSelectedStudyDuration(duration);
                  }}
                  style={{
                    borderWidth: 2,
                    backgroundColor: _.isEqual(selectedStudyDuration, duration)
                      ? theme.colors.secondaryButtonBackground
                      : theme.colors.onPrimary,
                    borderRadius: 4,
                    borderColor: _.isEqual(selectedStudyDuration, duration) ? theme.colors.primary : theme.colors.outlineVariant,
                    margin: Constants.marginLarge
                  }}
                >
                  <Text
                    style={{
                      marginHorizontal: Constants.margin,
                      marginVertical: 4,
                      color: _.isEqual(selectedStudyDuration, duration) ? theme.colors.text : theme.colors.textVariant
                    }}
                  >
                    {duration[0].display}
                  </Text>
                </TouchableOpacity>
              );
            })}
            <View
              style={{
                borderWidth: 2,
                backgroundColor: theme.colors.onPrimary,
                borderRadius: 4,
                borderColor: theme.colors.outlineVariant,
                marginVertical: Constants.marginLarge
              }}
            >
              <Text
                style={{
                  marginHorizontal: Constants.margin,
                  marginVertical: 4,
                  color: theme.colors.textVariant
                }}
              >
                HH:MM
              </Text>
            </View>
          </View>
        </View>
        {renderDataDensity()}
        {renderBottomButtons()}
      </View>
    </HSCard>
  );
};

export default RegularStudyParam;
