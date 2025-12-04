import { useEffect, useState } from 'react';

import {
  clamp,
  DashPathEffect,
  Image,
  multiply4,
  Rect,
  scale,
  Shadow,
  Text,
  translate,
  useFont,
  useImage
} from '@shopify/react-native-skia';
import _ from 'lodash';
import { SafeAreaView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useTheme } from 'react-native-paper';
import { useAnimatedReaction, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSelector } from 'react-redux';
import { CartesianChart, getTransformComponents, Line, setTranslate, useChartPressState, useChartTransformState } from 'victory-native';

import OpenSans from '../../assets/fonts/OpenSans-Regular.ttf';
import Subtract from '../../assets/images/Subtract.svg';
import chartUtils from '../../helpers/ChartUtils';
import constants from '../../helpers/Constants';
import dateUtils from '../../helpers/dateUtils';
import enums from '../../helpers/Enums';
import hdpm from '../../helpers/hdpm';
import utils from '../../helpers/Utils';
import Loader from '../Loader';
import PositionImage from './PositionImage';

const StaticLineChart = ({
  data,
  positions,
  viewPort,
  icpTime,
  tickValues,
  icpOrientation,
  isLoading,
  onLengthChange,
  onHandleICPLogs
}) => {
  const theme = useTheme();
  const currentScale = useSharedValue(1);
  const gestureStartScale = useSharedValue(1);
  const initialMatrix = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const MIN_ZOOM = 1;
  const MAX_ZOOM = 100;
  const icpUnit = useSelector((state) => state.ChartReducer.icpUnit);
  const gapImage = useImage(require('../../assets/images/gap-line.png'));
  const ICPTextColor = 'rgba(26, 26, 26,1)';
  const baseColor = 'rgba(230, 249, 229,1)';
  const ICPValueColor = 'rgba(51, 51, 51,1)';
  const fontSmall = useFont(OpenSans, 10);
  const fontMedium = useFont(OpenSans, 14);
  const fontXS = useFont(OpenSans, 7);

  const [chartHeight, setChartHeight] = useState();
  const [labelWidth, setLabelWidth] = useState('');

  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);

  const { state: firstPress } = useChartPressState({ x: 0, y: { icp: 0 } });

  const { yDomain } = chartUtils.getYDomain(data);
  const { state } = useChartTransformState({
    scaleX: 2.0,
    scaleY: 1.0
  });

  useEffect(() => {
    if (onLengthChange) {
      onLengthChange(labelWidth);
    }
  }, [labelWidth]);

  const pinchGesture = Gesture.Pinch()
    .onBegin(() => {
      gestureStartScale.value = currentScale.value;
    })
    .onUpdate((event) => {
      const { scaleX } = getTransformComponents(state.matrix.value);
      const scaleChange = Math.log(event.scale) * 0.3;
      const proposedScale = gestureStartScale.value * (1 + scaleChange);
      const newScaleX = scaleX * (proposedScale / gestureStartScale.value);
      const clampedScaleX = clamp(newScaleX, MIN_ZOOM, MAX_ZOOM);
      const scaleStep = clampedScaleX / scaleX;
      currentScale.value = clampedScaleX;
      state.matrix.value = multiply4(
        state.matrix.value,
        scale(scaleStep, 1, 1, {
          x: width / 2,
          y: height / 2
        })
      );
    })
    .onEnd(() => {
      currentScale.value = withSpring(1, {
        damping: 15,
        stiffness: 150,
        overshootClamping: true
      });
    });

  const enforcePanConstraint = (transformState) => {
    'worklet';
    const { scaleX, translateX } = getTransformComponents(transformState.matrix.value);
    const chartWidth = 384;
    const contentWidth = chartWidth * scaleX;
    const minTranslateX = Math.min(0, chartWidth - contentWidth);
    let clampedTranslateX = translateX;
    if (clampedTranslateX < minTranslateX) clampedTranslateX = minTranslateX;
    transformState.matrix.set(setTranslate(transformState.matrix.value, clampedTranslateX, 0));
  };

  useAnimatedReaction(
    () => {
      const { translateX } = getTransformComponents(state.matrix.value);
      return translateX;
    },
    (cv, pv) => {
      if (cv !== pv) {
        enforcePanConstraint(state);
      }
    }
  );

  const panGesture = Gesture.Pan()
    .minPointers(1)
    .maxPointers(1)
    .onChange((event) => {
      // Get current scale
      const { scaleX } = getTransformComponents(state.matrix.value);
      // Divide pan delta by scale
      const adjustedChangeX = (event.changeX / scaleX) * 2;
      // const adjustedChangeY = (event.changeY / scaleX) * 2;
      const newMatrix = multiply4(state.matrix.value, translate(adjustedChangeX, 0));
      state.matrix.value = newMatrix;
    });

  const composedGesture = Gesture.Race(pinchGesture, panGesture);

  const scalingExponent = 0.8;
  const scaleValueToZoom = (defaultValue, currentXScale) => {
    'worklet';
    return currentXScale === 0 ? defaultValue : defaultValue / Math.pow(Math.abs(currentXScale), scalingExponent);
  };

  const handleResetChart = () => {
    state.matrix.value = initialMatrix;
  };

  return (
    <>
      <SafeAreaView
        style={{ flex: 1 }}
        onLayout={(e) => {
          const { height } = e.nativeEvent.layout;
          setChartHeight(height);
        }}
      >
        {isLoading && (
          <View style={styles.loader}>
            <Loader />
          </View>
        )}
        {!tickValues && (
          <TouchableOpacity onPress={handleResetChart} style={[styles.container, { backgroundColor: theme.colors.onPrimary }]}>
            <Subtract width={21} height={21} />
          </TouchableOpacity>
        )}
        <GestureDetector gesture={composedGesture}>
          <CartesianChart
            data={data}
            xKey='time'
            yKeys={['icp']}
            padding={{ right: 8 }}
            axisOptions={{ fontSmall }}
            transformState={state}
            chartPressState={[firstPress]}
            transformConfig={{
              pinch: {
                enabled: false,
                dimensions: ['x']
              },
              pan: {
                enabled: false,
                dimensions: ['x', 'y']
              }
            }}
            viewport={viewPort}
            onScaleChange={(xScale) => {
              const [leftDomain, rightDomain] = xScale.domain();
              const visiblePoints = data.filter((d) => d.time >= leftDomain && d.time <= rightDomain);
              const sliceArr = visiblePoints.slice(visiblePoints.length - icpTime);

              if (sliceArr && sliceArr.length >= icpTime) {
                const icpValues = _.map(sliceArr, 'icp');
                const output = hdpm.calculateMwa(icpValues);

                if (output) {
                  onHandleICPLogs(output);
                } else {
                  onHandleICPLogs({ meanICP: 0, mwa: 0, message: 'Gap(s) in ICP trace\nMetrics can not be calculated' });
                }
              }
            }}
            onChartBoundsChange={({ top, left, right, bottom }) => {
              setWidth(right - left);
              setHeight(bottom - top);
            }}
            xAxis={{
              font: fontSmall,
              labelOffset: 8,
              enableRescaling: true,
              formatXLabel: (time) => {
                if (!time) return '';
                let timeInSeconds = Math.round(time / constants.dataPerSecond);
                return chartUtils.formatLabel(timeInSeconds);
              },
              axisSide: !tickValues ? 'top' : 'bottom',
              ...(tickValues && { tickValues: tickValues, tickCount: tickValues.length })
            }}
            yAxis={[
              {
                domain: yDomain,
                font: fontSmall,
                enableRescaling: true,
                axisSide: !tickValues ? 'right' : 'left',
                labelOffset: 8
              }
            ]}
          >
            {({ points, xScale }) => {
              const pointsArray = points[['icp']];
              const xAxisStartPosition = pointsArray[pointsArray.length - icpTime];
              const xAxisLastPosition = pointsArray[pointsArray.length - 1];
              const width = -(xAxisLastPosition?.x - xAxisStartPosition?.x);
              setLabelWidth(width);

              const pausePoints = pointsArray
                .filter((position) => !position.yValue)
                .map((pausePoint) => {
                  const dataPoint = data.filter((position) => !position.icp).find((dataItem) => dataItem.time === pausePoint.xValue);
                  if (dataPoint) {
                    const xValue = xScale(pausePoint.xValue);
                    return { xValue, gap: dataPoint.gap };
                  }
                  return null;
                })
                .filter((item) => item !== null);

              const { scaleX } = getTransformComponents(state.matrix.value);
              const strokeWidth = scaleValueToZoom(2, scaleX);

              return (
                <>
                  {/* LOG POSITIONS */}
                  {positions &&
                    _.map(positions, (log, index) => {
                      const logDataFirstXPosition = xScale(log.startTime);
                      const logDataLastXPosition = xScale(log.endTime);
                      const widthX = logDataLastXPosition - logDataFirstXPosition;
                      const imagePosition = log.subPosition ? log.subPosition : log.position;

                      if (icpOrientation === enums.ICPOrientation.horizontal) {
                        return (
                          <Rect key={index} x={logDataFirstXPosition} y={0} width={widthX} height={chartHeight} color={baseColor}>
                            {!tickValues && (
                              <>
                                <Text
                                  x={logDataFirstXPosition + 6}
                                  y={utils.screenHeight / 2.7}
                                  text={String(log.meanICPValue)}
                                  font={fontMedium}
                                  color={ICPValueColor}
                                />
                                <Text
                                  x={logDataFirstXPosition + 5}
                                  y={utils.screenHeight / 2.58}
                                  text={String(icpUnit)}
                                  font={fontSmall}
                                  color={ICPTextColor}
                                />
                              </>
                            )}

                            <PositionImage
                              x={logDataFirstXPosition + 6}
                              imagePosition={imagePosition}
                              position={log.position}
                              width={24}
                              height={24}
                            />
                            <Shadow dx={-2} dy={1} blur={4} color={'rgba(128, 128, 128, 0.3)'} />
                          </Rect>
                        );
                      } else if (icpOrientation === enums.ICPOrientation.vertical) {
                        return (
                          <Rect key={index} x={logDataFirstXPosition} y={0} width={widthX} height={chartHeight} color={baseColor}>
                            {!tickValues && (
                              <>
                                <Text
                                  x={logDataFirstXPosition + 2}
                                  y={utils.screenHeight / 2.6}
                                  text={String(log.meanICPValue)}
                                  font={fontSmall}
                                  color={ICPValueColor}
                                />
                                <Text
                                  x={logDataFirstXPosition + 2}
                                  y={utils.screenHeight / 2.47}
                                  text={String(icpUnit)}
                                  font={fontXS}
                                  color={ICPTextColor}
                                />
                              </>
                            )}

                            <PositionImage
                              x={logDataFirstXPosition + 4}
                              y={utils.screenHeight / 2.4}
                              imagePosition={imagePosition}
                              position={log.position}
                              width={14}
                              height={14}
                            />
                            <Shadow dx={-2} dy={1} blur={4} color={'rgba(128, 128, 128, 0.3)'} />
                          </Rect>
                        );
                      } else {
                        return (
                          <Rect key={index} x={logDataFirstXPosition} y={0} width={widthX} height={chartHeight} color={baseColor}>
                            <Shadow dx={-2} dy={1} blur={4} color={'rgba(128, 128, 128, 0.3)'} />
                          </Rect>
                        );
                      }
                    })}

                  {/* ICP LINE */}
                  <Line points={points.icp} color={!tickValues ? theme.colors.disabled : theme.colors.iconText} strokeWidth={strokeWidth} />

                  {/* PAUSE INDICATORS */}
                  {pausePoints &&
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

                          <Image image={gapImage} fit='contain' x={Number(point.xValue) - 12} y={chartHeight - 52} width={16} height={16} />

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
        </GestureDetector>
      </SafeAreaView>
    </>
  );
};


const styles = StyleSheet.create({
  loader: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0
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
    top: 40,
    left: 100
  }
});

export default StaticLineChart;
