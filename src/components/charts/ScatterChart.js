import { useState } from 'react';

import { multiply4, scale, useFont } from '@shopify/react-native-skia';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useTheme } from 'react-native-paper';
import { CartesianChart, Scatter, useChartTransformState } from 'victory-native';

import OpenSans from '../../assets/fonts/OpenSans-Regular.ttf';
import constants from '../../helpers/Constants';
import dateUtils from '../../helpers/dateUtils';
import HSIcon from '../Icon';

const ScatterChart = ({ data, xKey, yKeys, isScalingEnabled, hideXLabel, hideYLabel, formatLabel }) => {
  const theme = useTheme();
  const font = useFont(OpenSans, 12);
  const { state } = useChartTransformState();
  const defaultScale = 1;
  const defaultZoomOut = 0.5;
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);

  const handleZoomIn = () => {
    if (state.matrix.value[0] < defaultScale) {
      state.matrix.value = multiply4(state.matrix.value, scale(1.5, 1.5, 1, { x: width / 2, y: height / 2 }));
    }
  };

  const handleZoomOut = () => {
    if (state.matrix.value[0] > defaultZoomOut) {
      state.matrix.value = multiply4(state.matrix.value, scale(0.75, 0.75, 1, { x: width / 2, y: height / 2 }));
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <CartesianChart
        data={data}
        xKey={xKey}
        yKeys={yKeys}
        {...(hideXLabel || hideYLabel ? {} : { axisOptions: { font } })}
        transformState={state}
        transformConfig={{
          pinch: {
            enabled: false
          },
          pan: {
            enabled: false
          }
        }}
        {...(hideXLabel || hideYLabel ? {} : { padding: { left: 8, bottom: 8 } })}
        onChartBoundsChange={({ top, left, right, bottom }) => {
          setWidth(right - left);
          setHeight(bottom - top);
        }}
        xAxis={{
          lineWidth: 0,
          labelOffset: 4,
          font: hideXLabel ? null : font,
          enableRescaling: true,
          ...(formatLabel && {
            formatXLabel: (t) => dateUtils.displayShortTime(t)
          })
        }}
        yAxis={[
          {
            lineWidth: 0,
            font: hideYLabel ? null : font,
            labelOffset: 4,
            enableRescaling: true
          }
        ]}
      >
        {({ points }) => {
          return <Scatter points={points[yKeys]} shape='circle' radius={4} style='fill' color={theme.colors.label} />;
        }}
      </CartesianChart>
      {isScalingEnabled && (
        <View style={styles(theme).button}>
          <TouchableOpacity
            onPress={handleZoomIn}
            style={{
              borderRightWidth: 1,
              borderColor: theme.colors.textVariant,
              paddingVertical: 4,
              paddingHorizontal: constants.paddingMedium
            }}
          >
            <HSIcon name='add' size={30} color={theme.colors.textVariant} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleZoomOut}
            style={{ borderColor: theme.colors.textVariant, paddingVertical: 4, paddingHorizontal: constants.paddingMedium }}
          >
            <HSIcon name='minus' size={30} color={theme.colors.textVariant} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = (theme) =>
  StyleSheet.create({
    button: {
      flexDirection: 'row',
      borderWidth: 1,
      borderColor: theme.colors.textVariant,
      borderRadius: 4,
      position: 'absolute',
      top: 10,
      right: 10,
      justifyContent: 'space-around',
      alignItems: 'center',
      backgroundColor: theme.colors.onPrimary
    }
  });

export default ScatterChart;
