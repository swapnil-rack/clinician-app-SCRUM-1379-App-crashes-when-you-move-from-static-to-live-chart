import { View } from 'react-native';
import { useTheme } from 'react-native-paper';

import Constants from '../helpers/Constants';

const HSCard = ({ children, customStyle, padding = Constants.padding }) => {
  const theme = useTheme();

  return <View style={{ borderRadius: 10, backgroundColor: theme.colors.onPrimary, padding: padding, ...customStyle }}>{children}</View>;
};

export default HSCard;
