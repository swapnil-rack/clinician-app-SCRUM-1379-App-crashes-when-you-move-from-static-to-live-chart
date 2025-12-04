import { View } from 'react-native';
import { Text } from 'react-native-paper';

import ScrollView from '../../components/ScrollView';
import Constants from '../../helpers/Constants';

export default function PatientInfo() {
  const renderView = () => {
    return (
      <View style={{ padding: Constants.paddingMedium, flex: 1 }}>
        <Text variant='headlineSmall' style={{ paddingRight: Constants.padding }}>
          Patient Info
        </Text>
        <Text>Coming Soon</Text>
      </View>
    );
  };

  return <ScrollView>{renderView()}</ScrollView>;
}
