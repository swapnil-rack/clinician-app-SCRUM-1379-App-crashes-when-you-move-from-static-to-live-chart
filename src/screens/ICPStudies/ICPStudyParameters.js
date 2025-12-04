import { TouchableOpacity, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { useSelector } from 'react-redux';

import DenseStudyParam from './DenseStudyParam'; // Import DenseStudyParam component
import RegularStudyParam from './RegularStudyParam';
import HSCard from '../../components/Card';
import IcpStudyHeader from '../../components/IcpStudyHeader';
import Constants from '../../helpers/Constants';
import Enums from '../../helpers/Enums';
import HSStyles from '../../helpers/Styles';

export default function ICPStudyParameters({ navigation }) {
  const theme = useTheme();
  const icpStudies = useSelector((state) => state.ChartReducer.icpStudies);

  const renderView = () => {
    return (
      <View style={{ padding: Constants.paddingMedium, flex: 1 }}>
        <Text variant='labelSmall' style={[HSStyles(theme).labelTextColor, { paddingBottom: Constants.padding }]}>
          NEW ICP STUDY
        </Text>
        <HSCard customStyle={{ borderWidth: 1, borderColor: theme.colors.disabled, marginBottom: Constants.marginLarge }}>
          <TouchableOpacity
            onPress={() => {
              navigation.navigate(Constants.screen.icpStudyType);
            }}
            style={{ paddingHorizontal: Constants.paddingSmall }}
          >
            <View style={HSStyles(theme).mainContainer}>
              <Text variant='bodyMedium'>Study Type</Text>
              <Text variant='titleSmall'>{icpStudies.icpType}</Text>
            </View>
          </TouchableOpacity>
        </HSCard>
        {icpStudies.icpType === Enums.studyType.regularStudy ? (
          <RegularStudyParam navigation={navigation} />
        ) : icpStudies.icpType === Enums.studyType.denseStudy ? (
          <DenseStudyParam navigation={navigation} />
        ) : null}
      </View>
    );
  };

  return (
    <View style={HSStyles(theme).container}>
      <IcpStudyHeader navigation={navigation} />
      {renderView()}
    </View>
  );
}
