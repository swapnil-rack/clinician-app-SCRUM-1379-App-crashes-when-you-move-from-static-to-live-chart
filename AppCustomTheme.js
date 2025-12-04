import { Dimensions, Platform, PixelRatio } from 'react-native';
import { configureFonts } from 'react-native-paper';

const fontRegular = 'OpenSans-Regular';
const fontBold = 'OpenSans-Bold';
const fontOutline = 'OpenSans-Outline';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// based on iphone 5s's scale
const scale = SCREEN_WIDTH / 400;

const getFontSize = (size) => {
  const newSize = size * scale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

// custom theme
const fontConfig = {
  default: {
    fontFamily: fontRegular,
    fontSize: getFontSize(14),
    letterSpacing: 0.05
  },
  displaySmall: {
    fontFamily: fontRegular,
    fontSize: getFontSize(16),
    lineHeight: getFontSize(16) + 8
  },
  displayMedium: {
    fontFamily: fontRegular,
    fontSize: getFontSize(70),
    lineHeight: getFontSize(70),
    fontWeight: 700
  },
  displayMediumOutline: {
    fontFamily: fontOutline,
    fontSize: getFontSize(72),
    lineHeight: getFontSize(72)
  },
  displayLarge: {
    fontFamily: fontRegular,
    fontWeight: 700,
    fontSize: getFontSize(120),
    lineHeight: getFontSize(120)
  },
  headlineSmall: {
    fontFamily: fontRegular,
    fontSize: getFontSize(24),
    lineHeight: 27.6
  },
  headlineMedium: {
    fontFamily: fontRegular,
    fontWeight: 500,
    fontSize: getFontSize(24),
    lineHeight: getFontSize(24) + 8,
    color: '#3d3d3d'
  },
  headlineLarge: {
    fontFamily: fontBold,
    fontWeight: 700,
    fontSize: getFontSize(32),
    lineHeight: getFontSize(32) + 8
  },
  titleSmall: {
    fontSize: getFontSize(16),
    fontWeight: 700,
    fontFamily: fontRegular,
    lineHeight: getFontSize(18.4)
  },
  titleMedium: {
    fontSize: getFontSize(18),
    fontFamily: fontRegular,
    fontWeight: 700,
    lineHeight: 20.7
  },
  titleExtraLarge: {
    fontSize: getFontSize(36),
    fontFamily: fontRegular,
    lineHeight: getFontSize(36) + 10
  },
  titleLarge: {
    fontSize: getFontSize(24),
    fontFamily: fontRegular,
    lineHeight: getFontSize(32)
  },
  labelSmall: {
    fontFamily: fontRegular,
    fontWeight: 700,
    fontSize: getFontSize(12),
    lineHeight: getFontSize(12) + 8,
    color: '#828282'
  },
  labelMedium: {
    fontFamily: fontRegular,
    fontWeight: 700,
    fontSize: getFontSize(14),
    lineHeight: getFontSize(14) + 6
  },
  labelLarge: {
    fontFamily: fontRegular,
    fontWeight: 400,
    fontSize: getFontSize(16),
    lineHeight: getFontSize(16) + 4
  },
  labelExtraLarge: {
    fontFamily: fontRegular,
    fontWeight: 400,
    fontSize: getFontSize(48),
    lineHeight: getFontSize(48) + 4
  },
  labelExtraLargeOutline: {
    fontFamily: fontOutline,
    fontSize: getFontSize(48),
    lineHeight: getFontSize(48) + 4
  },
  bodySmall: {
    fontSize: getFontSize(12),
    fontFamily: fontRegular,
    lineHeight: getFontSize(12) + 8,
    color: '#828282'
  },
  bodyMedium: {
    fontFamily: fontRegular,
    fontSize: getFontSize(14),
    lineHeight: getFontSize(14) + 8
  },
  bodyLarge: {
    fontFamily: fontRegular,
    fontSize: getFontSize(16),
    fontWeight: 300,
    lineHeight: 22
  }
};

function getCustomLightTheme(theme) {
  return {
    ...theme,
    fonts: configureFonts({ config: fontConfig }),
    roundness: 4,
    colors: {
      ...theme.colors,
      background: '#F9F9F9',
      backgroundVariant: '#F2F2F2',
      surface: '#FFFFFF',
      surfaceVariant: '#333333',
      primary: '#49A542',
      secondary: '#49A542',
      shadow: 'rgba(0, 0, 0, 0.3)',
      outline: '#BDBDBD',
      outlineVariant: '#E0E0E0',
      text: '#000000',
      textVariant: '#828282',
      success: '#008000',
      iconText: '#2F80ED',
      icon: '#5BA1FF',
      lightVariant: '#3b3b3b',
      disabled: '#ABA8A8',
      label: '#4F4F4F',
      headerBackground: '#FCCEAD',
      secondaryButtonBorder: '#83DA7C',
      secondaryButtonBackground: '#F4FBF3',
      bannerBackgroundPrimary: '#F4F6FF',
      bannerBackgroundSecondary: '#F8EBCE',
      gradientColors: ['#50B948', '#32B37F'],
      gradientColor: ['#FFFFFF', '#E2F7E0', '#B7E2B3']
    }
  };
}

export default {
  getCustomLightTheme
};
