import { DashPathEffect, useFont } from '@shopify/react-native-skia';
import { View } from 'react-native';
import { useTheme } from 'react-native-paper';
import { CartesianChart, Line } from 'victory-native';

import OpenSans from '../../assets/fonts/OpenSans-Regular.ttf';
import constants from '../../helpers/Constants';

const ICPLineChart = ({ data, padding, xKey, yKeys }) => {
  const theme = useTheme();
  const font = useFont(OpenSans, 12);

  const timeInSeconds = data.length / constants.dataPerSecond;

  return (
    <View style={{ flex: 1 }}>
      <CartesianChart
        data={data}
        xKey={xKey}
        yKeys={yKeys}
        padding={padding}
        axisOptions={{ font }}
        xAxis={{
          lineWidth: 0,
          font: font,
          formatXLabel: (value) => {
            return `${value / 10}`;
          },
          tickCount: timeInSeconds > constants.ICPLength[1].value ? 6 : 10
        }}
        yAxis={[
          {
            font: font,
            lineWidth: 0
          }
        ]}
      >
        {({ points, yScale }) => {
          const pointsArray = points[yKeys];
          const xAxisStartPosition = pointsArray[0];
          const xAxisLastPosition = pointsArray[pointsArray.length - 1];
          return (
            <>
              <Line points={points.icp} color={theme.colors.iconText} strokeWidth={1} />
              <Line
                points={[
                  { x: xAxisStartPosition?.x, y: yScale(0) },
                  { x: xAxisLastPosition?.x, y: yScale(0) }
                ]}
                color={theme.colors.label}
                strokeWidth={1}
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

export default ICPLineChart;
