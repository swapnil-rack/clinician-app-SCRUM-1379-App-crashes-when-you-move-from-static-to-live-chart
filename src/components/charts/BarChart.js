import { Rect, Text as SkiaText, useFont } from '@shopify/react-native-skia';
import _ from 'lodash';
import { View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { useSelector } from 'react-redux';
import { Bar, CartesianChart } from 'victory-native';

import OpenSans from '../../assets/fonts/OpenSans-Regular.ttf';
import enums from '../../helpers/Enums';
import utils from '../../helpers/Utils';

export default function BarChart({ data }) {
  const fontMedium = useFont(OpenSans, 14);
  const fontSmall = useFont(OpenSans, 10);
  const theme = useTheme();

  const lookupData = useSelector((state) => state.UserReducer.lookupData);

  const severityLevels = lookupData && _.filter(lookupData.codings, { type: enums.severityLevels });

  return (
    <View style={{ width: '100%', height: 300 }}>
      <Text
        variant='bodySmall'
        style={{
          position: 'absolute',
          top: 64,
          left: -28,
          transform: [{ rotate: '-90deg' }]
        }}
      >
        H/A Severity
      </Text>
      <Text variant='bodySmall' style={{ position: 'absolute', top: utils.screenHeight / 4.6, left: 8 }}>
        H/A
      </Text>
      <Text variant='bodySmall' style={{ position: 'absolute', top: utils.screenHeight / 3.8, left: 8 }}>
        Sxs
      </Text>
      <Text variant='bodySmall' style={{ position: 'absolute', top: utils.screenHeight / 3.3, left: 8 }}>
        Notes
      </Text>

      <CartesianChart
        data={data}
        xKey='startTime'
        yKeys={['maxSeverityCount']}
        domainPadding={{ top: 4, right: 24, left: 28 }}
        padding={{ bottom: 120, left: 24 }}
        axisOptions={{ fontSmall }}
        yAxis={[
          {
            font: fontSmall,
            axisSide: 'left',
            lineWidth: 0,
            domain: [0, 10],
            tickValues: [5, 10]
          }
        ]}
        xAxis={{
          lineWidth: 0
        }}
        renderOutside={({ xScale }) => {
          return (
            <>
              {fontMedium &&
                _.map(data, (val, index) => {
                  const rectX = xScale(val.startTime) - 12;
                  const rectWidth = 24;

                  const severityText = `${val.totalSeverityCount}`;
                  const symptomsText = `${val.totalSymptoms}`;
                  const notesText = `${val.totalNotes}`;

                  // Measure the width of the text using the font
                  const severityTextWidth = fontMedium.measureText(severityText).width;
                  const symptomsTextWidth = fontMedium.measureText(symptomsText).width;
                  const notesTextWidth = fontMedium.measureText(notesText).width;

                  // Calculate the centered x position for each text element
                  const centeredX = rectX + rectWidth / 2;
                  const xForSeverity = centeredX - severityTextWidth / 2;
                  const xForSymptoms = centeredX - symptomsTextWidth / 2;
                  const xForNotes = centeredX - notesTextWidth / 2;

                  return (
                    <Rect key={index} x={rectX} y={164} width={rectWidth} height={120} color={'#F2F2F2'}>
                      <SkiaText
                        x={xForSeverity}
                        y={utils.screenHeight / 4.2}
                        text={severityText}
                        font={fontMedium}
                        color={theme.colors.label}
                      />

                      <SkiaText
                        x={xForSymptoms}
                        y={utils.screenHeight / 3.6}
                        text={symptomsText}
                        font={fontMedium}
                        color={theme.colors.label}
                      />

                      <SkiaText x={xForNotes} y={utils.screenHeight / 3.1} text={notesText} font={fontMedium} color={theme.colors.label} />
                    </Rect>
                  );
                })}
            </>
          );
        }}
      >
        {({ points, chartBounds }) => {
          return points.maxSeverityCount.map((point, index) => {
            const severityColor = severityLevels ? utils.getDisplayColorByCode(severityLevels, point.yValue) : null;
            return (
              <Bar
                key={index}
                barCount={points.maxSeverityCount.length}
                points={[point]}
                chartBounds={chartBounds}
                animate={{ type: 'spring' }}
                color={`${severityColor}`}
                barWidth={24}
              />
            );
          });
        }}
      </CartesianChart>
    </View>
  );
}
