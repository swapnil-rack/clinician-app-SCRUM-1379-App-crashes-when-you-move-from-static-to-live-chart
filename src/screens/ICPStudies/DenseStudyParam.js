import { useEffect, useState } from 'react';

import _ from 'lodash';
import { TouchableOpacity, View } from 'react-native';
import { Divider, Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import HSCard from '../../components/Card';
import DatePicker from '../../components/DatePicker';
import HSButton from '../../components/HSButton';
import HSIcon from '../../components/Icon';
import Constants from '../../helpers/Constants';
import dateUtils from '../../helpers/dateUtils';
import Enums from '../../helpers/Enums';
import HSStyles from '../../helpers/Styles';
import { setHomeStudyIcpDetails } from '../../redux/Slice/ChartSlice';

const DenseStudyParam = ({ navigation }) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const icpStudies = useSelector((state) => state.ChartReducer.icpStudies);
  const deviceDetails = useSelector((state) => state.UserReducer.deviceDetails);
  const [selectedStudyDuration, setSelectedStudyDuration] = useState(Constants.denseStudyDuration[0]);
  const [isPresetSelected, setIsPresetSelected] = useState(false);
  const [selectedTime, setSelectedTime] = useState(null);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const format = Enums.displayTimeFormat[deviceDetails.timeFormat];
  const timezone = Enums.timezones[deviceDetails.timeZone];

  useEffect(() => {
    if (icpStudies && icpStudies.studyDuration && icpStudies.preSetStartTime) {
      setSelectedStudyDuration(icpStudies.studyDuration);
      setSelectedTime(icpStudies.preSetStartTime);
      setIsPresetSelected(true);
    }
  }, []);

  const handleTimeChange = (date) => {
    setShowTimePicker(false);
    if (date instanceof Date && !isNaN(date)) {
      setSelectedTime(date);
    }
  };

  const onNextClick = () => {
    dispatch(
      setHomeStudyIcpDetails({
        studyDuration: selectedStudyDuration,
        icpLength: Constants.icpMeasurementLength[3],
        preSetStartTime: selectedTime
      })
    );
    navigation.navigate(Constants.screen.icpStudyConfirmation);
  };

  const renderTimePickerBox = () => {
    return (
      <TouchableOpacity
        onPress={() => setShowTimePicker(true)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          borderWidth: 1,
          borderColor: theme.colors.outlineVariant,
          borderRadius: 4,
          padding: Constants.paddingMedium,
          marginTop: Constants.marginMedium,
          width: 195
        }}
      >
        <HSIcon name='clock' size={24} color={theme.colors.textVariant} style={{ marginRight: Constants.marginMedium }} />
        <Text
          style={{
            color: selectedTime ? theme.colors.text : theme.colors.placeholder,
            fontSize: 16
          }}
        >
          {selectedTime ? dateUtils.displayTime(selectedTime, format, timezone) : 'Select start time'}
        </Text>
        {showTimePicker && (
          <DatePicker
            mode='time'
            display='spinner'
            date={selectedTime || new Date()}
            onConfirm={handleTimeChange}
            onCancel={() => setShowTimePicker(false)}
            is24Hour={deviceDetails.timeFormat === '12-Hour-Format' ? false : true}
          />
        )}
      </TouchableOpacity>
    );
  };

  const renderStartTime = () => {
    return (
      <>
        <Divider />
        <View style={[HSStyles(theme).mainContainer, { padding: Constants.paddingMedium }]}>
          {isPresetSelected ? (
            <View style={{ flexDirection: 'column' }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%' }}>
                <Text variant='titleSmall'>Pre-Set Start Time</Text>
                <TouchableOpacity
                  onPress={() => {
                    setIsPresetSelected(false);
                    setSelectedTime(null);
                  }}
                >
                  <Text variant='labelLarge' style={{ color: theme.colors.iconText }}>
                    Cancel
                  </Text>
                </TouchableOpacity>
              </View>
              <View
                style={{
                  color: theme.colors.textVariant,
                  paddingLeft: Constants.paddingMedium
                }}
              >
                {renderTimePickerBox()}
              </View>

              <Text
                variant='bodyLarge'
                style={{
                  color: theme.colors.textVariant,
                  marginTop: Constants.paddingSmall,
                  paddingLeft: Constants.paddingMedium
                }}
              >
                Note: being idle requires power from the implant (keeping track of time) so the further in the future the start time is, the
                less storage capacity is available for the study itself.
              </Text>
            </View>
          ) : (
            <TouchableOpacity style={{ paddingLeft: Constants.paddingMedium }} onPress={() => setIsPresetSelected(true)}>
              <Text variant='labelLarge' style={{ color: theme.colors.iconText }}>
                Pre-set start time (optional)
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </>
    );
  };

  const renderBottomButtons = () => {
    return (
      <>
        <Divider />
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', padding: Constants.paddingMedium }}>
          <HSButton text={'Next'} width={'auto'} onPress={() => onNextClick()} />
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
      </View>
      <Divider />
      <View>
        <View style={{ padding: Constants.padding }}>
          <Text variant='labelMedium'>Study Duration</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {Constants.denseStudyDuration.map((duration) => (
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
            ))}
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
        {renderStartTime()}
        {renderBottomButtons()}
      </View>
    </HSCard>
  );
};

export default DenseStudyParam;
