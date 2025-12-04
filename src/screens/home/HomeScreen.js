import { Image, Pressable, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import CustomLinearBtn from '../../components/CustomLinearBtn';
import Constants from '../../helpers/Constants';
import { setAuthenticate } from '../../redux/Slice/UserSlice';

const HomeScreen = ({ navigation }) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const authDetails = useSelector((state) => state.UserReducer.authDetails);

  const appliedGradientColors = theme.colors.gradientColor;

  return (
    <LinearGradient colors={appliedGradientColors} style={styles.flex}>
      <View style={styles.headerContainer}>
        <Text style={styles.title} variant='titleExtraLarge'>
          HydroSense
        </Text>
        <Image source={require('../../assets/images/bgicon.png')} style={styles.titleImage} resizeMode='contain' />
      </View>

      <Pressable
        onPress={() => {
          navigation.navigate(Constants.screen.pairingScreen);
        }}
      >
        <CustomLinearBtn
          title='Live ICP'
          description={'Use the HydroSense Puck to'}
          line={'connect to patient’s implant'}
          titleImage={require('../../assets/images/brainICP.png')}
          image={require('../../assets/images/round_reader_puck.png')}
        />
      </Pressable>
      <Pressable
        onPress={() => {
          if (authDetails && !authDetails.isAuthenticated) {
            dispatch(setAuthenticate({ isAuthModalVisible: true }));
          } else {
            navigation.navigate(Constants.screen.searchPatientRecord, {
              isICPStudyClick: false
            });
          }
        }}
      >
        <CustomLinearBtn
          title='Logbook'
          description={'Access patient’s record remotely'}
          titleImage={require('../../assets/images/logbookIcon.png')}
        />
      </Pressable>
      <Pressable
        onPress={() => {
          if (authDetails && !authDetails.isAuthenticated) {
            dispatch(setAuthenticate({ isAuthModalVisible: true }));
          } else {
            navigation.navigate(Constants.screen.searchPatientRecord, {
              isICPStudyClick: true
            });
          }
        }}
      >
        <CustomLinearBtn
          title='ICP Study'
          description={'Define study template'}
          titleImage={require('../../assets/images/homeStudyIcon.png')}
        />
      </Pressable>
    </LinearGradient>
  );
};
export default HomeScreen;
const styles = StyleSheet.create({
  flex: {
    flex: 1
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 0.5,
    borderColor: '#83DA7C',
    paddingBottom: 2,
    alignSelf: 'center',
    marginVertical: 40
  },
  title: {
    textAlign: 'center',
    color: '#000',
    paddingRight: Constants.padding
  },
  titleImage: {
    width: 50,
    height: 50
  }
});
