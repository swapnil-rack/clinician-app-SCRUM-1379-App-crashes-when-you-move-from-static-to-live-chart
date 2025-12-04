import { View, StyleSheet } from 'react-native';
import { useTheme } from 'react-native-paper';

import Constants from '../helpers/Constants';

const ActionButtons = ({ type, children, customStyle }) => {
  const theme = useTheme();

  if (type === 'bottomFixed') {
    return (
      <View style={styles(theme).bottomWrap}>
        <View style={styles(theme).buttons}>{children}</View>
      </View>
    );
  }

  return <View style={[styles(theme).buttons, { ...customStyle }]}>{children}</View>;
};

const styles = (theme) =>
  StyleSheet.create({
    buttons: {
      width: '100%',
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingTop: Constants.paddingSmall,
      paddingBottom: 4,
      paddingHorizontal: 1
    },
    bottomWrap: {
      paddingHorizontal: Constants.paddingSmall,
      paddingVertical: Constants.paddingSmall,
      backgroundColor: theme.colors.background
    }
  });

export default ActionButtons;
