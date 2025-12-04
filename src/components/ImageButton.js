import _ from 'lodash';
import { StyleSheet, View, Image, TouchableOpacity } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Text, useTheme } from 'react-native-paper';

import Utils from '../helpers/Utils';

const ImageButton = ({
  text,
  onPress,
  width,
  disabled,
  iconSource = null, // Accept an image source instead of an icon name
  iconStyle = {}
}) => {
  const theme = useTheme();
  const buttonWidth = width ? width : Utils.screenWidth - 32;

  // Conditional gradient colors for the disabled state
  const disabledGradientColors = [theme.colors.outlineVariant, theme.colors.outlineVariant];
  const appliedGradientColors = disabled ? disabledGradientColors : theme.colors.gradientColors;
  const safeGradientColors = _.isArray(appliedGradientColors) ? appliedGradientColors : [appliedGradientColors];

  // Conditional button styles for the disabled state
  const buttonLabelStyle = [theme.fonts.titleMedium, styles.label, { color: theme.colors.onPrimary }];

  return (
    <View style={{ justifyContent: 'center', alignItems: 'center' }}>
      <LinearGradient
        colors={safeGradientColors}
        style={[
          styles.gradientContainer,
          {
            width: buttonWidth,
            borderColor: disabled ? theme.colors.outlineVariant : theme.colors.textVariant,
            elevation: disabled ? 0 : 4
          }
        ]}
      >
        <TouchableOpacity onPress={onPress} disabled={disabled} style={[styles.buttonContainer, { width: '100%' }]}>
          {iconSource && <Image source={iconSource} style={[{ marginRight: 8 }, iconStyle]} resizeMode='contain' />}
          <View style={{ justifyContent: 'center', alignItems: 'center' }}>
            <Text style={buttonLabelStyle}>{text}</Text>
          </View>
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  gradientContainer: {
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12
  },
  label: {
    textAlign: 'center'
  }
});

export default ImageButton;
