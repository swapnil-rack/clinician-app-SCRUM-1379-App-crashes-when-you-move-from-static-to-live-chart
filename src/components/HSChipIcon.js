import { Image, StyleSheet, TouchableOpacity } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from 'react-native-paper';

const HSChipIcon = ({ imageSourceSelected, imageSource, onPress, selected, chipStyle }) => {
  const theme = useTheme();
  return selected ? (
    <TouchableOpacity onPress={onPress}>
      <LinearGradient colors={['#A1EB9E', theme.colors.secondaryButtonBorder]} style={[styles.gradientContainer, chipStyle]}>
        <Image source={imageSourceSelected} />
      </LinearGradient>
    </TouchableOpacity>
  ) : (
    <TouchableOpacity style={[styles.chip, chipStyle]} onPress={onPress}>
      <Image source={imageSource} />
    </TouchableOpacity>
  );
};

export default HSChipIcon;

const styles = StyleSheet.create({
  chip: {
    borderColor: '#4CAF50',
    borderWidth: 1,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
    elevation: 4
  },
  gradientContainer: {
    borderRadius: 8,
    alignItems: 'center',
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#828282',
    elevation: 4
  }
});
