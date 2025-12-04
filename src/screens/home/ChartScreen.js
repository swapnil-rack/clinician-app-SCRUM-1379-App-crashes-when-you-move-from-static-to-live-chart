import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useFocusEffect } from '@react-navigation/native';
import { Canvas, Path } from '@shopify/react-native-skia';
import _ from 'lodash';
import { BackHandler, Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import Arrow from '../../assets/images/arrow.svg';
import Subtract from '../../assets/images/Subtract.svg';
import AnimatedLoader from '../../components/AnimatedLoader';
import LineChart from '../../components/charts/LineChart';
import Slider from '../../components/CustomSlider';
import HSBottomSheetModal from '../../components/HSBottomSheetModal';
import HSIcon from '../../components/Icon';
import ImageButton from '../../components/ImageButton';
import Loader from '../../components/Loader';
import PickerModel from '../../components/PickerModel';
import TimeBar from '../../components/TimeBar';
import chartUtils from '../../helpers/ChartUtils';
import Constants from '../../helpers/Constants';
import dateUtils from '../../helpers/dateUtils';
import enums from '../../helpers/Enums';
import hdpm from '../../helpers/hdpm';
import utils from '../../helpers/Utils';
import { setICPUnit, updateIcpData } from '../../redux/Slice/ChartSlice';
import { setAuthenticate } from '../../redux/Slice/UserSlice';
import ICPMeasurement from '../ICP/ICPMeasurement';

function ChartScreen() {
  const dispatch = useDispatch();
  const theme = useTheme();
  const icpLogs = useRef({});
  const lineChartRef = useRef(null);

  const authDetails = useSelector((state) => state.UserReducer.authDetails);
  const icpUnit = useSelector((state) => state.ChartReducer.icpUnit);
  const bleHeaderData = useSelector((state) => state.ChartReducer.bleHeaderData);
  const chartData = useSelector((state) => state.ChartReducer.chartData);
  const logBookData = useSelector((state) => state.ChartReducer.logBookData);
  const patientData = useSelector((state) => state.ChartReducer.patientData);
  const menuStatus = useSelector((state) => state.UserReducer.menuStatus);

  const defaultValue = 0; // defaultValue: slider initial index/value mapping for the ICP averaging slider

  const [icpModalVisible, setIcpModalVisible] = useState(false);

  const [slideValue, setSlideValue] = useState(defaultValue); // This useState is used to track the slideValue changes, defaultValue is given as 0.
  const [icpLength, setIcpLength] = useState(Constants.ICPLength[0]); // This useState is used to track the icpLength changes, defaultValue is given as 10 seconds.

  const [averageOverWidth, setAverageOverWidth] = useState(0); // averageOverWidth: pixel width used to render the 'Average over' overlay on the chart(Green area annotation).
  const [chartMode, setChartMode] = useState(enums.chartMode.live);
  const [staticChartData, setStaticChartData] = useState([]); // staticChartData: full data set used when in static chart mode.
  const [isLoading, setIsLoading] = useState(true);
  const [isVisibleTooltip, setVisibleTooltip] = useState(false);
  const [staticChartTime, setStaticChartTime] = useState(new Date()); // staticChartTime: end time used to compute viewport in static chart mode.
  const [timeBarData, setTimeBarData] = useState([]); // timeBarData: data used by the TimeBar component to render the compact time overview.
  const [resetTimeBar, setResetTimeBar] = useState(false); // resetTimeBar: used to reset the TimeBar component when chartMode changes.
  const [icpOrientation, setICPOrientation] = useState(enums.ICPOrientation.horizontal);
  const [staticChartVisibleData, setStaticChartVisibleData] = useState([]);
  const [disableButton, setDisabledButton] = useState(false);
  const [formattedTime, setFormattedTime] = useState(Constants.sliderValue[slideValue]);

  // timeRange: Data points represented by slider setting; memoized to recalculate only when slideValue changes.
  const timeRange = useMemo(() => {
    return utils.calculateDataPoints(Constants.sliderValue[slideValue]);
  }, [slideValue]);

  // filteredData: Array for the LineChart. Handles full range selection via hdpm logic for (sliderValues[6]) or ensures a stable timeRange length with dummy entries for partial live data.
  const filteredData = useMemo(() => {
    if (slideValue === Constants.sliderValues[6]) {
      return hdpm.computeVisibleData(chartData);
    } else {
      if (!_.isEmpty(chartData) && chartData.length < timeRange) {
        const dummyData = _.range(timeRange - chartData.length).map((i) => ({
          time: -i,
          icp: ''
        }));
        return [...dummyData, ...chartData];
      } else {
        return _.takeRight(chartData, timeRange);
      }
    }
  }, [slideValue, chartData, timeRange]);

  const data = chartMode === enums.chartMode.static ? staticChartData : chartData;
  const endTime = chartMode === enums.chartMode.static ? staticChartTime : new Date();
  const totalGaps = data.reduce((sum, item) => sum + (item.gap || 0), 0);
  const OnePercentOfData = data.length * 0.01;

  const startTime = new Date(endTime.getTime() - ((totalGaps + data.length) / Constants.dataPerSecond) * 1000);

  const timeBarPx = utils.getDevicePx() * 0.75; //considering 75% width occupied by timebar

  useEffect(() => {
    if (totalGaps <= OnePercentOfData && chartMode !== enums.chartMode.static) {
      setTimeBarData(data.slice(0, timeBarPx));
    } else {
      const expandedData = hdpm.expandData(data);
      const timeBarData = hdpm.compressData(expandedData, startTime, bleHeaderData.timeDiff, timeBarPx);
      setTimeBarData(timeBarData);
    }
  }, [data, chartMode]);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => true;
      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => subscription.remove();
    }, [])
  );

  useEffect(() => {
    if (chartMode === enums.chartMode.static) {
      setStaticChartTime(new Date());
    }
  }, [chartMode]);

  // Number of ICP points to include when computing metrics like mean or MWA
  const calculateDataPoints = useMemo(() => {
    return utils.calculateDataPoints(icpLength.value);
  }, [icpLength.value]);

  const time = dateUtils.formatTime((endTime - startTime) / 1000);

  const onSlideChange = (sliderValue) => {
    // Handles averaging slider movement: initiates loading, normalizes the value, sets label orientation, and resets the averaging window.
    setIsLoading(true);
    const roundedSliderValue = chartUtils.roundedNumber(sliderValue);
    setICPOrientation(Constants.ICPOrientation[sliderValue]);
    setSlideValue(roundedSliderValue);
    setIcpLength(Constants.ICPLength[0]);
  };

  const onSelectConversionUnit = useCallback((unit) => {
    dispatch(setICPUnit(unit.label));
  }, []);

  function setSlideValueBasedOnICP(value) {
    switch (value) {
      case Constants.ICPLength[3].value: // '1 minute'
        setSlideValue(0.45);
        break;
      case Constants.ICPLength[2].value: // '30 sec'
        setSlideValue(0.3);
        break;
      case Constants.ICPLength[1].value: // '20 sec'
        setSlideValue(0.15);
        break;
      case Constants.ICPLength[0].value: // '10 sec'
        setSlideValue(0);
        break;
      default:
        break;
    }
  }

  const onSelectICPLength = useCallback((value) => {
    setIcpLength(value);
    setSlideValueBasedOnICP(value.value);
  }, []);

  const icpMeasurement = useMemo(() => {
    if (icpModalVisible) {
      return (
        <View>
          <HSBottomSheetModal isModalVisible={icpModalVisible} onClose={() => setIcpModalVisible(false)}>
            <ICPMeasurement onClose={() => setIcpModalVisible(false)} showPositionButton={true} />
          </HSBottomSheetModal>
        </View>
      );
    }
    return null;
  }, [icpModalVisible]);

  const handleAverageOver = useCallback((value) => {
    // Called by LineChart to report the pixel-width of the 'average over'(Green area annotation) highlight.
    setAverageOverWidth(Math.abs(value));
    setIsLoading(false);
  }, []);

  const handleIcpLogs = useCallback((log) => {
    icpLogs.current = log;
  }, []);

  const handleStaticData = useCallback((data) => {
    // Receives visible static-data slice from LineChart when user pans into static mode.
    setStaticChartVisibleData(data);
  }, []);

  const handleChartMode = (value) => {
    // Prevent switching to static mode when there isn't enough buffered data
    if (
      !_.isEmpty(chartData) &&
      chartData.length < Constants.ICPLength[0].value * Constants.dataPerSecond &&
      value != enums.chartMode.live
    ) {
      // Not enough data to switch to static view
      return;
    } else {
      setChartMode(value);
      setStaticChartData(chartData);
    }
  };

  const handleResetTimeBar = (value) => {
    setResetTimeBar(value);
  };

  const initialChartState = () => {
    // Reset chart to default transform/zoom and reset related UI controls.
    if (lineChartRef.current) {
      lineChartRef.current.resetChartState();
      setSlideValue(defaultValue);
      setICPOrientation(enums.ICPOrientation.horizontal);
      setIcpLength(Constants.ICPLength[0]);
    }
  };

  const renderICPLog = useMemo(() => {
    const logs = icpLogs.current;
    const convertedUnits = hdpm.convertUnits(logs, icpUnit);
    return (
      <>
        {convertedUnits.meanICP || convertedUnits.mwa ? (
          <View style={{ flexDirection: 'row', justifyContent: 'space-evenly', gap: 12, marginVertical: Constants.margin }}>
            <View style={{ alignItems: 'center' }}>
              <Text variant='labelLarge'>ICP</Text>
              {chartMode === enums.chartMode.static ? (
                <Text variant='displayMediumOutline'>{convertedUnits.meanICP.toFixed(1)}</Text>
              ) : (
                <Text variant='displayMedium'>{convertedUnits.meanICP.toFixed(1)}</Text>
              )}
              <View>
                <Text variant='bodySmall'>{icpUnit}</Text>
              </View>
            </View>

            <View style={{ alignItems: 'center', width: '28%' }}>
              <View style={{ alignItems: 'center', flexDirection: 'row', gap: 8 }}>
                <Text variant='labelLarge'>MWA</Text>
                <TouchableOpacity
                  onPress={() => setVisibleTooltip(!isVisibleTooltip)}
                  hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
                >
                  <HSIcon name={'circle-info'} color={theme.colors.disabled} size={16} />
                </TouchableOpacity>
              </View>
              {isVisibleTooltip ? (
                <View
                  style={{
                    position: 'absolute',
                    bottom: 120,
                    right: -40,
                    backgroundColor: theme.colors.textVariant,
                    padding: 10,
                    borderRadius: 5,
                    zIndex: 999,
                    alignItems: 'center',
                    minWidth: 180
                  }}
                >
                  <View
                    style={{
                      position: 'absolute',
                      bottom: -10,
                      borderLeftWidth: 8,
                      borderRightWidth: 8,
                      borderTopWidth: 10,
                      borderLeftColor: 'transparent',
                      borderRightColor: 'transparent',
                      borderTopColor: theme.colors.textVariant,
                      right: 65
                    }}
                  />
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Image source={require('../../assets/images/mwa.png')} />
                    <Text
                      variant='bodySmall'
                      style={{
                        color: theme.colors.background,
                        paddingLeft: Constants.padding
                      }}
                    >
                      MWA =
                    </Text>
                  </View>
                  <Text variant='bodySmall' style={{ color: theme.colors.background }}>
                    Mean Wave Amplitude
                  </Text>
                </View>
              ) : null}
              {chartMode === enums.chartMode.static ? (
                <Text style={{ paddingTop: Constants.paddingSmall }} variant='labelExtraLargeOutline'>
                  {convertedUnits.mwa.toFixed(1)}
                </Text>
              ) : (
                <Text variant='labelExtraLarge' style={{ paddingTop: Constants.paddingSmall }}>
                  {convertedUnits.mwa.toFixed(1)}
                </Text>
              )}
              <Text variant='bodySmall' style={{ paddingTop: 4 }}>
                {icpUnit}
              </Text>
            </View>
          </View>
        ) : (
          <View style={{ flexDirection: 'row', justifyContent: 'space-evenly', gap: 12, height: '16%', alignItems: 'center' }}>
            <View style={{ alignItems: 'center', flex: 1, justifyContent: 'center', gap: 20 }}>
              <Text variant='bodyMedium' style={{ textAlign: 'center' }}>
                {logs.message}
              </Text>
              {logs && logs?.message?.includes('Waiting for data\nMetrics can not be calculated yet') ? (
                <View>
                  <AnimatedLoader />
                </View>
              ) : null}
            </View>
          </View>
        )}
      </>
    );
  }, [icpLogs.current, chartMode, isVisibleTooltip, icpUnit]);

  const handleSaveICP = () => {
    if (authDetails && authDetails.isAuthenticated) {
      let sliceArr;
      if (chartMode === enums.chartMode.static) {
        sliceArr = staticChartVisibleData.slice(-calculateDataPoints);
      } else {
        sliceArr = filteredData.slice(-calculateDataPoints);
      }
      // Only allow saving when we have at least the required number of data points
      if (sliceArr && sliceArr.length >= calculateDataPoints) {
        const icpValues = _.map(sliceArr, 'icp').join(', ');
        // Store the values in the redux slice for the Save ICP modal to pick up
        dispatch(updateIcpData({ staticIcpValues: icpValues }));
        dispatch(updateIcpData({ staticLogData: sliceArr }));
        setIcpModalVisible(true);
      }
    } else {
      dispatch(setAuthenticate({ isAuthModalVisible: true }));
    }
  };

  return (
    <View
      style={{
        flex: 1,
        gap: menuStatus === enums.status.bluetoothDisConnected ? 16 : 24
      }}
    >
      {_.isEmpty(filteredData) ? (
        <View style={{ height: utils.screenHeight / 2 }}>
          <Loader />
        </View>
      ) : (
        <>
          <View style={{ height: utils.screenHeight / 2, marginTop: Constants.marginSmall }}>
            <View
              pointerEvents='none'
              style={{
                borderColor: theme.colors.primary,
                position: 'absolute',
                alignSelf: 'flex-end',
                right: 30,
                zIndex: 999
              }}
            >
              <Canvas
                pointerEvents='none'
                style={{
                  width: averageOverWidth,
                  height: utils.screenHeight / 2,
                  top: 26
                }}
              >
                <Path
                  path={`M0 0 H ${averageOverWidth} V ${utils.screenHeight / 2 - 44} L ${averageOverWidth - 32} ${utils.screenHeight / 2 - 74} H0 Z`}
                  color={theme.colors.primary}
                  style={'stroke'}
                  strokeWidth={2}
                />
              </Canvas>
            </View>
            <View style={{ position: 'absolute', zIndex: 999, left: 12 }}>
              <Slider slideValue={slideValue} onSlideLeft={onSlideChange} onSlideRight={onSlideChange} />
              <TouchableOpacity onPress={initialChartState} style={[styles.container, { backgroundColor: theme.colors.onPrimary }]}>
                <Subtract width={21} height={21} />
              </TouchableOpacity>
            </View>
            <LineChart
              data={chartMode === enums.chartMode.static ? staticChartData : filteredData}
              staticChartData={staticChartData}
              icpTime={calculateDataPoints}
              timeRange={timeRange}
              slideValue={slideValue}
              icpLength={icpLength.value}
              icpOrientation={icpOrientation}
              chartMode={chartMode}
              logBookData={logBookData}
              isLoading={isLoading}
              setChartMode={handleChartMode}
              setDisabledButton={setDisabledButton}
              setFormattedTime={setFormattedTime}
              onHandleICPLogs={handleIcpLogs}
              onAverageOverChange={handleAverageOver}
              onResetTimeBar={handleResetTimeBar}
              onHandleStaticData={handleStaticData}
              ref={lineChartRef}
            />
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginHorizontal: Constants.marginSmall,
                marginTop: Constants.margin
              }}
            >
              <View style={{ zIndex: 999 }}>
                <PickerModel
                  leftLabel={'Change units'}
                  rightLabel={
                    icpUnit === Constants.conversionUnits[0].label
                      ? `to ${Constants.conversionUnits[1].label}`
                      : `to ${Constants.conversionUnits[0].label}`
                  }
                  leftLabelStyle={{ color: theme.colors.iconText }}
                  onSelect={onSelectConversionUnit}
                  items={Constants.conversionUnits}
                  selectedItem={
                    icpUnit === Constants.conversionUnits[0].label ? Constants.conversionUnits[0] : Constants.conversionUnits[1]
                  }
                  style={{ width: '90%', left: 1 }}
                />
              </View>
              <View style={{ zIndex: 999 }}>
                <PickerModel
                  leftLabel={'Average over'}
                  rightLabel={icpLength?.label}
                  rightLabelStyle={{ color: theme.colors.iconText }}
                  onSelect={onSelectICPLength}
                  items={Constants.ICPLength}
                  selectedItem={icpLength}
                />
              </View>
            </View>
          </View>
          <View style={{ position: 'absolute', right: 28, top: 16 }}>
            <View style={{ flexDirection: 'row', gap: 4, justifyContent: 'center', alignItems: 'center' }}>
              <Text variant='labelSmall'>{dateUtils.formatTimeDuration(formattedTime)}</Text>
              <Arrow />
            </View>
          </View>
        </>
      )}
      {renderICPLog}
      <View style={{ height: '8%', justifyContent: 'center' }}>
        <TimeBar
          timeBarData={timeBarData}
          chartData={_.isEmpty(staticChartVisibleData) ? staticChartData : staticChartVisibleData}
          time={time}
          resetTimeBar={resetTimeBar}
          chartMode={chartMode}
          onChangeChartMode={handleChartMode}
        />
      </View>
      <ImageButton
        iconSource={require('../../assets/images/brainICP.png')}
        iconStyle={{ width: 30, height: 30 }}
        text='Save ICP to log'
        onPress={handleSaveICP}
        disabled={
          filteredData.filter((item) => item.icp !== '').length < calculateDataPoints ||
          disableButton ||
          !icpLogs.current.meanICP ||
          !icpLogs.current.mwa ||
          _.isEmpty(patientData)
        }
      />
      {icpMeasurement}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 5,
    elevation: 4,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    position: 'absolute',
    zIndex: 999,
    width: 20,
    paddingHorizontal: 18,
    paddingVertical: Constants.padding,
    left: 88
  }
});

export default ChartScreen;
