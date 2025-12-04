import { useEffect, useState } from 'react';

import _ from 'lodash';
import { Image, View } from 'react-native';
import { Divider, RadioButton, Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import HSCard from '../../components/Card';
import Dropdown from '../../components/Dropdown';
import HSButton from '../../components/HSButton';
import IcpStudyHeader from '../../components/IcpStudyHeader';
import Constants from '../../helpers/Constants';
import Enums from '../../helpers/Enums';
import HSStyles from '../../helpers/Styles';
import { clearHomeStudyIcpDetails, setHomeStudyIcpDetails } from '../../redux/Slice/ChartSlice';
import apiService from '../../service/ApiService';

export default function ICPStudyType({ navigation }) {
  const theme = useTheme();
  const dispatch = useDispatch();
  const [selectedStudyType, setSelectedStudyType] = useState(Enums.studyType.regularStudy);
  const [seletctedTemplate, setSelectedTemplate] = useState();
  const [templateList, setTemplateList] = useState();

  const organization = useSelector((state) => state.UserReducer.organization);
  const icpStudies = useSelector((state) => state.ChartReducer.icpStudies);

  useEffect(() => {
    if (icpStudies.icpType) {
      setSelectedStudyType(icpStudies.icpType);
    }
  }, [icpStudies.icpType]);

  useEffect(() => {
    getIcpTemplates();
  }, []);

  const getIcpTemplates = async () => {
    const { data } = await apiService.getIcpTemplatesAsync(organization.owner);
    if (data) {
      const templates = _.map(data, (template) => ({
        label: template.name,
        value: template._id
      }));
      setSelectedTemplate(templates[0].value);
      setTemplateList(templates);
    }
  };

  const onInputChange = (value) => {
    setSelectedStudyType(value);
  };

  const onNextClick = () => {
    if (selectedStudyType !== icpStudies.icpType) {
      dispatch(clearHomeStudyIcpDetails());
      dispatch(setHomeStudyIcpDetails({ templateList: templateList }));
    }
    if (selectedStudyType === Enums.studyType.useTempate) {
      dispatch(setHomeStudyIcpDetails({ templateList: templateList }));
      navigation.navigate(Constants.screen.templateReviewSettings, { seletctedTemplateId: seletctedTemplate });
    } else {
      dispatch(setHomeStudyIcpDetails({ templateList: templateList, icpType: selectedStudyType }));
      navigation.navigate(Constants.screen.icpStudyParameters);
    }
  };

  const renderView = () => {
    return (
      <View style={{ padding: Constants.paddingMedium, flex: 1, paddingVertical: Constants.padding }}>
        <Text variant='labelSmall' style={[HSStyles(theme).labelTextColor, { paddingVertical: Constants.paddingSmall }]}>
          NEW ICP STUDY
        </Text>

        <HSCard
          customStyle={{ borderRadius: 10, backgroundColor: theme.colors.onPrimary, borderWidth: 2, borderColor: theme.colors.disabled }}
          padding={0}
        >
          <View style={{ padding: Constants.paddingLarge }}>
            <Text variant='headlineSmall' style={{ paddingVertical: Constants.padding, paddingHorizontal: Constants.padding }}>
              Select study type
            </Text>

            <RadioButton.Group onValueChange={(itemValue) => onInputChange(itemValue)} value={selectedStudyType}>
              <View>
                <View style={{ flexDirection: 'row', alignItems: 'center', paddingTop: Constants.paddingMedium }}>
                  <RadioButton.Android value={Enums.studyType.regularStudy} color={theme.colors.primary} />
                  <Text variant='titleSmall' style={{ paddingHorizontal: Constants.padding }}>
                    Regular Study
                  </Text>
                </View>

                <View style={{ flexDirection: 'column', paddingHorizontal: 25 }}>
                  <Text variant='bodyLarge' style={{ paddingHorizontal: Constants.paddingLarge }}>
                    Implant Captures short ICP
                  </Text>
                  <Text variant='bodyLarge' style={{ paddingHorizontal: Constants.paddingLarge }}>
                    measurements at regular
                  </Text>
                  <Text variant='bodyLarge' style={{ paddingHorizontal: Constants.paddingLarge }}>
                    intervals, for up to 24 hours.
                  </Text>
                  <View style={{ paddingVertical: Constants.paddingMedium, paddingLeft: Constants.paddingLarge }}>
                    <Image source={require('../../assets/images/intermitent.png')} style={{ width: '100%' }} />
                  </View>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', paddingTop: Constants.paddingLarge }}>
                  <RadioButton.Android value={Enums.studyType.denseStudy} color={theme.colors.primary} />
                  <Text variant='titleSmall' style={{ paddingHorizontal: Constants.padding }}>
                    Dense Study
                  </Text>
                </View>

                <View style={{ flexDirection: 'column', paddingHorizontal: 25 }}>
                  <Text variant='bodyLarge' style={{ paddingHorizontal: Constants.paddingLarge }}>
                    Implant records a continuous
                  </Text>
                  <Text variant='bodyLarge' style={{ paddingHorizontal: Constants.paddingLarge }}>
                    waveform, for up to 2 hours.
                  </Text>
                  <View style={{ paddingVertical: Constants.paddingMedium, paddingLeft: Constants.paddingLarge }}>
                    <Image source={require('../../assets/images/sense_trace.png')} style={{ width: '100%' }} />
                  </View>
                </View>
                {templateList ? (
                  <View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', paddingTop: Constants.paddingLarge }}>
                      <RadioButton.Android value={Enums.studyType.useTempate} color={theme.colors.primary} />
                      <Text variant='titleSmall' style={{ paddingHorizontal: Constants.padding }}>
                        Use template
                      </Text>
                    </View>
                    <View style={{ paddingLeft: 42 }}>
                      <Dropdown
                        options={templateList}
                        selectedValue={seletctedTemplate}
                        onValueChange={(value) => {
                          const templateItem = _.find(templateList, { label: value });
                          setSelectedTemplate(templateItem.value);
                        }}
                        isEnabled={selectedStudyType === Enums.studyType.useTempate}
                      />
                    </View>
                  </View>
                ) : (
                  <>
                    <View style={{ flexDirection: 'row', alignItems: 'center', paddingTop: Constants.paddingLarge }}>
                      <RadioButton.Android
                        value={Enums.studyType.denseStudy}
                        color={theme.colors.outlineVariant}
                        style={{ borderColor: theme.colors.outlineVariant }}
                        disabled={!templateList}
                      />
                      <Text variant='titleSmall' style={{ paddingHorizontal: Constants.padding, color: theme.colors.outlineVariant }}>
                        Use template
                      </Text>
                    </View>
                    <Text style={{ paddingLeft: 42, color: theme.colors.outlineVariant }}>n/a</Text>
                  </>
                )}
              </View>
            </RadioButton.Group>
          </View>
          <Divider />
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', padding: Constants.paddingMedium }}>
            <HSButton text={'Next'} width={'auto'} onPress={() => onNextClick()} />
          </View>
        </HSCard>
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
