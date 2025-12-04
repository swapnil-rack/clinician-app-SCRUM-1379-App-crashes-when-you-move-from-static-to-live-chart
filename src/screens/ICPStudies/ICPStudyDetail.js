import { useEffect, useState } from 'react';

import { ScrollView, StyleSheet, TouchableOpacity, View, Image } from 'react-native';
import { Card, Divider, Text, useTheme } from 'react-native-paper';
import { useSelector } from 'react-redux';

import TemplateModal from './TemplateModal';
import ICPStudies from '../../assets/constants/ICPStudies.json';
import Day from '../../assets/images/day.svg';
import HeadUp from '../../assets/images/head-bordered.svg';
import HeadDown from '../../assets/images/head-lying-bordered.svg';
import Night from '../../assets/images/night.svg';
import ShareVector from '../../assets/images/share_vector.svg';
import BarChart from '../../components/charts/BarChart';
import MultiLineChart from '../../components/charts/multiLineChart';
import ScatterChart from '../../components/charts/ScatterChart';
import ConfirmDialog from '../../components/ConfirmDialog';
import HSBottomSheetModal from '../../components/HSBottomSheetModal';
import HSButton from '../../components/HSButton';
import HSModal from '../../components/HSModal';
import HSIcon from '../../components/Icon';
import Loader from '../../components/Loader';
import { default as constants, default as Constants } from '../../helpers/Constants';
import dateUtils from '../../helpers/dateUtils';
import enums from '../../helpers/Enums';
import Enums from '../../helpers/Enums';
import { HeightPercentage, WidthPercentage } from '../../helpers/ResponsiveDesign';
import HSStyles from '../../helpers/Styles';
import apiService from '../../service/ApiService';
import ExportRecords from '../ICP/ExportRecords';

