import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from 'react-native-paper';

import RoundPuckEnd from '../../assets/images/round_puck_end.svg';
import { HeightPercentage, WidthPercentage } from '../../helpers/ResponsiveDesign';

export default function PuckEnd() {
  const renderView = () => {
    return (
      <View style={styles.container}>
        <View
          style={{
            padding: 12
          }}
        >
          <Text variant='headlineMedium'>Puck connected to implant</Text>
        </View>
        <View style={styles.puck}>
          <RoundPuckEnd width={WidthPercentage(81)} height={HeightPercentage(41)} />
          <View style={styles.checkMark}>
            <Image source={require('../../assets/images/big_checkmark.png')} />
          </View>
        </View>
        <TouchableOpacity style={{ padding: 12 }}>
          <Text variant='headlineMedium' style={{ textAlign: 'center' }}>
            HYDROSENSE-51073264B32
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return <>{renderView()}</>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1.5,
    padding: 12
  },
  puck: {
    flex: 1,
    paddingVertical: 50,
    justifyContent: 'flex-end',
    alignItems: 'center'
  },
  checkMark: {
    position: 'absolute',
    bottom: HeightPercentage(36),
    right: WidthPercentage(8)
  }
});
