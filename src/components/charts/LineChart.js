import { forwardRef, useCallback, useEffect, useRef, useState, useImperativeHandle } from 'react';

import { DashPathEffect, Image, multiply4, Rect, scale, Shadow, Text, translate, useFont, useImage } from '@shopify/react-native-skia';
import _ from 'lodash';
import { Image as Img, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useTheme } from 'react-native-paper';
import { clamp, runOnJS, useAnimatedReaction, useSharedValue } from 'react-native-reanimated';
import { useSelector } from 'react-redux';
import { CartesianChart, getTransformComponents, Line, setTranslate, useChartPressState, useChartTransformState } from 'victory-native';

import PositionImage from './PositionImage';
import OpenSans from '../../assets/fonts/OpenSans-Regular.ttf';
import chartUtils from '../../helpers/ChartUtils';
import constants from '../../helpers/Constants';
import Constants from '../../helpers/Constants';
import dateUtils from '../../helpers/dateUtils';
import enums from '../../helpers/Enums';
import hdpm from '../../helpers/hdpm';
import utils from '../../helpers/Utils';
import Loader from '../Loader';

const LineChart = forwardRef(
  (
    {
      data,
      staticChartData,
      icpTime,
      timeRange,
      icpLength,
      icpOrientation,
      chartMode,
      logBookData,
      isLoading,
      setChartMode,
      slideValue,
      setDisabledButton,
      setFormattedTime,
      onHandleICPLogs,
      onAverageOverChange,
      onResetTimeBar,
      onHandleStaticData
    },
    ref
  ) => {
    const theme = useTheme();
    const currentXScale = useSharedValue(1);
    const currentYScale = useSharedValue(1);
    const gestureXStartScale = useSharedValue(1);
    const fontSmall = useFont(OpenSans, 10);
    const fontMedium = useFont(OpenSans, 14);
    const fontXS = useFont(OpenSans, 6);

    const staticChartVisibleData = useRef([]);
    const resetChart = useRef(false);
    const [showSwitchLoader, setShowSwitchLoader] = useState(false);
    const prevDomainRef = useRef(null);
    const { state } = useChartTransformState();
    const { state: firstPress } = useChartPressState({ x: 0, y: { icp: 0 } });

    const gapImage = useImage(require('../../assets/images/gap-line.png'));

    let pausePoints = useRef([]);

    const yKeys = ['icp'];
    const baseColor = 'rgba(230, 249, 229,1)';
    const ICPValueColor = 'rgba(51, 51, 51,1)';
    const ICPTextColor = 'rgba(130, 130, 130,1)';
    const initialMatrix = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; //matrix without transaltion and scaling
    const staticData = _.isEmpty(staticChartVisibleData.current) ? staticChartData : staticChartVisibleData.current;

    const MIN_ZOOM = 1;
    const scalingExponent = 0.8;

    const [chartHeight, setChartHeight] = useState();
    const [yScaleChanged, setYScaleChanged] = useState(false);
    const [domain, setDomain] = useState([]);
    const [width, setWidth] = useState(0);
    const [height, setHeight] = useState(0);

    const menuStatus = useSelector((state) => state.UserReducer.menuStatus);
    const chartData = useSelector((state) => state.ChartReducer.chartData);
    const icpUnit = useSelector((state) => state.ChartReducer.icpUnit);
    const MAX_ZOOM = staticChartData.length / (Constants.dataPerSecond * 5);

    useEffect(() => {
      if (chartMode === enums.chartMode.static) {
        const { scaleX } = getTransformComponents(state.matrix.value);
        // sliced visible data based on timerange
        const slicedVisibleData = staticChartVisibleData.current.slice(-timeRange);
        setFormattedTime(Math.ceil(slicedVisibleData.length / scaleX / Constants.dataPerSecond));
      } else {
        const fullZoomTotalDuration = data.length / Constants.dataPerSecond;
        const duration = Constants.sliderValue[slideValue] ?? Math.ceil(chartData.length / Constants.dataPerSecond);
        setFormattedTime(duration);
      }
    }, [staticChartVisibleData.current, chartMode, icpLength, slideValue]);

    useEffect(() => {
      onResetTimeBar(resetChart.current);
      calculateMetric(staticChartData);
    }, [resetChart.current]);

    useEffect(() => {
      const { yDomain, maxIcpValue } = chartUtils.getYDomain(chartMode === enums.chartMode.live ? data : staticData);
      if (maxIcpValue > 20) {
        setYScaleChanged(true);
      } else {
        setYScaleChanged(false);
      }
      setDomain(yDomain);
    }, [data, staticChartData, staticChartVisibleData.current, chartMode]);

    useEffect(() => {
      if (chartMode === enums.chartMode.static) {
        const prev = prevDomainRef.current;
        const changed = !_.isEqual(prev, domain);

        if (prev && changed) {
          setShowSwitchLoader(true);
        }
      }

      prevDomainRef.current = domain ? [...domain] : domain;
    }, [domain, chartMode]);

    useImperativeHandle(ref, () => ({
      resetChartState: initialChartState
    }));

    useEffect(() => {
      if (chartMode === enums.chartMode.live) {
        initialChartState();
      }
    }, [chartMode]);

    const debouncedOnHandleStaticData = useCallback(
      _.debounce((visiblePoints, setDisabled) => {
        staticChartVisibleData.current = visiblePoints;
        onHandleStaticData(visiblePoints);
        setShowSwitchLoader(false);
        setDisabled(false);
      }, 300),
      []
    );

    const pan = Gesture.Pan().onEnd((event) => {
      if (event.translationX > 0) {
        runOnJS(setChartMode)(enums.chartMode.static);
      }
    });

    const initialChartState = () => {
      state.matrix.value = initialMatrix;
      resetChart.current = true;
      currentXScale.value = 1;
      currentYScale.value = 1;
    };

    const pinchXAxis = Gesture.Pinch()
      .hitSlop({ left: 0, width: width - 35 })
      .onBegin(() => {
        gestureXStartScale.value = currentXScale.value;
      })
      .onUpdate((event) => {
        const { scaleX, translateX } = getTransformComponents(state.matrix.value);
        const proposedScale = gestureXStartScale.value * event.scale; // Use event.scale directly
        // const newScale = clamp(proposedScale, MIN_ZOOM, MAX_ZOOM);

        const newScale = clamp(proposedScale, MIN_ZOOM, MAX_ZOOM);
        currentXScale.value = newScale;

        // const newScale = clamp(proposedScale, 0, 1);

        const scaleStep = newScale / scaleX; // This scale factor is applied to both axes

        // Get the focal point (center of the two fingers)
        const focal = { x: (event.focalX - translateX) / scaleX, y: event.focalY };

        // Apply the transformation around the focal point
        state.matrix.value = multiply4(state.matrix.value, scale(scaleStep, 1, 1, focal));
      });

    const enforcePanConstraint = (transformState) => {
      'worklet';
      const { scaleX, translateX, translateY } = getTransformComponents(transformState.matrix.value);
      const chartWidth = 384;
      const contentWidth = chartWidth * scaleX;
      const minTranslateX = Math.min(-5, chartWidth - contentWidth);
      let clampedTranslateX = translateX;
      if (clampedTranslateX < minTranslateX) clampedTranslateX = minTranslateX;
      transformState.matrix.set(setTranslate(transformState.matrix.value, clampedTranslateX, translateY));
    };

    useAnimatedReaction(
      () => {
        const vals = getTransformComponents(state.matrix.value);
        return vals.translateX;
      },
      (cv, pv) => {
        if (cv !== pv) {
          enforcePanConstraint(state);
        }
      }
    );

    const scaleValueToZoom = (defaultValue, currentXScale) => {
      'worklet';
      return currentXScale === 0 ? defaultValue : defaultValue / Math.pow(Math.abs(currentXScale), scalingExponent);
    };

    const panYAxis = Gesture.Pan()
      .minPointers(1)
      .maxPointers(1)
      .hitSlop({ right: 0, width: 35 })
      .onBegin(() => {
        'worklet';
        const { scaleY } = getTransformComponents(state.matrix.value);
        currentYScale.value = scaleY;
      })
      .onChange((event) => {
        'worklet';
        // Only act if vertical movement dominates
        if (Math.abs(event.changeY) > Math.abs(event.changeX)) {
          const { scaleY } = getTransformComponents(state.matrix.value);
          const sensitivity = 0.01;
          let newScaleY = currentYScale.value - event.changeY * sensitivity;
          newScaleY = clamp(newScaleY, 1, 2);
          const scaleStep = newScaleY / scaleY;
          state.matrix.value = multiply4(
            state.matrix.value,
            scale(1, scaleStep, 1, {
              x: width / 2,
              y: height / 2
            })
          );
          currentYScale.value = newScaleY;
        }
      });

    // Only respond to horizontal pans for X pan
    const panGesture = Gesture.Pan()
      .minPointers(1)
      .maxPointers(1)
      .hitSlop({ left: 0, width: width - 35 })
      .onBegin(() => {
        runOnJS(setDisabledButton)(true);
      })
      .onChange((event) => {
        // Use the event's changeX and changeY directly
        const { scaleX } = getTransformComponents(state.matrix.value);
        const adjustedChangeX = (event.changeX / scaleX) * 2;

        const newMatrix = multiply4(state.matrix.value, translate(adjustedChangeX, 0));

        state.matrix.value = newMatrix;
      });

    const composedGesture = chartMode === enums.chartMode.static ? Gesture.Simultaneous(pinchXAxis, panYAxis, panGesture) : pan;

    const calculateMetric = (visiblePoints) => {
      setShowSwitchLoader(false);
      if (chartMode === enums.chartMode.static) {
        debouncedOnHandleStaticData(visiblePoints, setDisabledButton);
      }
      const icpPoints = visiblePoints.slice(visiblePoints.length - icpTime);
      if (icpPoints && icpPoints.length >= icpTime) {
        const icpValues = _.map(icpPoints, (points) => points.icp ?? points.yValue);
        const output = hdpm.calculateMwa(icpValues);
        if (output) {
          onHandleICPLogs(output);
        }
      } else {
        onHandleICPLogs({ meanICP: 0, mwa: 0, message: 'Gap(s) in ICP trace\nMetrics can not be calculated' });
      }
    };

    return (
      <>
        {(isLoading || showSwitchLoader) && (
          <View style={styles.loader}>
            <Loader />
          </View>
        )}
        <GestureDetector gesture={composedGesture}>
          <View
            style={{ flex: 1 }}
            onLayout={(e) => {
              const { height } = e.nativeEvent.layout;
              setChartHeight(height);
            }}
          >
            {/* {yScaleChanged && <View pointerEvents='none' style={{ width: 30, height: chartHeight - 28, backgroundColor: theme.colors.textVariant, position: 'absolute', right: 0, bottom: 0 }}></View>} */}

            <CartesianChart
              data={data}
              xKey={'time'}
              yKeys={yKeys}
              padding={{ right: 8 }}
              domainPadding={{ top: 4 }}
              axisOptions={{ fontSmall }}
              chartPressState={[firstPress]}
              transformState={state}
              onChartBoundsChange={({ top, left, right, bottom }) => {
                setWidth(right - left);
                setHeight(bottom - top);
              }}
              transformConfig={{
                pinch: {
                  enabled: false,
                  dimensions: ['y']
                },
                pan: {
                  enabled: false,
                  dimensions: ['x']
                }
              }}
              viewport={chartUtils.viewPort(data, timeRange, chartMode)}
              onScaleChange={(xScale) => {
                //User swap the chart
                resetChart.current = false;
                const [leftDomain, rightDomain] = xScale.domain();
                const visiblePoints = data.filter((d) => d.time >= leftDomain && d.time <= rightDomain);
                const pausePointList = visiblePoints.filter((position) => !position.icp);
                const pauseXList = pausePointList.map((item) => {
                  const xValue = xScale(item.time);
                  if (xValue > 0) return xValue;
                });
                pausePoints.current = pauseXList;
                const lastDataPoint = data[data.length - 1].time;
                const averageOverValue = icpLength * Constants.dataPerSecond;
                const lastDataPosition = xScale(lastDataPoint - averageOverValue);
                const firstDataPosition = xScale(lastDataPoint);
                //calculated average over width based on static chart first and last data points
                const width = -(firstDataPosition - lastDataPosition);
                onAverageOverChange(width);
                calculateMetric(visiblePoints);
              }}
              xAxis={{
                enableRescaling: true,
                labelOffset: 8,
                axisSide: 'top',
                lineWidth: 0
              }}
              yAxis={[
                {
                  domain: domain,
                  tickValues: domain ? chartUtils.getYTickValues(domain) : [],
                  font: fontSmall,
                  // labelColor: yScaleChanged ? theme.colors.onPrimary : '',
                  enableRescaling: true,
                  labelOffset: 8,
                  axisSide: 'right'
                }
              ]}
            >
              {({ points, yScale, xScale }) => {
                const { scaleX } = getTransformComponents(state.matrix.value);
                const strokeWidth = scaleValueToZoom(2, scaleX);
                let visiblePoints = points[yKeys];
                const firstXPosition = utils.calculateXAxisPositions(visiblePoints, icpLength);
                const xAxisStartPosition = visiblePoints[0];
                const xAxisLastPosition = visiblePoints[visiblePoints.length - 1];
                const width = -(xAxisLastPosition?.x - firstXPosition?.x);
                onAverageOverChange(width);
                visiblePoints = visiblePoints.filter((item) => item.yValue !== ''); //removed dummy data
                const pausePoints = visiblePoints
                  .filter((position) => !position.yValue)
                  .map((pausePoint) => {
                    const dataPoint = data.filter((position) => !position.icp).find((dataItem) => dataItem.time === pausePoint.xValue);
                    if (dataPoint) {
                      const xValue = xScale(pausePoint.xValue);
                      return {
                        xValue: xValue,
                        gap: dataPoint.gap
                      };
                    } else {
                      return null;
                    }
                  })
                  .filter((item) => item !== null);
                return (
                  <>
                    {/* Saved ICP in green color */}
                    {!_.isEmpty(logBookData) &&
                      _.map([...logBookData].reverse(), (logBook, index) => {
                        const logDataFirstXPostion = xScale(logBook.chartData[0].time);
                        const logDataLastXPostion = xScale(logBook.chartData[logBook.chartData.length - 1].time);
                        const widthX = logDataLastXPostion - logDataFirstXPostion;
                        const imagePosition = logBook && logBook.subPosition ? logBook.subPosition : logBook.position;
                        const meanICP = hdpm.convertUnit(logBook.meanICPValue, icpUnit).toFixed(1);
                        if (icpOrientation === enums.ICPOrientation.horizontal) {
                          return (
                            <Rect key={index} x={logDataFirstXPostion} y={0} width={widthX} height={chartHeight} color={baseColor}>
                              <Text
                                x={logDataFirstXPostion + 7}
                                y={utils.screenHeight / 2.7}
                                text={meanICP}
                                font={fontMedium}
                                color={ICPValueColor}
                              />
                              <Text
                                x={logDataFirstXPostion + 5}
                                y={utils.screenHeight / 2.58}
                                text={icpUnit}
                                font={fontSmall}
                                color={ICPTextColor}
                              />
                              <PositionImage
                                x={logDataFirstXPostion + 6}
                                imagePosition={imagePosition}
                                position={logBook.position}
                                width={24}
                                height={24}
                              />
                              <Shadow dx={-2} dy={1} blur={4} color={'rgba(128, 128, 128, 0.3)'} />
                            </Rect>
                          );
                        } else if (icpOrientation === enums.ICPOrientation.vertical) {
                          return (
                            <Rect key={index} x={logDataFirstXPostion} y={0} width={widthX} height={chartHeight} color={baseColor}>
                              <Text
                                x={logDataFirstXPostion + 3}
                                y={utils.screenHeight / 2.6}
                                text={meanICP}
                                font={fontSmall}
                                color={ICPValueColor}
                              />
                              <Text
                                x={logDataFirstXPostion + 4}
                                y={utils.screenHeight / 2.5}
                                text={icpUnit}
                                font={fontXS}
                                color={ICPTextColor}
                              />
                              <PositionImage
                                x={logDataFirstXPostion + 6}
                                y={utils.screenHeight / 2.4}
                                imagePosition={imagePosition}
                                position={logBook.position}
                                width={14}
                                height={14}
                              />
                              <Shadow dx={-2} dy={1} blur={4} color={'rgba(128, 128, 128, 0.3)'} />
                            </Rect>
                          );
                        } else {
                          return (
                            <Rect key={index} x={logDataFirstXPostion} y={0} width={widthX} height={chartHeight} color={baseColor}>
                              <Shadow dx={-2} dy={1} blur={4} color={'rgba(128, 128, 128, 0.3)'} />
                            </Rect>
                          );
                        }
                      })}
                    <Line
                      points={points.icp}
                      color={chartMode === enums.chartMode.static ? theme.colors.disabled : theme.colors.iconText}
                      strokeWidth={strokeWidth}
                    />
                    <Line
                      points={[
                        { x: xAxisStartPosition?.x, y: yScale(0) },
                        { x: xAxisLastPosition?.x, y: yScale(0) }
                      ]}
                      color={theme.colors.label}
                      strokeWidth={1}
                      style='stroke'
                    >
                      <DashPathEffect intervals={[3, 3]} />
                    </Line>
                    {slideValue <= constants.sliderValues[2] &&
                      pausePoints &&
                      pausePoints.map((point, index) => {
                        const timeInSeconds = point.gap / 60;
                        const pauseDuration = dateUtils.getTimeDuration(timeInSeconds);
                        return (
                          <View key={index}>
                            <Line
                              points={[
                                { x: Number(point.xValue) - 5, y: 0 },
                                { x: Number(point.xValue) - 5, y: chartHeight - 50 }
                              ]}
                              color={theme.colors.label}
                              strokeWidth={1}
                              style='stroke'
                            >
                              <DashPathEffect intervals={[3, 3]} />
                            </Line>

                            <Image
                              image={gapImage}
                              fit='contain'
                              x={Number(point.xValue) - 12}
                              y={chartHeight - 52}
                              width={16}
                              height={16}
                            />

                            <Text
                              x={Number(point.xValue) - 10}
                              y={chartHeight - 24}
                              text={pauseDuration}
                              font={fontSmall}
                              color={theme.colors.label}
                            />
                          </View>
                        );
                      })}
                  </>
                );
              }}
            </CartesianChart>
            {menuStatus === enums.status.pairEndWithImpant && (
              <View
                style={{
                  position: 'absolute',
                  right: 0,
                  left: 0,
                  bottom: 0,
                  top: 0,
                  flexDirection: 'row',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}
              >
                <Img source={require('../../assets/images/disconnectedImplant.png')} />
              </View>
            )}
            {menuStatus === enums.status.bluetoothDisConnected && (
              <View
                style={{
                  position: 'absolute',
                  right: 0,
                  left: 0,
                  bottom: 0,
                  top: 0,
                  flexDirection: 'row',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}
              >
                <Img source={require('../../assets/images/disconnectedBluetooth.png')} />
              </View>
            )}
          </View>
        </GestureDetector>
      </>
    );
  }
);

const styles = StyleSheet.create({
  loader: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(211, 211, 211, 0.2)',
    zIndex: 999
  },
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
    paddingVertical: constants.padding,
    left: 100
  }
});

export default LineChart;
