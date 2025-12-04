import _ from 'lodash';
import { StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Button, useTheme } from 'react-native-paper';

import Utils from '../helpers/Utils';

const HSButton = ({ text, onPress, width, disabled, loading }) => {
  const theme = useTheme();
  const buttonWidth = width ? width : Utils.screenWidth - 32;

  // Conditional gradient colors for the disabled state
  const disabledGradientColors = [theme.colors.outlineVariant, theme.colors.outlineVariant];
  const appliedGradientColors = disabled ? disabledGradientColors : theme.colors.gradientColors;
  const safeGradientColors = _.isArray(appliedGradientColors) ? appliedGradientColors : [appliedGradientColors];

  // Conditional button styles for the disabled state
  const buttonLabelStyle = disabled
    ? [theme.fonts.titleMedium, styles.label, { color: theme.colors.onPrimary }]
    : [theme.fonts.titleMedium, styles.label];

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
        <Button
          mode='contained'
          onPress={onPress}
          labelStyle={buttonLabelStyle}
          style={{
            backgroundColor: 'transparent',
            width: '100%'
          }}
          disabled={disabled} // Disable the button interaction
          loading={loading}
        >
          {text}
        </Button>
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
  label: {
    textAlign: 'center'
  }
});

export default HSButton;
