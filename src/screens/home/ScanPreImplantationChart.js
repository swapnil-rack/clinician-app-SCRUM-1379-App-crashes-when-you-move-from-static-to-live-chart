import Slider from '@react-native-community/slider';
import { TouchableOpacity, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { useSelector } from 'react-redux';

import BlankChart from '../../components/charts/BlankChart';
import HSIcon from '../../components/Icon';
import ImageButton from '../../components/ImageButton';
import Constants from '../../helpers/Constants';
import HSStyles from '../../helpers/Styles';
import utils from '../../helpers/Utils';

export default function ScanPreImplantationChart({ navigation }) {
  const theme = useTheme();
  const icpUnit = useSelector((state) => state.ChartReducer.icpUnit);

  const renderICPLog = () => {
    return (
      <View style={{ alignItems: 'center' }}>
        <Text variant='displayLarge'>{'0.0'}</Text>
        <View style={{ flexDirection: 'row', paddingBottom: 12 }}>
          <Text variant='titleMedium' style={{ color: theme.colors.textVariant }}>
            {icpUnit}
          </Text>
          <Text variant='displaySmall'> ICP</Text>
        </View>
      </View>
    );
  };

  return (
    <View
      style={{
        flex: 1
      }}
    >
      <View
        style={{
          borderBottomWidth: 1,
          borderBottomColor: '#DEE2F4'
        }}
      >
        <TouchableOpacity
          style={[
            HSStyles(theme).flexRowCenter,
            {
              paddingVertical: Constants.paddingSmall,
              paddingHorizontal: Constants.paddingMedium
            }
          ]}
          onPress={() => navigation.goBack()}
        >
          <HSIcon name='angle-left' color={theme.colors.disabled} onPress={() => navigation.goBack()} size={16} />
          <Text variant='labelLarge' style={{ color: theme.colors.iconText, paddingLeft: Constants.padding }}>
            Back
          </Text>
        </TouchableOpacity>
      </View>
      <View style={{ height: utils.screenHeight / 2 }}>
        <BlankChart />
      </View>
      <View style={{ flex: 1, justifyContent: 'space-evenly' }}>
        <View
          style={{
            justifyContent: 'center',
            flexDirection: 'row',
            alignItems: 'center',
            paddingTop: Constants.paddingSmall
          }}
        >
          <HSIcon name='plus' size={24} color={theme.colors.outlineVariant} style={{ paddingRight: Constants.paddingMedium }} />
          <View
            style={{
              width: '70%',
              height: 16,
              backgroundColor: theme.colors.backgroundVariant,
              borderRadius: 8,
              borderColor: theme.colors.outline,
              borderWidth: 1
            }}
          >
            <Slider
              style={{ height: 16 }}
              minimumTrackTintColor={theme.colors.backgroundVariant}
              maximumTrackTintColor={theme.colors.backgroundVariant}
              step={0.15}
              disabled={true}
              value={0.3}
              thumbTintColor={theme.colors.disabled}
              thumbImage={require('../../assets/images/thumbSlider.png')}
            />
          </View>
          <HSIcon name='minus' size={24} color={theme.colors.outlineVariant} style={{ paddingLeft: Constants.paddingMedium }} />
        </View>
        {renderICPLog()}
        <ImageButton
          iconSource={require('../../assets/images/brainICP.png')}
          iconStyle={{ width: 30, height: 30 }}
          text='Save ICP to log'
          disabled={true}
        />
      </View>
    </View>
  );
}
