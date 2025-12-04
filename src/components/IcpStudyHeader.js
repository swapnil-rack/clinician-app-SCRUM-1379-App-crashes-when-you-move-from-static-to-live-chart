import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { useDispatch } from 'react-redux';

import HSIcon from './Icon';
import Constants from '../helpers/Constants';
import { clearHomeStudyIcpDetails } from '../redux/Slice/ChartSlice';

function IcpStudyHeader({ navigation }) {
  const theme = useTheme();
  const dispatch = useDispatch();

  return (
    <View style={styles(theme).headerContainer}>
      <TouchableOpacity
        style={styles(theme).headerView}
        onPress={() => {
          navigation.navigate(Constants.screen.icpStudies), dispatch(clearHomeStudyIcpDetails());
        }}
      >
        <HSIcon
          name='angle-left'
          color={theme.colors.disabled}
          onPress={() => {
            navigation.navigate(Constants.screen.icpStudies), dispatch(clearHomeStudyIcpDetails());
          }}
          size={16}
        />
        <Text variant='labelLarge' style={{ color: theme.colors.iconText, paddingLeft: Constants.padding }}>
          Cancel study
        </Text>
      </TouchableOpacity>
    </View>
  );
}

export default IcpStudyHeader;

const styles = (theme) =>
  StyleSheet.create({
    headerContainer: {
      backgroundColor: theme.colors.onPrimary,
      elevation: 4
    },
    headerView: {
      alignItems: 'center',
      flexDirection: 'row',
      padding: Constants.paddingSmall
    }
  });
