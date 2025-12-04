import { TouchableOpacity, View, StyleSheet } from 'react-native';
import { useTheme } from 'react-native-paper';

import HSIcon from './Icon';
import Constants from '../helpers/Constants';

const CustomSlider = ({ slideValue, onSlideLeft, onSlideRight }) => {
  //For Sliding Button
  const minValue = 0;
  const maxValue = 0.9;
  const theme = useTheme();

  const handleSlideLeft = () => {
    if (slideValue === minValue) {
      onSlideLeft(slideValue);
    } else {
      const selectedIndex = Constants.sliderValues.findIndex((x) => x === slideValue);
      const selectedItem = Constants.sliderValues[selectedIndex - 1];
      onSlideLeft(selectedItem);
    }
  };

  const handleSlideRight = () => {
    if (slideValue === maxValue) {
      onSlideRight(slideValue);
    } else {
      const selectedIndex = Constants.sliderValues.findIndex((x) => x === slideValue);
      const selectedItem = Constants.sliderValues[selectedIndex + 1];
      onSlideRight(selectedItem);
    }
  };

  return (
    <View style={styles(theme).container}>
      <TouchableOpacity onPress={handleSlideRight} style={{ padding: Constants.padding }} disabled={slideValue === maxValue}>
        <HSIcon name='minus' size={20} color={slideValue === maxValue ? theme.colors.outlineVariant : 'rgba(189, 189, 189, 1)'} />
      </TouchableOpacity>
      <View style={styles(theme).separator} />

      <TouchableOpacity onPress={handleSlideLeft} style={{ padding: Constants.padding }} disabled={slideValue === minValue}>
        <HSIcon name='plus' size={20} color={slideValue === minValue ? theme.colors.outlineVariant : 'rgba(189, 189, 189, 1)'} />
      </TouchableOpacity>
    </View>
  );
};

const styles = (theme) =>
  StyleSheet.create({
    container: {
      borderRadius: 5,
      elevation: 4,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: StyleSheet.hairlineWidth,
      backgroundColor: theme.colors.onPrimary
    },
    separator: {
      backgroundColor: theme.colors.outlineVariant,
      width: 1,
      height: 24,
      marginHorizontal: 4
    }
  });

export default CustomSlider;
