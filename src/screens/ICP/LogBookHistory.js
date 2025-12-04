// ModalComponent.js
import { useEffect, useState } from 'react';

import _ from 'lodash';
import { FlatList, Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Card, Divider, Icon, Text, useTheme } from 'react-native-paper';
import { useSelector } from 'react-redux';

import ICPMeasurement from './ICPMeasurement';
import StaticLineChart from '../../components/charts/StaticLineChart';
import HSIcon from '../../components/Icon';
import Loader from '../../components/Loader';
import constants from '../../helpers/Constants';
import dateUtils from '../../helpers/dateUtils';
import enums from '../../helpers/Enums';
import Enums from '../../helpers/Enums';
import hdpm from '../../helpers/hdpm';
import HSStyles from '../../helpers/Styles';
import utils from '../../helpers/Utils';
import apiService from '../../service/ApiService';

export default function LogBookHistory({ observationId, onClose, navigation }) {
  const theme = useTheme();
  const lookupData = useSelector((state) => state.UserReducer.lookupData);
  const icpUnit = useSelector((state) => state.ChartReducer.icpUnit);
  const deviceDetails = useSelector((state) => state.UserReducer.deviceDetails);

  const [history, setHistory] = useState(null);
  const [tickValues, setTickValues] = useState([]);

  const severityLevels = lookupData && _.filter(lookupData.codings, { type: enums.severityLevels });

  const format = Enums.displayTimeFormat[deviceDetails.timeFormat];
  const timezone = Enums.timezones[deviceDetails.timeZone];

  useEffect(() => {
    getLogbookHistoryDetails();
  }, []);

  const getLogbookHistoryDetails = async () => {
    const { data } = await apiService.getLogbookHistoryDetailsAsync(observationId);
    if (data) {
      setHistory(data);
      calculateTickValues(data);
    }
  };

  const calculateTickValues = (data) => {
    const { readings } = data;
    const tickValues = _.range(0, readings.length, constants.tickInterval);
    setTickValues(tickValues);
  };

  const renderHeader = () => {
    if (!history || history.length === 0) return null;
    const feeling =
      history && _.isNil(history.valueBoolean)
        ? null
        : history.valueBoolean === true
          ? require('../../assets/images/well.png')
          : require('../../assets/images/unWell.png');
    return (
      <>
        <View style={{ paddingHorizontal: constants.paddingSmall }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'flex-end',
              alignItems: 'center'
            }}
          >
            <Text variant='titleLarge'>{dateUtils.displayDateFormat(history.createdAt, deviceDetails.dateFormat, timezone)}</Text>
            {!_.isNil(history.valueBoolean) ? <Image source={feeling} style={{ marginLeft: constants.margin }} /> : null}
          </View>
          <Text variant='bodyMedium' style={{ color: theme.colors.textVariant, textAlign: 'right' }}>
            {dateUtils.displayTime(history.createdAt, format, timezone)}
          </Text>
          {history.valueInteger ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                flexWrap: 'nowrap',
                justifyContent: 'space-between'
              }}
            >
              <Text variant='bodySmall'>
                Valve Setting:
                <Text
                  variant='labelMedium'
                  style={{
                    paddingRight: constants.paddingLarge
                  }}
                >
                  {history.valueInteger}
                </Text>
              </Text>
              <Text
                numberOfLines={3}
                style={{
                  flexShrink: 1,
                  textAlign: 'right',
                  color: theme.colors.textVariant
                }}
                variant='bodyMedium'
              >
                {history.orgName}
              </Text>
            </View>
          ) : (
            <Text
              numberOfLines={3}
              style={{
                textAlign: 'right',
                color: theme.colors.textVariant
              }}
              variant='bodyMedium'
            >
              {history.orgName}
            </Text>
          )}
          {history.severity || !_.isEmpty(history.evidence) || history.note ? (
            <Divider style={{ marginVertical: constants.margin }} />
          ) : null}
          {history.severity || !_.isEmpty(history.evidence) ? renderSadFeelingsView() : null}
          {history.note ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingBottom: constants.padding
              }}
            >
              <Icon source={'chat'} size={20} color={theme.colors.disabled} />
              <Text
                variant='bodyMedium'
                style={{
                  color: theme.colors.disabled,
                  paddingLeft: constants.padding,
                  width: '94%'
                }}
              >
                {history.note}
              </Text>
            </View>
          ) : null}
        </View>
      </>
    );
  };

  const renderSadFeelingsView = () => {
    const severityColor = severityLevels && history.severity ? utils.getDisplayColorByCode(severityLevels, history.severity) : null;
    return (
      <View
        style={{
          flexDirection: 'row',
          paddingBottom: constants.padding,
          alignItems: 'center',
          flexWrap: 'wrap'
        }}
      >
        <Text variant='bodyMedium' style={{ alignItems: 'center' }}>
          Headache{' '}
        </Text>
        {history.severity ? (
          <View
            style={{
              borderColor: severityColor,
              borderWidth: 2,
              backgroundColor: theme.colors.onPrimary,
              borderRadius: 4
            }}
          >
            <Text
              style={{
                marginHorizontal: history.severity === '10' ? 4 : 8,
                color: theme.colors.text
              }}
              variant='bodyMedium'
            >
              {history.severity}
            </Text>
          </View>
        ) : null}
        {history.evidence ? <Text variant='bodyMedium'> {history.evidence.join(', ')}</Text> : null}
      </View>
    );
  };

  const renderBackButton = () => {
    return (
      <View style={[styles.modalItem, HSStyles(theme).flexRowCenter]}>
        <HSIcon name='angle-left' color={theme.colors.disabled} onPress={onClose} size={28} />
        <TouchableOpacity onPress={onClose}>
          <Text
            variant='labelLarge'
            style={{
              color: theme.colors.iconText,
              paddingLeft: constants.padding
            }}
          >
            Back
          </Text>
        </TouchableOpacity>
      </View>
    );
  };
  const renderIcpDetail = ({ item, index }) => {
    let sec = 0;

    // Convert comma-separated string to an array of numbers
    const chartData =
      item.valueSampledData && item.valueSampledData.data
        ? item.valueSampledData.data.split(',').map((value) => parseFloat(value.trim()))
        : [];

    // Transform data into time-ICP format
    const formattedChartData = chartData.map((icp) => {
      const json = { time: sec, icp };
      sec += 1; // Increment time step
      return json;
    });

    const calculatedICPValue = hdpm.convertUnit(item.valueQuantity.value, icpUnit);
    const calculatedMWAValue = hdpm.convertUnit(item.valueInteger, icpUnit);

    return (
      <Card
        style={{
          backgroundColor: theme.colors.onPrimary,
          marginBottom: constants.margin,
          marginHorizontal: constants.paddingSmall
        }}
      >
        <ICPMeasurement
          onClose={onClose}
          time={dateUtils.displayTime(item.valueDateTime, format, timezone)}
          meanICPValue={calculatedICPValue}
          mwaValue={calculatedMWAValue}
          chartData={formattedChartData} // Pass transformed data
          userPosition={item.valueCodeableConcept[0].coding.code}
          userSubPosition={
            item.valueCodeableConcept.length > 0 &&
            item.valueCodeableConcept[1] &&
            item.valueCodeableConcept[1].coding &&
            item.valueCodeableConcept[1].coding.code
              ? item.valueCodeableConcept[1].coding.code
              : null
          }
          index={index}
          showDeleteButton={false}
          showPositionButton={false}
          fromScreen={enums.fromScreen.history}
        />
      </Card>
    );
  };

  const renderFooterComponent = () => {
    const timeRange = utils.calculateDataPoints(constants.sliderValue[0.3]); //1 min
    return (
      <Card
        style={{
          backgroundColor: theme.colors.onPrimary,
          marginBottom: constants.marginLarge,
          borderRadius: 'none'
        }}
      >
        <View
          style={[
            HSStyles(theme).mainContainer,
            HSStyles(theme).borderBottom,
            {
              padding: constants.paddingSmall
            }
          ]}
        >
          <View style={HSStyles(theme).flexRowCenter}>
            <Text variant='labelSmall' style={{ paddingLeft: constants.padding }}>
              {'FULL WAVEFORM'}
            </Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate(constants.screen.staticChartScreen, { history: history })}>
            <HSIcon name={'maximize'} size={16} color={theme.colors.iconText} />
          </TouchableOpacity>
        </View>
        <View style={{ flex: 1, height: 400 }}>
          <StaticLineChart
            data={history.readings}
            positions={history.positions}
            viewPort={[0, timeRange]}
            icpTime={utils.calculateDataPoints(constants.ICPLength[0])}
            tickValues={tickValues}
          />
          <Text
            style={[
              HSStyles(theme).borderBottom,
              {
                padding: constants.padding,
                textAlign: 'center'
              }
            ]}
          >
            Time - seconds
          </Text>
        </View>
      </Card>
    );
  };

  const renderIcpView = () => {
    return _.isEmpty(history) ? (
      <View style={{ flex: 1 }}>
        <Loader />
      </View>
    ) : (
      <FlatList
        data={[...history.component].reverse()}
        renderItem={renderIcpDetail}
        keyExtractor={(item, index) => index.toString()}
        style={{
          paddingVertical: constants.marginLarge,
          marginBottom: constants.marginLarge
        }}
        ListFooterComponent={renderFooterComponent}
      />
    );
  };

  const renderView = () => {
    return (
      <>
        <Card style={{ borderRadius: 0, backgroundColor: theme.colors.onPrimary }}>
          {renderBackButton()}
          {renderHeader()}
        </Card>
        {renderIcpView()}
      </>
    );
  };

  return <>{renderView()}</>;
}

const styles = StyleSheet.create({
  modalItem: {
    paddingTop: constants.padding,
    paddingHorizontal: constants.paddingMedium
  }
});
