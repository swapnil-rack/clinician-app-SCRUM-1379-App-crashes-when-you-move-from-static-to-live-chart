import { useEffect, useState } from 'react';

import _ from 'lodash';
import { TouchableOpacity } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import ActionButtons from '../../components/ActionButtons';
import HSButton from '../../components/HSButton';
import HSTextInput from '../../components/HSTextInput';
import Constants from '../../helpers/Constants';
import HSStyles from '../../helpers/Styles';
import utils from '../../helpers/Utils';
import { setHomeStudyIcpDetails } from '../../redux/Slice/ChartSlice';
import apiService from '../../service/ApiService';

export default function TemplateModal({ onClose, onSave, orderedData }) {
  const theme = useTheme();
  const dispatch = useDispatch();
  const [templateName, setTemplateName] = useState('Untitled template 1');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState();
  const icpStudies = useSelector((state) => state.ChartReducer.icpStudies);
  const organization = useSelector((state) => state.UserReducer.organization);

  useEffect(() => {
    if (icpStudies && icpStudies.templateList) {
      const templateLabels = _.map(icpStudies.templateList, 'label');
      const uniqueTemplateName = utils.generateUniqueName(templateLabels);
      setTemplateName(uniqueTemplateName);
    }
  }, []);

  const onOkayClick = async () => {
    setIsLoading(true);
    const studyTemplate = orderedData || icpStudies;

    const apiJson = {
      name: templateName,
      organizationId: organization.owner,
      studyType: studyTemplate.studyType ?? studyTemplate.icpType,
      studyDuration: studyTemplate.studyDuration,
      measurementLength: studyTemplate.measurementLength ?? studyTemplate.icpLength,
      scanFrequency: studyTemplate.scanFrequency,
      totalMeasurements: studyTemplate.totalMeasurements ?? studyTemplate.numberofMeasurments,
      canLogSymptoms: studyTemplate.canLogSymptoms ?? studyTemplate.symptomLog,
      preStartTime: studyTemplate.preStartTime ?? studyTemplate.preSetStartTime
    };
    const { data, error } = await apiService.saveIcpStudyAsync(apiJson);
    if (data) {
      const payload = { templateName, icpStudiesId: data };
      onSave ? onSave(payload) : dispatch(setHomeStudyIcpDetails(payload));
      onClose();
      setIsLoading(false);
    } else if (error) {
      setError(error.name);
    }
  };

  const onTemplateNameSave = (name) => {
    setTemplateName(name);
    setError();
  };

  return (
    <>
      <Text variant='headlineMedium'>Save as Template</Text>
      <Text variant='bodyLarge' style={{ paddingTop: Constants.padding }}>
        Name your study template.
      </Text>
      <HSTextInput
        name={'templateName'}
        value={templateName}
        mode='outlined'
        placeholder={'Enter template Name'}
        onChangeText={(value) => onTemplateNameSave(value)}
        paddingTop={Constants.paddingSmall}
        maxLength={25}
      />
      {error ? <Text style={HSStyles(theme).error}>{error}</Text> : null}
      <ActionButtons customStyle={{ paddingTop: Constants.paddingLarge }}>
        <TouchableOpacity
          style={{
            backgroundColor: theme.colors.secondaryButtonBackground,
            borderWidth: 2,
            borderColor: theme.colors.secondaryButtonBorder,
            borderRadius: 8,
            paddingHorizontal: Constants.paddingLarge,
            justifyContent: 'center',
            alignItems: 'center'
          }}
          onPress={() => {
            setTemplateName(), onClose();
          }}
        >
          <Text style={[theme.fonts.titleMedium, { color: theme.colors.secondaryButtonBorder }]}>Cancel</Text>
        </TouchableOpacity>
        <HSButton text={'Okay'} width={'100%'} disabled={!templateName} onPress={onOkayClick} loading={isLoading} />
      </ActionButtons>
    </>
  );
}
