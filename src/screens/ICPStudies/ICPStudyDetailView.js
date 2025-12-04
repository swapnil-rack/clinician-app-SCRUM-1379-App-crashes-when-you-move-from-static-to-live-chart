import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from 'react-native-paper';

import HSIcon from '../../components/Icon';
import constants from '../../helpers/Constants';
import HSStyles from '../../helpers/Styles';

const ICPStudyDetailView = ({ navigation }) => {
  const theme = useTheme();
  const renderBackButton = () => {
    return (
      <View style={[styles.modalItem, HSStyles(theme).flexRowCenter]}>
        <HSIcon name='angle-left' color={theme.colors.disabled} onPress={() => navigation.goBack()} size={28} />
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text
            variant='labelLarge'
            style={{
              color: theme.colors.iconText,
              paddingLeft: constants.padding
            }}
          >
            Back
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <>
      {renderBackButton()}
      <View style={{ alignItems: 'center', flex: 1 }}>
        <Image source={require('../../assets/images/icp-study-report.png')} style={{ width: '100%', height: '100%' }} />
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  modalItem: {
    paddingVertical: constants.paddingSmall,
    paddingHorizontal: constants.paddingMedium,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
    elevation: 1
  }
});

export default ICPStudyDetailView;
