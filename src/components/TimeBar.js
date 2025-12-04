import { useEffect, useState, useCallback } from 'react';

import _ from 'lodash';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSelector } from 'react-redux';

import PlayButton from '../assets/images/playButton.svg';
import constants from '../helpers/Constants';
import dateUtils from '../helpers/dateUtils';
import enums from '../helpers/Enums';
import Enums from '../helpers/Enums';
import hdpm from '../helpers/hdpm';

const TimeBar = ({ timeBarData, chartData, time, resetTimeBar, chartMode, onChangeChartMode }) => {
  const theme = useTheme();
  const barPercentageShared = useSharedValue(0);
  const deviceDetails = useSelector((state) => state.UserReducer.deviceDetails);

  const [barState, setBarState] = useState({ barTime: null, barPercentage: 0 });
  const { barTime, barPercentage } = barState;
  const timezone = Enums.timezones[deviceDetails.timeZone];

  const debouncedGetTimeBarPercentage = useCallback(
    _.debounce((latestLastItem, latestTimeBarData, setBarState) => {
      const result = hdpm.getTimeBarPercentage(latestLastItem, latestTimeBarData);
      setBarState(result);
    }, 100),
    []
  );

  useEffect(() => {
    if (chartMode === enums.chartMode.static) {
      const lastItem = chartData && chartData[chartData.length - 1].time;
      debouncedGetTimeBarPercentage(lastItem, timeBarData, setBarState);
    }
  }, [chartData, chartMode, timeBarData, resetTimeBar]);

  useEffect(() => {
    if (chartMode === enums.chartMode.static && !resetTimeBar) {
      barPercentageShared.value = withTiming(barPercentage, {
        duration: 300
      });
    } else {
      barPercentageShared.value = withTiming(0, {
        duration: 300
      });
    }
  }, [chartData, barPercentage, chartMode, resetTimeBar]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      right: `${barPercentageShared.value}%`
    };
  });

  return (
    <View style={[styles.container, { marginBottom: chartMode === enums.chartMode.live ? constants.marginMedium : constants.margin }]}>
      <View style={styles.timeBarContainer}>
        <View style={styles.timeBar}>
          <View style={[styles.timeBarLine, { backgroundColor: theme.colors.outline }]}>
            {timeBarData.map((val, index) => {
              const isICPNull = !val.icp;
              return (
                <View key={index} style={{ backgroundColor: isICPNull ? theme.colors.outline : theme.colors.surfaceVariant, flex: 1 }} />
              );
            })}
          </View>
          <View style={styles.timeBarButtonView}>
            {chartMode === enums.chartMode.live ? (
              <View style={{ justifyContent: 'center', alignItems: 'center' }}>
                <Text
                  variant='labelSmall'
                  style={[
                    styles.timeBarText,
                    {
                      color: theme.colors.textVariant
                    }
                  ]}
                >
                  {dateUtils.displayLongTime(timezone, deviceDetails.timeFormat === '12-Hour-Format' ? 'h:mm:ss A' : 'H:mm:ss')}
                </Text>
                <View style={[styles.timeBarButton, { backgroundColor: theme.colors.secondaryButtonBorder }]} />
              </View>
            ) : (
              <Animated.View style={[animatedStyle, { justifyContent: 'center', alignItems: 'center' }]}>
                {barTime && (
                  <Text
                    variant='labelSmall'
                    style={[
                      styles.timeBarText,
                      {
                        color: theme.colors.textVariant,
                        left: barPercentage > 90 && 0
                      }
                    ]}
                  >
                    {dateUtils.displayLongTime(timezone, deviceDetails.timeFormat === '12-Hour-Format' ? 'h:mm:ss A' : 'H:mm:ss', barTime)}
                  </Text>
                )}
                <View style={[styles.timeBarButton, { backgroundColor: theme.colors.secondaryButtonBorder }]} />
              </Animated.View>
            )}
          </View>
        </View>
        <View style={styles.time}>
          <Text variant='labelMedium' style={{ color: theme.colors.label }}>
            {time}
          </Text>
        </View>
      </View>
      <View>
        {chartMode === enums.chartMode.live ? (
          <Text variant='titleSmall' style={{ color: theme.colors.primary }}>
            LIVE
          </Text>
        ) : (
          <TouchableOpacity onPress={() => onChangeChartMode(enums.chartMode.live)}>
            <PlayButton width={54} height={50} style={{ marginTop: constants.marginLarge }} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: constants.marginMedium,
    gap: 8
  },
  timeBarContainer: {
    justifyContent: 'center',
    alignItems: 'flex-start',
    flex: 1
  },
  timeBar: {
    width: '100%',
    justifyContent: 'center'
  },
  time: {
    position: 'absolute',
    top: 12
  },
  timeBarButtonView: {
    position: 'absolute',
    width: '100%',
    alignItems: 'flex-end'
  },
  timeBarButton: {
    width: 24,
    height: 24,
    borderWidth: 1,
    borderRadius: '50%'
  },
  timeBarLine: {
    width: '100%',
    height: 4,
    borderRadius: 10,
    overflow: 'hidden',
    flexDirection: 'row'
  },
  timeBarText: {
    position: 'absolute',
    bottom: 26
  }
});

export default TimeBar;
