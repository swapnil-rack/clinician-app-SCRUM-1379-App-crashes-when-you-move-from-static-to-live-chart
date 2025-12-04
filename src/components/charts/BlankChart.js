import { DashPathEffect, useFont } from '@shopify/react-native-skia';
import { View } from 'react-native';
import { useTheme } from 'react-native-paper';
import { CartesianChart, Line, useChartTransformState } from 'victory-native';

import OpenSans from '../../assets/fonts/OpenSans-Regular.ttf';

const BlankChart = () => {
  const theme = useTheme();
  const font = useFont(OpenSans, 12);
  const yKeys = ['icp'];
  const { state } = useChartTransformState();

  return (
    <View style={{ flex: 1 }}>
      <CartesianChart
        data={[
          { time: '', icp: 0 },
          { time: '', icp: 0 }
        ]}
        xKey={'time'}
        yKeys={yKeys}
        padding={{ left: 12, right: 2 }}
        axisOptions={{ font }}
        transformState={state}
        transformConfig={{
          pinch: {
            enabled: false
          },
          pan: {
            enabled: false
          }
        }}
        xAxis={{
          lineWidth: 0,
          enableRescaling: true
        }}
        yAxis={[
          {
            tickValues: [-5, 0, 5, 10, 15, 20],
            font: font,
            lineWidth: 0
          }
        ]}
      >
        {({ points, yScale }) => {
          let visiblePoints = points[yKeys];
          const xAxisStartPosition = visiblePoints[0];
          const xAxisLastPosition = visiblePoints[visiblePoints.length - 1];
          return (
            <>
              <Line points={points.icp} color={theme.colors.iconText} strokeWidth={2} />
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
            </>
          );
        }}
      </CartesianChart>
    </View>
  );
};

export default BlankChart;