const ICPStudyDetail = ({ navigation, route }) => {
  const theme = useTheme();
  const { homeStudyId } = route.params;
  const icpUnit = useSelector((state) => state.ChartReducer.icpUnit);
  const authDetails = useSelector((state) => state.UserReducer.authDetails);
  const deviceDetails = useSelector((state) => state.UserReducer.deviceDetails);
  const practitionerName = authDetails && authDetails.practitioner && authDetails.practitioner.name ? authDetails.practitioner.name : '';
  const timezone = Enums.timezones[deviceDetails.timeZone];

  const [modalState, setModalState] = useState({
    exportStudy: false,
    tracker: false,
    exportFile: false,
    cancelStudy: false,
    isTemplateVisible: false
  });
  const [ICPStudyDetails, setICPStudyDetails] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isButtonLoading, setIsButtonLoading] = useState(false);
  const [icpChart, setIcpChart] = useState(true);
  const [mwaChart, setMwaChart] = useState(true);

  const [templateDetail, setTemplateDetail] = useState({
    templateName: null,
    icpStudyId: null
  });
  const openModal = (key) => setModalState((prev) => ({ ...prev, [key]: true }));
  const closeModal = (key) => setModalState((prev) => ({ ...prev, [key]: false }));

  useEffect(() => {
    getOrderedICPStudies();
  }, []);

  const getOrderedICPStudies = async () => {
    const { data } = await apiService.getICPStudyDetailsAsync(homeStudyId);
    if (data) {
      setICPStudyDetails(data);
    }
    setIsLoading(false);
  };

  const handleIcpToggle = () => {
    if (icpChart && !mwaChart) {
      return;
    }
    setIcpChart((prev) => !prev);
  };

  const handleMwaToggle = () => {
    if (mwaChart && !icpChart) {
      return;
    }
    setMwaChart((prev) => !prev);
  };

  const onCancelStudy = async () => {
    setIsButtonLoading(true);
    const apiJson = {
      _id: homeStudyId,
      status: enums.icpStudyStatus.Cancelled,
      stage: enums.stage.completed
    };
    const { data } = await apiService.updateHomeStudyStatusAsync(apiJson);
    if (data) {
      closeModal('cancelStudy');
      navigation.navigate(constants.screen.icpStudies);
    }
    setIsButtonLoading(false);
  };

  const onCancelTemplate = async () => {
    const { data } = await apiService.deleteHomeStudyTemplateAsync(templateDetail.icpStudyId);
    if (data) {
      setTemplateDetail({
        templateName: null,
        icpStudyId: null
      });
    }
  };

  const renderHeader = () => {
    return (
      <>
        <View style={{ paddingHorizontal: constants.paddingSmall }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'flex-end',
              alignItems: 'center'
            }}
          >
            <Text variant='titleLarge'>{dateUtils.displayDateFormat(ICPStudyDetails.createdAt, deviceDetails.dateFormat, timezone)}</Text>
          </View>
          <View style={[HSStyles(theme).flexRowCenter, { justifyContent: 'flex-end', paddingTop: constants.padding }]}>
            {ICPStudyDetails.studyDuration ? (
              <>
                <Text variant='bodyMedium' style={{ color: theme.colors.textVariant, paddingRight: 2 }}>
                  Duration:
                </Text>
                <Text variant='labelMedium'>
                  {ICPStudyDetails.studyDuration[0].value} {constants.units[ICPStudyDetails.studyDuration[0].unit]}
                </Text>
              </>
            ) : null}
          </View>

          <View
            style={[
              HSStyles(theme).flexRowCenter,
              {
                justifyContent: 'flex-end'
              }
            ]}
          >
            {ICPStudyDetails.measurementLength && ICPStudyDetails.scanFrequency && ICPStudyDetails.totalMeasurements ? (
              <>
                <Text variant='bodyMedium' style={{ color: theme.colors.textVariant, paddingRight: 2 }}>
                  Data Density:
                </Text>
                <Text variant='labelMedium'>
                  {ICPStudyDetails.measurementLength[0].value} {constants.units[ICPStudyDetails.measurementLength[0].unit]} every{' '}
                  {ICPStudyDetails.scanFrequency.value} {constants.displayUnits[ICPStudyDetails.scanFrequency.unit]} (x
                  {ICPStudyDetails.totalMeasurements})
                </Text>
              </>
            ) : null}
          </View>
        </View>
      </>
    );
  };

  const renderBackButton = () => {
    return (
      <View style={[styles.modalItem, HSStyles(theme).flexRowCenter]}>
        <HSIcon name='angle-left' color={theme.colors.disabled} onPress={() => navigation.goBack()} size={28} />
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text
            variant='labelLarge'
            style={{
              color: theme.colors.iconText,
              paddingLeft: constants.padding
            }}
          >
            Back
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderICPMeasurements = () => {
    return (
      <Card
        style={{
          backgroundColor: theme.colors.onPrimary,
          marginBottom: constants.marginLarge,
          borderRadius: 'none'
        }}
      >
        <View
          style={[
            HSStyles(theme).mainContainer,
            HSStyles(theme).borderBottom,
            {
              padding: constants.paddingSmall
            }
          ]}
        >
          <View style={HSStyles(theme).flexRowCenter}>
            <Text variant='labelSmall' style={{ paddingLeft: constants.padding }}>
              {'ICP STUDY TIMELINE'}
            </Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate(constants.screen.icpStudyDetailView)}>
            <Text style={{ color: theme.colors.iconText }}>{'View details'}</Text>
          </TouchableOpacity>
        </View>

        <View>
          <Text variant='bodyLarge' style={{ padding: constants.paddingMedium, paddingLeft: 30 }}>
            ICP measurements ({ICPStudyDetails.totalMeasurements})
          </Text>
        </View>

        <View
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: constants.paddingSmall }}
        >
          {/* ICP Toggle */}
          <TouchableOpacity
            hitSlop={{ top: 50, bottom: 50, right: 50, left: 50 }}
            onPress={handleIcpToggle}
            style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 30 }}
            activeOpacity={0.7}
          >
            <Image
              source={icpChart ? require('../../assets/images/eye_icon.png') : require('../../assets/images/close_eye_icon.png')}
              style={{ marginRight: 10 }}
            />
            <Image source={require('../../assets/images/black_dot.png')} style={{ marginRight: constants.margin }} />
            <Text>ICP — mmHg</Text>
          </TouchableOpacity>

          {/* MWA Toggle */}
          <TouchableOpacity
            hitSlop={{ top: 50, bottom: 50, right: 50, left: 50 }}
            onPress={handleMwaToggle}
            style={{ flexDirection: 'row', alignItems: 'center', paddingRight: 30 }}
            activeOpacity={0.7}
          >
            <Image
              source={mwaChart ? require('../../assets/images/eye_icon.png') : require('../../assets/images/close_eye_icon.png')}
              style={{ marginRight: constants.margin }}
            />
            <Image source={require('../../assets/images/purple_square.png')} style={{ marginRight: constants.margin }} />
            <Text style={{ color: '#9B51E0', fontStyle: 'italic' }}>MWA — mmHg</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 400 }}>
          <MultiLineChart
            data={ICPStudyDetails.icpMeasurements}
            formatLabel={true}
            chartHeight={400}
            hideXLabel={false}
            hideYLabel={false}
            showICP={icpChart}
            showMWA={mwaChart}
          />
        </View>
      </Card>
    );
  };

  const renderICPByMwa = () => {
    return (
      <Card
        style={{
          backgroundColor: theme.colors.onPrimary,
          marginBottom: constants.marginLarge,
          borderRadius: 'none',
          position: 'relative'
        }}
      >
        <View
          style={[
            HSStyles(theme).mainContainer,
            HSStyles(theme).borderBottom,
            {
              padding: constants.paddingSmall
            }
          ]}
        >
          <Text variant='labelSmall' style={{ paddingLeft: constants.padding }}>
            {'ICP BY MWA'}
          </Text>
        </View>
        <View style={{ height: 400 }}>
          <ScatterChart data={ICPStudyDetails.icpMeasurements} xKey='meanICP' yKeys={['mwa']} isScalingEnabled={true} />
          <Text variant='bodyMedium' style={{ paddingBottom: constants.padding, alignSelf: 'center', color: theme.colors.textVariant }}>
            ICP — {icpUnit}
          </Text>
        </View>
      </Card>
    );
  };

  const renderHeadOrientation = () => {
    return (
      <View style={{ padding: constants.paddingMedium }}>
        <Text variant='bodyLarge'>By head orientation</Text>
        {ICPStudies.headOrientation.map((icpStudy) => {
          const headOrientationImg =
            icpStudy.headPosition.coding.code === constants.ICPStudiesImg['Head Upright'] ? <HeadUp /> : <HeadDown />;
          return (
            <>
              <View style={{ flexDirection: 'row', padding: constants.paddingLarge }}>
                <View style={{ paddingHorizontal: constants.paddingSmall, justifyContent: 'center', alignItems: 'center', minWidth: 88 }}>
                  {headOrientationImg}
                </View>
                <View style={{ paddingLeft: constants.paddingLarge, flex: 1, justifyContent: 'space-around' }}>
                  <Text variant='titleSmall'>{icpStudy.headPosition.coding.code}</Text>
                  <View style={{ flexDirection: 'row' }}>
                    <View>
                      <Text variant='bodyLarge' style={{ color: theme.colors.textVariant }}>
                        ICP avg
                      </Text>
                      <View style={{ flexDirection: 'row', paddingTop: constants.padding }}>
                        <Text variant='titleMedium'>{icpStudy.averageMeanICP}</Text>
                        <Text variant='labelMedium' style={{ color: theme.colors.textVariant, paddingLeft: 4, paddingTop: 2 }}>
                          {icpUnit}
                        </Text>
                      </View>
                    </View>
                    <View style={{ paddingLeft: constants.paddingLarge }}>
                      <Text variant='bodyLarge' style={{ color: theme.colors.textVariant }}>
                        MWA avg
                      </Text>
                      <View style={{ flexDirection: 'row', paddingTop: constants.padding }}>
                        <Text variant='titleMedium'>{icpStudy.averageMwa}</Text>
                        <Text variant='labelMedium' style={{ color: theme.colors.textVariant, paddingLeft: 4, paddingTop: 2 }}>
                          {icpUnit}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
              <Text variant='bodyLarge' style={{ color: theme.colors.textVariant }}>
                Calculated from <Text variant='labelMedium'>37</Text> scans (18 minutes 30 seconds of data){' '}
              </Text>
            </>
          );
        })}
      </View>
    );
  };

  const renderTimeOfDay = () => {
    return (
      <View style={{ padding: constants.paddingMedium }}>
        <View style={{ justifyContent: 'space-between', flexDirection: 'row' }}>
          <Text variant='labelLarge'>By time of day</Text>
          <TouchableOpacity>
            <Text variant='bodyLarge' style={{ color: theme.colors.icon }}>
              edit
            </Text>
          </TouchableOpacity>
        </View>
        {ICPStudies.timeOfDay.map((day) => {
          const timeOfDayImg = day.time === constants.ICPStudiesImg.day ? <Day /> : <Night />;
          return (
            <>
              <View style={{ paddingVertical: constants.paddingMedium }}>
                <View>
                  <Text variant='titleSmall'>7 am to 10 pm</Text>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: constants.paddingLarge,
                    paddingVertical: constants.paddingMedium
                  }}
                >
                  <View style={{ paddingHorizontal: constants.paddingSmall, justifyContent: 'center', alignItems: 'center', minWidth: 88 }}>
                    {timeOfDayImg}
                  </View>
                  <View style={{ flexDirection: 'row', paddingLeft: constants.paddingLarge, flex: 1 }}>
                    <View>
                      <Text variant='bodyLarge' style={{ color: theme.colors.textVariant }}>
                        ICP avg
                      </Text>
                      <View style={{ flexDirection: 'row', paddingTop: constants.padding }}>
                        <Text variant='titleMedium'>{day.averageMeanICP}</Text>
                        <Text variant='labelMedium' style={{ color: theme.colors.textVariant, paddingLeft: 4, paddingTop: 2 }}>
                          {icpUnit}
                        </Text>
                      </View>
                    </View>
                    <View style={{ paddingLeft: constants.paddingLarge }}>
                      <Text variant='bodyLarge' style={{ color: theme.colors.textVariant }}>
                        MWA avg
                      </Text>
                      <View style={{ flexDirection: 'row', paddingTop: constants.padding }}>
                        <Text variant='titleMedium'>{day.averageMwa}</Text>
                        <Text variant='labelMedium' style={{ color: theme.colors.textVariant, paddingLeft: 4, paddingTop: 2 }}>
                          {icpUnit}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
              <Text variant='bodyLarge' style={{ color: theme.colors.textVariant }}>
                Calculated from <Text variant='labelMedium'>{ICPStudies.totalMeasurements}</Text> scans (18 minutes 30 seconds of data){' '}
              </Text>
            </>
          );
        })}
      </View>
    );
  };

  const LabelValueView = ({ label, value }) => {
    return (
      <View style={[HSStyles(theme).flexRowCenter, { paddingBottom: constants.paddingSmall }]}>
        <Text variant='bodyMedium' style={{ paddingRight: constants.padding, color: theme.colors.textVariant }}>
          {label}
        </Text>
        <Text
          variant='labelMedium'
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
      <View style={{ paddingLeft: constants.paddingMedium }}>
        <Text variant='titleSmall' style={{ paddingVertical: constants.paddingSmall }}>
          Study Status
        </Text>
        <LabelValueView label={'Status'} value={`Study ${ICPStudyDetails.status}`} />
        <LabelValueView
          label={'Completion Date'}
          value={dateUtils.displayDateFormat(ICPStudyDetails.updatedAt, deviceDetails.dateFormat, timezone)}
        />
        <LabelValueView
          label={'Order Date'}
          value={dateUtils.displayDateFormat(ICPStudyDetails.createdAt, deviceDetails.dateFormat, timezone)}
        />
        <LabelValueView
          label={'Order By'}
          value={`${ICPStudyDetails.createdBy.name.prefix[0]} ${ICPStudyDetails.createdBy.name.given} ${ICPStudyDetails.createdBy.name.family}`}
        />
        <LabelValueView label={'Clinic'} value={ICPStudyDetails.organizationId.name} />
      </View>
    );
  };

  const renderStudyParameters = () => {
    return (
      <View style={{ paddingLeft: constants.paddingMedium, paddingHorizontal: constants.paddingMedium }}>
        <Text variant='titleSmall' style={{ paddingVertical: constants.paddingSmall }}>
          Study Parameters
        </Text>
        <LabelValueView label={'Study Type'} value={ICPStudyDetails.studyType} />
        {ICPStudyDetails.studyDuration ? (
          <LabelValueView
            label={'Study Duration'}
            value={`${ICPStudyDetails.studyDuration[0].value} ${constants.units[ICPStudyDetails.studyDuration[0].unit]}`}
          />
        ) : null}
        {ICPStudyDetails.studyType === enums.studyType.regularStudy &&
        ICPStudyDetails.measurementLength &&
        ICPStudyDetails.scanFrequency &&
        ICPStudyDetails.totalMeasurements ? (
          <LabelValueView
            label={'Data Density'}
            value={`${ICPStudyDetails.measurementLength[0].value} ${constants.units[ICPStudyDetails.measurementLength[0].unit]} every ${ICPStudyDetails.scanFrequency.value} ${constants.displayUnits[ICPStudyDetails.scanFrequency.unit]} (x${ICPStudyDetails.totalMeasurements})`}
          />
        ) : null}
        <LabelValueView label={'Symptoms and Notes'} value={ICPStudyDetails.canLogSymptoms ? 'Log ON' : 'Log OFF'} />
        <LabelValueView label={'Send Reminders'} value={'n/a'} />
        {templateDetail && templateDetail.templateName ? (
          <View style={HSStyles(theme).flexRowCenter}>
            <Text style={{ paddingRight: constants.paddingLarge }}>Saved as template</Text>
            <TouchableOpacity onPress={onCancelTemplate}>
              <Text variant='labelLarge' style={{ color: theme.colors.iconText }}>
                Cancel template
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity onPress={() => openModal('isTemplateVisible')}>
            <Text variant='labelLarge' style={{ color: theme.colors.iconText }}>
              Save as template
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderStudyPrep = () => {
    return (
      <>
        <View style={{ paddingLeft: constants.paddingMedium, paddingTop: constants.paddingSmall, paddingBottom: constants.paddingLarge }}>
          <Text variant='titleSmall' style={{ paddingVertical: constants.paddingSmall }}>
            Study Prep
          </Text>
          <LabelValueView label={'Phone Number for App'} value={'n/a'} />
          {ICPStudyDetails && ICPStudyDetails.createdBy ? (
            <LabelValueView
              label={'Study Report Recipient'}
              value={`${ICPStudyDetails.createdBy.name.prefix[0]} ${ICPStudyDetails.createdBy.name.given} ${ICPStudyDetails.createdBy.name.family}`}
            />
          ) : null}
        </View>
      </>
    );
  };

  const renderICPAverage = () => {
    return (
      <Card
        style={{
          backgroundColor: theme.colors.onPrimary,
          borderRadius: 'none'
        }}
      >
        <View
          style={[
            HSStyles(theme).mainContainer,
            HSStyles(theme).borderBottom,
            {
              padding: constants.paddingSmall
            }
          ]}
        >
          <Text variant='labelSmall' style={{ paddingLeft: constants.padding }}>
            {'ICP AVERAGES'}
          </Text>
        </View>

        {renderHeadOrientation()}
        <Divider bold />
        {renderTimeOfDay()}
        <Divider bold />
        <TouchableOpacity style={{ padding: constants.paddingMedium, alignSelf: 'center' }} onPress={() => {}}>
          <Text variant='bodyLarge' style={{ color: theme.colors.icon }}>
            Show more ICP averages
          </Text>
        </TouchableOpacity>
      </Card>
    );
  };

  const renderStudySettings = () => {
    return (
      <Card
        style={{
          backgroundColor: theme.colors.onPrimary,
          borderRadius: 'none',
          top: 24
        }}
      >
        <View
          style={[
            HSStyles(theme).mainContainer,
            HSStyles(theme).borderBottom,
            {
              padding: constants.paddingSmall
            }
          ]}
        >
          <Text variant='labelSmall' style={{ paddingLeft: constants.padding }}>
            {'STUDY SETTINGS'}
          </Text>
        </View>

        {renderStudyStatus()}
        {renderStudyParameters()}
        {renderStudyPrep()}
        {modalState.isTemplateVisible && (
          <View>
            <HSModal isModalVisible={modalState.isTemplateVisible} onClose={() => closeModal('isTemplateVisible')} isBorder={true}>
              <View>
                <TemplateModal
                  onClose={() => closeModal('isTemplateVisible')}
                  onSave={({ templateName, icpStudiesId }) => {
                    setTemplateDetail({ templateName, icpStudyId: icpStudiesId });
                  }}
                  orderedData={ICPStudyDetails}
                />
              </View>
            </HSModal>
          </View>
        )}
      </Card>
    );
  };

  const onCloseModal = () => {
    closeModal('exportStudy');
  };

  const onSaveData = () => {
    closeModal('exportStudy');
    openModal('exportFile');
  };

  const renderExportStudySheet = () => (
    <HSBottomSheetModal isModalVisible={modalState.exportStudy} onClose={() => closeModal('exportStudy')} size='xs'>
      <ExportRecords screen={route.name} onClose={onSaveData} onCloseModal={onCloseModal} />
    </HSBottomSheetModal>
  );

  const renderExportModal = () => (
    <View>
      <HSModal isModalVisible={modalState.exportFile} onClose={() => closeModal('exportFile')}>
        <View>
          <Text variant='titleLarge' style={{ paddingTop: Constants.paddingLarge, paddingHorizontal: Constants.padding }}>
            File exported
          </Text>
          <Text
            variant='bodyLarge'
            style={{ paddingVertical: Constants.paddingLarge, paddingTop: Constants.padding, paddingHorizontal: Constants.padding }}
          >
            A PDF of this report has been emailed to {practitionerName}.
          </Text>
          <View style={{ alignItems: 'center', paddingVertical: Constants.padding, flexDirection: 'row', justifyContent: 'flex-end' }}>
            <HSButton text='Okay' width={'auto'} onPress={() => closeModal('exportFile')} />
          </View>
        </View>
      </HSModal>
    </View>
  );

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
        {renderExportStudySheet()}
        <TouchableOpacity style={{ padding: constants.paddingLarge }} onPress={() => openModal('cancelStudy')}>
          <Text variant='bodyMedium' style={{ color: theme.colors.iconText }}>
            Cancel Study
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={{ padding: Constants.paddingLarge }} onPress={() => openModal('exportStudy')}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <ShareVector width={WidthPercentage(10)} height={HeightPercentage(3.5)} />
            <Text variant='bodyMedium' style={{ color: theme.colors.icon, paddingLeft: Constants.padding }}>
              Export
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  const renderLogEntries = () => {
    return (
      <View>
        <Text variant='displaySmall' style={{ paddingBottom: constants.paddingMedium, paddingLeft: constants.paddingSmall }}>
          Log entries ({ICPStudyDetails.totalLogEntries})
        </Text>
        <BarChart data={ICPStudyDetails.conditions} />
      </View>
    );
  };

  const renderView = () => {
    return (
      <>
        <Card
          style={{
            borderRadius: 0,
            backgroundColor: theme.colors.onPrimary,
            paddingBottom: constants.padding,
            marginBottom: constants.paddingLarge
          }}
        >
          {renderBackButton()}
          {renderHeader()}
        </Card>
        <ScrollView>
          {renderICPMeasurements()}
          {ICPStudyDetails && ICPStudyDetails.conditions && renderLogEntries()}
          {renderICPByMwa()}
          {renderICPAverage()}
          {renderStudySettings()}
        </ScrollView>
        {renderFooter()}
        {renderExportModal()}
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
      </>
    );
  };

  return <>{isLoading ? <Loader /> : renderView()}</>;
};

const styles = StyleSheet.create({
  modalItem: {
    paddingTop: constants.padding,
    paddingHorizontal: constants.paddingMedium
  }
});

export default ICPStudyDetail;
