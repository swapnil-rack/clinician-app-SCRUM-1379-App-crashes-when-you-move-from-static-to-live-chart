import { useFont } from '@shopify/react-native-skia';
import { View } from 'react-native';
import { useTheme } from 'react-native-paper';
import { CartesianChart, Line, Scatter } from 'victory-native';

import OpenSans from '../../assets/fonts/OpenSans-Regular.ttf';
import dateUtils from '../../helpers/dateUtils';

const MultiLineChart = ({ data, formatLabel, chartHeight, hideXLabel, hideYLabel, showICP = true, showMWA = true }) => {
  const theme = useTheme();
  const font = useFont(OpenSans, 12);

  const buildYAxesConfig = (theme, font) => {
    const yAxes = [];
    const showSingleAxisLine = (showICP && !showMWA) || (!showICP && showMWA);

    if (showICP) {
      yAxes.push({
        yKeys: ['meanICP'],
        axisSide: 'left',
        lineWidth: showSingleAxisLine ? 1 : 0,
        lineColor: theme.colors.outlineVariant,
        font: hideYLabel ? null : font
      });
    }
    if (showMWA) {
      yAxes.push({
        yKeys: ['mwa'],
        axisSide: 'right',
        lineWidth: showSingleAxisLine ? 1 : 0,
        lineColor: theme.colors.outlineVariant,
        font: hideYLabel ? null : font,
        labelColor: '#9B51E0',
        formatYLabel: (value) => {
          const rounded = Math.round(value * 10) / 10;
          return Number.isInteger(rounded) ? String(Math.floor(rounded)) : String(rounded.toFixed(1));
        }
      });
    }
    return yAxes;
  };

  const yAxes = buildYAxesConfig(theme, font);

  return (
    <View style={{ height: chartHeight, width: '100%' }}>
      <CartesianChart
        data={data}
        xKey='createdAt'
        yKeys={['meanICP', 'mwa']}
        {...(hideXLabel || hideYLabel ? {} : { axisOptions: { font } })}
        xAxis={{
          lineWidth: 0,
          font: hideXLabel ? null : font,
          ...(formatLabel && {
            formatXLabel: (t) => dateUtils.displayShortTime(t)
          })
        }}
        padding={{ right: showMWA ? 8 : 26, left: showICP ? 8 : 26, bottom: 8 }}
        yAxis={yAxes}
      >
        {({ points }) => {
          return (
            <>
              {showICP && (
                <>
                  <Line points={points['meanICP']} color={theme.colors.outlineVariant} strokeWidth={3.5} />
                  <Scatter points={points['meanICP']} shape='circle' radius={2.5} style='fill' color={theme.colors.surfaceVariant} />
                </>
              )}

              {showMWA && (
                <>
                  <Line points={points['mwa']} color={'#BB6BD9'} />
                  <Scatter points={points['mwa']} shape='square' radius={2.5} style='fill' color={'#BB6BD9'} />
                </>
              )}
            </>
          );
        }}
      </CartesianChart>
    </View>
  );
};

export default MultiLineChart;
