import { Image, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import HSIcon from './Icon';
import Constants from '../helpers/Constants';

const PuckBottomButtons = () => {
  const theme = useTheme();

  return (
    <>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
            justifyContent: 'center'
          }}
        >
          <Image source={require('../assets/images/puckVibration.png')} />
          <Text
            variant='bodyMedium'
            style={{
              paddingLeft: Constants.padding,
              color: theme.colors.textVariant
            }}
          >
            Puck vibration ON
          </Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
            justifyContent: 'center'
          }}
        >
          <Image source={require('../assets/images/sound.png')} />
          <Text
            variant='bodyMedium'
            style={{
              paddingLeft: Constants.padding,
              color: theme.colors.textVariant
            }}
          >
            Display sound ON
          </Text>
        </View>
      </View>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          paddingTop: Constants.paddingMedium
        }}
      >
        <HSIcon name={'question'} size={16} color={'#828282'} />
        <Text
          variant='bodyMedium'
          style={{
            color: theme.colors.iconText,
            textAlign: 'center',
            paddingLeft: Constants.padding
          }}
        >
          Help
        </Text>
      </View>
    </>
  );
};

export default PuckBottomButtons;
