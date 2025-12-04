import { Image, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import HSButton from '../../components/HSButton';
import Constants from '../../helpers/Constants';
import HSStyles from '../../helpers/Styles';

export default function ImplantInPatient({ navigation }) {
  const theme = useTheme();

  const renderView = () => {
    return (
      <View
        style={{
          padding: Constants.paddingMedium,
          flex: 1,
          justifyContent: 'space-between'
        }}
      >
        <View>
          <Text variant='headlineLarge'>Has this HydroSense device been implanted in the patient?</Text>
        </View>
        <View style={{ alignItems: 'center' }}>
          <Image source={require('../../assets/images/sensor.png')} />
        </View>
        <View>
          <View style={{ paddingBottom: Constants.paddingLarge }}>
            <HSButton text={'No, not implanted yet'} onPress={() => navigation.navigate(Constants.screen.scanPreImplantationChart)} />
          </View>
          <HSButton text={'Yes, implanted'} onPress={() => navigation.navigate(Constants.screen.addPatientInfo)} />
        </View>
      </View>
    );
  };

  return <View style={HSStyles(theme).container}>{renderView()}</View>;
}
