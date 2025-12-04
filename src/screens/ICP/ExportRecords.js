import { useState } from 'react';

import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Icon, RadioButton, SegmentedButtons, Text, useTheme } from 'react-native-paper';
import { useSelector } from 'react-redux';

import DatePicker from '../../components/DatePicker';
import HSButton from '../../components/HSButton';
import HSIcon from '../../components/Icon';
import Constants from '../../helpers/Constants';
import dateUtils from '../../helpers/dateUtils';
import Enums from '../../helpers/Enums';
import HSStyles from '../../helpers/Styles';

const ExportRecords = ({ screen, onClose, onCloseModal }) => {
  const theme = useTheme();
  const [selectedFormat, setSelectedFormat] = useState('PDF');
  const [selectedLogbookOpt, setSelectedLogbookOpt] = useState(Enums.logbookOptions.fullHistory);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const deviceDetails = useSelector((state) => state.UserReducer.deviceDetails);
  const authDetails = useSelector((state) => state.UserReducer.authDetails);
  const practitionerName = authDetails && authDetails.practitioner && authDetails.practitioner.name ? authDetails.practitioner.name : '';
  const practitionerEmail = authDetails && authDetails.practitioner && authDetails.practitioner.email ? authDetails.practitioner.email : '';
  const timezone = Enums.timezones[deviceDetails.timeZone];

  return (
    <>
      <View style={{ flex: 1, padding: Constants.paddingLarge }}>
        <TouchableOpacity onPress={onCloseModal} style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
          <Icon source='close' color={theme.colors.disabled} size={24} />
        </TouchableOpacity>
        <Text variant='titleLarge' style={{ paddingBottom: Constants.paddingLarge }}>
          {screen === 'LogBook' ? 'Export Logbook' : 'Export ICP Study'}
        </Text>
        <View
          style={{
            paddingVertical: Constants.padding,
            paddingTop: Constants.paddingLarge
          }}
        >
          <Text
            variant='labelLarge'
            style={{
              color: theme.colors.textVariant,
              paddingBottom: Constants.paddingLarge
            }}
          >
            File format
          </Text>

          <View
            style={{
              width: '40%',
              paddingBottom: Constants.paddingLarge
            }}
          >
            <SegmentedButtons
              value={selectedFormat}
              onValueChange={setSelectedFormat}
              buttons={[
                {
                  value: 'PDF',
                  label: 'PDF',
                  labelStyle: {
                    fontWeight: '650',
                    color: selectedFormat === 'PDF' ? theme.colors.outlineVariant : theme.colors.lightVariant
                  },
                  style: [
                    selectedFormat === 'PDF' ? styles(theme).selected : styles(theme).unselected,
                    {
                      transform: [{ scaleY: selectedFormat === 'PDF' ? 1.3 : 1.2 }]
                    }
                  ]
                },
                {
                  value: 'CSV',
                  label: 'CSV',
                  labelStyle: {
                    fontWeight: '650',
                    color: selectedFormat === 'CSV' ? theme.colors.outlineVariant : theme.colors.lightVariant
                  },
                  style: [
                    selectedFormat === 'CSV' ? styles(theme).selected : styles(theme).unselected,
                    {
                      transform: [{ scaleY: selectedFormat === 'CSV' ? 1.3 : 1.1 }]
                    }
                  ]
                }
              ]}
              density='small'
            />
          </View>
        </View>

        {screen === 'LogBook' && (
          <View
            style={{
              paddingVertical: Constants.padding,
              paddingTop: Constants.paddingLarge
            }}
          >
            <Text variant='labelLarge' style={{ color: theme.colors.textVariant }}>
              Date Range
            </Text>
            <RadioButton.Group onValueChange={setSelectedLogbookOpt} value={selectedLogbookOpt}>
              <View style={{ flexDirection: 'row', justifyContent: 'flex-start', paddingBottom: Constants.paddingLarge }}>
                <View style={HSStyles(theme).flexRowCenter}>
                  <RadioButton.Android value={Enums.logbookOptions.dateRange} color={theme.colors.primary} />
                  <Text variant='bodyMedium'>Select date range</Text>
                </View>

                <View style={[HSStyles(theme).flexRowCenter, { paddingLeft: Constants.paddingExtraLarge }]}>
                  <RadioButton.Android value={Enums.logbookOptions.fullHistory} color={theme.colors.primary} />
                  <Text variant='bodyMedium'>Full history</Text>
                </View>
              </View>
            </RadioButton.Group>

            {selectedLogbookOpt === Enums.logbookOptions.dateRange && (
              <View style={{ flexDirection: 'column', gap: Constants.padding, paddingBottom: Constants.paddingExtraLarge }}>
                <View style={HSStyles(theme).flexRowCenter}>
                  <Text variant='labelLarge' style={{ color: theme.colors.textVariant, paddingRight: Constants.paddingLarge }}>
                    from
                  </Text>
                  <TouchableOpacity
                    onPress={() => setShowStartDatePicker(true)}
                    style={[
                      HSStyles(theme).flexRowCenter,
                      {
                        borderColor: theme.colors.outlineVariant,
                        borderRadius: 4,
                        padding: Constants.paddingSmall,
                        borderWidth: 1,
                        width: 195
                      }
                    ]}
                  >
                    <HSIcon
                      name='calendar-day'
                      size={24}
                      color={theme.colors.textVariant}
                      style={{ marginRight: Constants.marginMedium }}
                    />
                    <Text style={{ fontSize: 16 }}>
                      {startDate ? dateUtils.displayDateFormat(startDate, deviceDetails.dateFormat, timezone) : 'Select start date'}
                    </Text>
                    {showStartDatePicker && (
                      <DatePicker
                        mode='date'
                        display='spinner'
                        date={startDate || new Date()}
                        onConfirm={(date) => {
                          setStartDate(date);
                          setShowStartDatePicker(false);
                        }}
                        onCancel={() => setShowStartDatePicker(false)}
                      />
                    )}
                  </TouchableOpacity>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text variant='labelLarge' style={{ color: theme.colors.textVariant, paddingRight: Constants.paddingExtraLarge }}>
                    to
                  </Text>
                  <TouchableOpacity
                    onPress={() => setShowEndDatePicker(true)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      borderColor: theme.colors.outlineVariant,
                      borderRadius: 4,
                      padding: Constants.paddingSmall,
                      borderWidth: 1,
                      width: 195
                    }}
                  >
                    <HSIcon
                      name='calendar-day'
                      size={24}
                      color={theme.colors.textVariant}
                      style={{ marginRight: Constants.marginMedium }}
                    />
                    <Text style={{ fontSize: 16 }}>
                      {endDate ? dateUtils.displayDateFormat(endDate, deviceDetails.dateFormat, timezone) : 'Select end date'}
                    </Text>
                    {showEndDatePicker && (
                      <DatePicker
                        mode='date'
                        display='spinner'
                        date={endDate || new Date()}
                        onConfirm={(date) => {
                          setEndDate(date);
                          setShowEndDatePicker(false);
                        }}
                        onCancel={() => setShowEndDatePicker(false)}
                      />
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}

            <Text variant='labelLarge' style={{ color: theme.colors.text }}>
              The file will be sent by email to {practitionerName} ({practitionerEmail})
            </Text>
          </View>
        )}

        {screen === 'ICPStudyDetail' && (
          <View>
            <Text
              variant='labelLarge'
              style={{
                paddingTop: Constants.paddingLarge,
                paddingBottom: Constants.padding
              }}
            >
              Email to:
            </Text>

            <View style={[HSStyles(theme).mainContainer, { paddingBottom: Constants.padding }]}>
              <Text variant='titleLarge' style={{ paddingTop: Constants.padding }}>
                {practitionerName}
              </Text>
            </View>
            <Text
              variant='labelLarge'
              style={{
                color: theme.colors.disabled,
                paddingBottom: 150
              }}
            >
              {practitionerEmail}
            </Text>
          </View>
        )}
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
        <TouchableOpacity onPress={onCloseModal}>
          <Text variant='bodyMedium' style={{ color: theme.colors.iconText }}>
            Cancel
          </Text>
        </TouchableOpacity>

        <HSButton
          text={screen === 'LogBook' ? 'Export Logbook' : 'Export ICP Study'}
          width={'auto'}
          onPress={onClose}
          disabled={selectedLogbookOpt === Enums.logbookOptions.dateRange && (!startDate || !endDate)}
        />
      </View>
    </>
  );
};

const styles = (theme) =>
  StyleSheet.create({
    selected: {
      backgroundColor: theme.colors.lightVariant,
      borderRadius: 8,
      borderColor: 'white',
      borderWidth: 2,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84
    },
    unselected: {
      backgroundColor: theme.colors.outlineVariant,
      borderRadius: 8,
      borderWidth: 0
    }
  });

export default ExportRecords;
