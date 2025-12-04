import _ from 'lodash';
import { Image, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Button, useTheme, Text } from 'react-native-paper';

import Constants from '../helpers/Constants';
import Utils from '../helpers/Utils';

const CustomLinearBtn = ({ title, description, onPress, image, titleImage, width, disabled, loading, line }) => {
  const theme = useTheme();
  const buttonWidth = width ? width : Utils.screenWidth - 32;

  // Conditional gradient colors for the disabled state
  const disabledGradientColors = [theme.colors.outlineVariant, theme.colors.outlineVariant];
  const appliedGradientColors = disabled ? disabledGradientColors : theme.colors.gradientColors;
  const safeGradientColors = _.isArray(appliedGradientColors) ? appliedGradientColors : [appliedGradientColors];

  // Conditional button styles for the disabled state
  const buttonLabelStyle = disabled
    ? [theme.fonts.titleMedium, styles(theme).label, { color: theme.colors.onPrimary }]
    : [theme.fonts.titleMedium, styles(theme).label];

  return (
    <View style={styles(theme).mainContainer}>
      <LinearGradient
        colors={safeGradientColors}
        style={[
          styles(theme).gradientContainer,
          {
            width: buttonWidth,
            borderColor: disabled ? theme.colors.outlineVariant : theme.colors.textVariant
          }
        ]}
      >
        <Button
          mode='contained'
          onPress={onPress}
          labelStyle={buttonLabelStyle}
          style={{
            backgroundColor: 'transparent'
          }}
          disabled={loading || disabled}
          loading={loading}
        >
          <View style={{ padding: Constants.paddingSmall }}>
            <View style={styles(theme).container}>
              <Image source={titleImage} style={styles(theme).titleImage} />
              <Text
                style={{
                  color: theme.colors.surface,
                  marginLeft: Constants.paddingLarge
                }}
                variant='titleExtraLarge'
              >
                {title}
              </Text>
            </View>
            {image && <Image source={image} style={styles(theme).image} />}

            <Text style={styles(theme).descriptionText} variant='displaySmall'>
              {description}
            </Text>
            {line && (
              <Text style={styles(theme).descriptionline} variant='displaySmall'>
                {line}
              </Text>
            )}
          </View>
        </Button>
      </LinearGradient>
    </View>
  );
};

const styles = (theme) =>
  StyleSheet.create({
    gradientContainer: {
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1
    },
    mainContainer: {
      justifyContent: 'center',
      alignItems: 'center',
      margin: Constants.marginSmall
    },
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center'
    },
    label: {
      textAlign: 'center'
    },
    image: {
      width: 52,
      height: 48,
      alignSelf: 'center',
      marginTop: Constants.marginLarge
    },
    titleImage: {
      width: 26,
      height: 26
    },
    descriptionText: {
      textAlign: 'center',
      color: theme.colors.surface,
      marginTop: Constants.marginLarge,
      width: '100%'
    },
    descriptionline: {
      textAlign: 'center',
      color: theme.colors.surface,
      width: '100%'
    }
  });

export default CustomLinearBtn;
