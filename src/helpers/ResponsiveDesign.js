import { Dimensions } from 'react-native';

const { height, width } = Dimensions.get('window');

export function HeightPercentage(percent) {
  const heightPercent = (percent * height) / 100;
  return Math.round(heightPercent);
}

// Responsive Width Percentage
export function WidthPercentage(percent) {
  const widthPercent = (percent * width) / 100;
  return Math.round(widthPercent);
}
