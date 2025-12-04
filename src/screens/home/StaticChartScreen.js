import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Canvas, Path } from '@shopify/react-native-skia';
import { TouchableOpacity, View, Image } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { useSelector, useDispatch } from 'react-redux';

import StaticLineChart from '../../components/charts/StaticLineChart';
import Slider from '../../components/CustomSlider';
import HSIcon from '../../components/Icon';
import PickerModel from '../../components/PickerModel';
import chartUtils from '../../helpers/ChartUtils';
import constants from '../../helpers/Constants';
import Constants from '../../helpers/Constants';
import enums from '../../helpers/Enums';
import hdpm from '../../helpers/hdpm';
import utils from '../../helpers/Utils';
import { setICPUnit } from '../../redux/Slice/ChartSlice';

const StaticChartScreen = ({ route }) => {
  const { history } = route.params;
  const theme = useTheme();
  const defaultValue = 0;
  const dispatch = useDispatch();
  const icpLogs = useRef({}); // Ref to store computed ICP logs without causing re-renders

  const icpUnit = useSelector((state) => state.ChartReducer.icpUnit);

  const [slideValue, setSlideValue] = useState(defaultValue); // This useState is used to track the slideValue changes, defaultValue is given as 0.
  const [averageOverWidth, setAverageOverWidth] = useState(0); // averageOverWidth: pixel width used to render the 'Average over' overlay on the chart(Green area annotation).

  const [icpLength, setIcpLength] = useState(constants.ICPLength[0]); // This useState is used to track the icpLength changes, defaultValue is given as 10 seconds.
  const [viewPort, setViewPort] = useState([]); // viewPort: the visible x-axis range for the static chart.
  const [staticChartData, setStaticChartData] = useState(history.readings); // staticChartData: the data to be rendered in the static chart.
  const [isLoading, setIsLoading] = useState(false);
  const [isVisibleTooltip, setVisibleTooltip] = useState(false);
  const [icpOrientation, setICPOrientation] = useState(enums.ICPOrientation.horizontal);

  // Updates viewport/data when slider or averaging selection changes, using hdpm compression for 'full' index or fixed length for other values.
  useEffect(() => {
    if (slideValue === constants.sliderValues[6]) {
      const output = hdpm.computeVisibleData(history.readings);
      setViewPort([]); // clear explicit viewport when using the compressed full view
      setStaticChartData(output);
    } else {
      const timeRange = utils.calculateDataPoints(constants.sliderValue[slideValue]);
      const viewPort = chartUtils.viewPort(history.readings, timeRange, enums.chartMode.static);
      setViewPort(viewPort);
      setStaticChartData(history.readings);
    }
  }, [slideValue, icpLength]);

  // Callback from StaticLineChart for computed metrics (mean ICP/MWA). Stored in a ref to prevent parent re-renders; render block reads `icpLogs.current`.
  const handleIcpLogs = useCallback((log) => {
    icpLogs.current = log;
  }, []);

  // Receives measured pixel width of highlighted label area(Green area annotation); uses Math.abs for negative value guard.
  const handleLengthChange = (value) => {
    setAverageOverWidth(Math.abs(value));
  };

  const onSelectConversionUnit = useCallback((unit) => {
    dispatch(setICPUnit(unit.label));
  }, []);

  const renderICPLog = useMemo(() => {
    const logs = icpLogs.current;
    const convertedUnits = hdpm.convertUnits(logs, icpUnit);
    return (
      <>
        {convertedUnits.meanICP || convertedUnits.mwa ? (
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-evenly',
              gap: 12,
              paddingVertical: constants.paddingMedium,
              paddingTop: constants.paddingExtraLarge
            }}
          >
            <View style={{ alignItems: 'center' }}>
              <Text variant='labelLarge'>ICP</Text>
              <Text variant='displayMediumOutline'>{convertedUnits.meanICP.toFixed(1)}</Text>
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
              <Text style={{ paddingTop: Constants.paddingSmall }} variant='labelExtraLargeOutline'>
                {convertedUnits.mwa.toFixed(1)}
              </Text>

              <Text variant='bodySmall' style={{ paddingTop: 4 }}>
                {icpUnit}
              </Text>
            </View>
          </View>
        ) : (
          <View style={{ alignItems: 'center', flexDirection: 'column', paddingTop: constants.paddingExtraLarge }}>
            <Text variant='bodyMedium' style={{ textAlign: 'center' }}>
              {logs.message}
            </Text>
          </View>
        )}
      </>
    );
  }, [icpLogs.current, isVisibleTooltip, icpUnit]);

  function setSlideValueBasedOnICP(value) {
    switch (value) {
      case Constants.ICPLength[3].value: // '1 minute'
        setSlideValue(0.45);
        break;
      case Constants.ICPLength[2].value: // '20 sec'
        setSlideValue(0.3);
        break;
      case Constants.ICPLength[1].value: // '10 sec'
        setSlideValue(0.15);
        break;
      default:
        break;
    }
  }

  const onSelectICPLength = useCallback((value) => {
    setIcpLength(value);
    setSlideValueBasedOnICP(value.value);
  }, []);

  // Handler for slider moves: rounds value to internal increments and updates label orientation mapping.
  const onSlideChange = (sliderValue) => {
    const roundedSliderValue = chartUtils.roundedNumber(sliderValue);
    setICPOrientation(constants.ICPOrientation[sliderValue]);
    setSlideValue(roundedSliderValue);
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={{ height: utils.screenHeight / 2, marginTop: constants.marginMedium }}>
        <Canvas
          pointerEvents='box-none'
          style={{
            borderColor: theme.colors.primary,
            width: averageOverWidth,
            height: utils.screenHeight / 2,
            position: 'absolute',
            alignSelf: 'flex-end',
            bottom: -26,
            right: 28,
            zIndex: 999
          }}
        >
          <Path
            path={`M0 0 H ${averageOverWidth} V ${utils.screenHeight / 2 - 24} L ${averageOverWidth - 24} ${utils.screenHeight / 2 - 44} H0 Z`}
            color={theme.colors.primary}
            style={'stroke'}
            strokeWidth={2}
          />
        </Canvas>
        <StaticLineChart
          data={staticChartData}
          positions={history.positions}
          viewPort={viewPort}
          icpTime={utils.calculateDataPoints(icpLength.value)}
          icpOrientation={icpOrientation}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          onLengthChange={handleLengthChange}
          onHandleICPLogs={handleIcpLogs}
        />
        <View style={{ position: 'absolute', top: 40, left: 10 }}>
          <Slider slideValue={slideValue} onSlideLeft={onSlideChange} onSlideRight={onSlideChange} />
        </View>
      </View>
      <View>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            margin: Constants.margin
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
              selectedItem={icpUnit === Constants.conversionUnits[0].label ? Constants.conversionUnits[0] : Constants.conversionUnits[1]}
              style={{ width: '90%', left: 1 }}
            />
          </View>
          <View style={{ zIndex: 999 }}>
            <PickerModel
              leftLabel={'Average over'}
              rightLabel={icpLength?.label}
              rightLabelStyle={{ color: theme.colors.iconText }}
              onSelect={onSelectICPLength}
              items={constants.ICPLength}
              selectedItem={icpLength}
            />
          </View>
        </View>
        {renderICPLog}
      </View>
    </View>
  );
};

export default StaticChartScreen;
