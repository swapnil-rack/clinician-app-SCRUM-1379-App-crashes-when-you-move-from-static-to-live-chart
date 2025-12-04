import { useEffect, useState } from 'react';

import _ from 'lodash';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import TemplateModal from './TemplateModal';
import ConfirmDialog from '../../components/ConfirmDialog';
import HSButton from '../../components/HSButton';
import HSModal from '../../components/HSModal';
import Loader from '../../components/Loader';
import constants from '../../helpers/Constants';
import dateUtils from '../../helpers/dateUtils';
import enums from '../../helpers/Enums';
import Enums from '../../helpers/Enums';
import HSStyles from '../../helpers/Styles';
import { setHomeStudyIcpDetails } from '../../redux/Slice/ChartSlice';
import apiService from '../../service/ApiService';

const OrderedHomeStudyDetail = ({ navigation, route }) => {
  const {
    icpStudyDetails: { homeStudyId, homeStudyDetails }
  } = route.params || '';
  const theme = useTheme();
  const dispatch = useDispatch();
  const organization = useSelector((state) => state.UserReducer.organization);
  const deviceDetails = useSelector((state) => state.UserReducer.deviceDetails);
  const initState = {
    templateName: null,
    icpStudiesId: null
  };
  const [templateDetail, setTemplateDetail] = useState(initState);
  const [isButtonLoading, setIsButtonLoading] = useState(false);
  const [modalState, setModalState] = useState({
    cancelStudy: false,
    isTemplateVisible: false
  });
  const timezone = Enums.timezones[deviceDetails.timeZone];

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
      dispatch(setHomeStudyIcpDetails({ templateList: templates }));
    }
  };

  const openModal = (type) => {
    setModalState((prev) => ({ ...prev, [type]: true }));
  };

  const closeModal = (type) => {
    setModalState((prev) => ({ ...prev, [type]: false }));
  };

  const onCancelTemplate = async () => {
    const { data } = await apiService.deleteHomeStudyTemplateAsync(templateDetail.icpStudiesId);
    if (data) {
      setTemplateDetail(initState);
    }
  };

  const onCancelStudy = async () => {
    setIsButtonLoading(true);
    const apiJson = {
      _id: homeStudyId,
      status: enums.icpStudyStatus.Cancelled,
      stage: enums.stage.ordered
    };
    const { data } = await apiService.updateHomeStudyStatusAsync(apiJson);
    if (data) {
      closeModal('cancelStudy');
      navigation.navigate(constants.screen.icpStudies);
    }
    setIsButtonLoading(false);
  };

  const LabelValueView = ({ label, value }) => {
    return (
      <View style={[HSStyles(theme).flexRowCenter, { paddingBottom: constants.paddingSmall }]}>
        <Text variant='bodyMedium' style={{ paddingRight: constants.padding, color: theme.colors.textVariant }}>
          {label}
        </Text>
        <Text
          variant='labelLarge'
          numberOfLines={2}
          style={{
            flexWrap: 'wrap',
            flexShrink: 1,
            flexGrow: 1
          }}
        >
          {value}
        </Text>
      </View>
    );
  };

  const renderStudyStatus = () => {
    return (
      <>
        <Text variant='titleSmall' style={{ paddingVertical: constants.paddingLarge }}>
          Study Status
        </Text>
        <LabelValueView label={'Status'} value={`Study ${homeStudyDetails.status}`} />
        <LabelValueView
          label={'Order Date'}
          value={dateUtils.displayDateFormat(homeStudyDetails.createdAt, deviceDetails.dateFormat, timezone)}
        />
        <TouchableOpacity>
          <Text variant='labelLarge' style={{ color: theme.colors.iconText, paddingTop: constants.padding }}>
            Re-send link to study
          </Text>
        </TouchableOpacity>
      </>
    );
  };

  const renderStudyParameters = () => {
    return (
      <>
        <Text variant='titleSmall' style={{ paddingVertical: constants.paddingLarge, marginTop: constants.marginSmall }}>
          Study Parameters
        </Text>
        <LabelValueView label={'Study Type'} value={homeStudyDetails.studyType} />
        {homeStudyDetails.studyDuration ? (
          <LabelValueView
            label={'Study Duration'}
            value={`${homeStudyDetails.studyDuration[0].value} ${constants.units[homeStudyDetails.studyDuration[0].unit]}`}
          />
        ) : null}
        {homeStudyDetails.studyType === enums.studyType.regularStudy &&
        homeStudyDetails.measurementLength &&
        homeStudyDetails.scanFrequency &&
        homeStudyDetails.totalMeasurements ? (
          <LabelValueView
            label={'Data Density'}
            value={`${homeStudyDetails.measurementLength[0].value} ${constants.units[homeStudyDetails.measurementLength[0].unit]} every ${homeStudyDetails.scanFrequency.value} ${constants.displayUnits[homeStudyDetails.scanFrequency.unit]} (x${homeStudyDetails.totalMeasurements})`}
          />
        ) : null}
        <LabelValueView label={'Symptoms and Notes'} value={homeStudyDetails.canLogSymptoms ? 'Log ON' : 'Log OFF'} />
        {templateDetail && templateDetail.templateName ? (
          <View style={[HSStyles(theme).flexRowCenter, { paddingVertical: constants.paddingMedium }]}>
            <Text style={{ paddingRight: constants.paddingLarge }}>Saved as template</Text>
            <TouchableOpacity onPress={onCancelTemplate}>
              <Text variant='labelLarge' style={{ color: theme.colors.iconText }}>
                Cancel template
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity onPress={() => openModal('isTemplateVisible')}>
            <Text variant='labelLarge' style={{ color: theme.colors.iconText, paddingTop: constants.padding }}>
              Save as template
            </Text>
          </TouchableOpacity>
        )}
      </>
    );
  };

  const renderStudyPrep = () => {
    return (
      <>
        <Text variant='titleSmall' style={{ paddingVertical: constants.paddingLarge, marginTop: constants.marginSmall }}>
          Study Prep
        </Text>
        <LabelValueView label={'Phone Number for App'} value={'n/a'} />
        {homeStudyDetails && homeStudyDetails.createdBy ? (
          <LabelValueView
            label={'Study Report Recipient'}
            value={`${homeStudyDetails.createdBy.name.prefix[0]} ${homeStudyDetails.createdBy.name.given} ${homeStudyDetails.createdBy.name.family}`}
          />
        ) : null}
      </>
    );
  };

  const renderFooter = () => {
    return (
      <View
        style={[
          HSStyles(theme).mainContainer,
          {
            elevation: 2,
            borderTopWidth: 1,
            borderTopColor: 'transparent'
          }
        ]}
      >
        <TouchableOpacity style={{ padding: constants.paddingLarge }} onPress={() => openModal('cancelStudy')}>
          <Text variant='bodyMedium' style={{ color: theme.colors.iconText }}>
            Cancel Study
          </Text>
        </TouchableOpacity>
        <View style={{ padding: constants.paddingLarge }}>
          <HSButton
            text={'Okay'}
            width={'auto'}
            onPress={() => {
              navigation.goBack();
            }}
          />
        </View>
      </View>
    );
  };

  const renderView = () => {
    return (
      <ScrollView>
        <View style={[HSStyles(theme).container, { padding: constants.paddingLarge }]}>
          <Text variant='labelSmall' style={{ color: theme.colors.label, paddingVertical: constants.paddingSmall }}>
            ICP STUDY
          </Text>
          {renderStudyStatus()}
          {renderStudyParameters()}
          {renderStudyPrep()}
          {modalState.cancelStudy ? (
            <ConfirmDialog
              mainText='Yes, Cancel'
              title='Cancel Study'
              message={`Are you sure you want to cancel this ICP study?`}
              isOpen={modalState.cancelStudy}
              secondaryText='No'
              onClose={() => closeModal('cancelStudy')}
              showCloseButton={true}
              onApply={() => onCancelStudy()}
              isLoading={isButtonLoading}
            />
          ) : null}
        </View>
      </ScrollView>
    );
  };

  return (
    <>
      {!homeStudyDetails ? (
        <Loader />
      ) : (
        <>
          {renderView()}
          {renderFooter()}
          {modalState.isTemplateVisible && (
            <View>
              <HSModal isModalVisible={modalState.isTemplateVisible} onClose={() => closeModal('isTemplateVisible')} isBorder={true}>
                <View>
                  <TemplateModal
                    onClose={() => closeModal('isTemplateVisible')}
                    onSave={({ templateName, icpStudiesId }) => {
                      setTemplateDetail({ templateName, icpStudiesId });
                    }}
                    orderedData={homeStudyDetails}
                  />
                </View>
              </HSModal>
            </View>
          )}
        </>
      )}
    </>
  );
};

export default OrderedHomeStudyDetail;
