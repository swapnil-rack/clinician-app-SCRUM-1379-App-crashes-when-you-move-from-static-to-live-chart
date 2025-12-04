import { useCallback, useEffect, useMemo, useState } from 'react';

import _ from 'lodash';
import { FlatList, Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { Divider, Icon, Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import ShareVector from '../../assets/images/share_vector.svg';
import CustomDrawerModal from '../../components/CustomDrawerModal';
import HSBottomSheetModal from '../../components/HSBottomSheetModal';
import HSButton from '../../components/HSButton';
import HSModal from '../../components/HSModal';
import HSIcon from '../../components/Icon';
import Loader from '../../components/Loader';
import ObservationModal from '../../components/ObservationModal';
import PickerModel from '../../components/PickerModel';
import Constants from '../../helpers/Constants';
import dateUtils from '../../helpers/dateUtils';
import Enums from '../../helpers/Enums';
import hdpm from '../../helpers/hdpm';
import { HeightPercentage, WidthPercentage } from '../../helpers/ResponsiveDesign';
import HSStyles from '../../helpers/Styles';
import Utils from '../../helpers/Utils';
import { setICPUnit, setObservationId, updateIcpData } from '../../redux/Slice/ChartSlice';
import { setAuthenticate } from '../../redux/Slice/UserSlice';
import apiService from '../../service/ApiService';
import ExportRecords from './ExportRecords';
import HeadacheTracker from './HeadacheTracker';
import ICPMeasurement from './ICPMeasurement';
import LogBookHistory from './LogBookHistory';
import Note from './Note';
import ValveSettings from './ValveSettings';

export default function LogBook({ route, navigation }) {
  const { patientId, fromScreen, status } = route.params || '';
  const theme = useTheme();
  const dispatch = useDispatch();
  const lookupData = useSelector((state) => state.UserReducer.lookupData);
  const deviceId = useSelector((state) => state.UserReducer.deviceId);
  const icpData = useSelector((state) => state.ChartReducer.icpData);
  const logBookData = useSelector((state) => state.ChartReducer.logBookData);
  const observationId = useSelector((state) => state.ChartReducer.observationId);
  const patientData = useSelector((state) => state.ChartReducer.patientData);
  const bleHeaderData = useSelector((state) => state.ChartReducer.bleHeaderData);
  const icpUnit = useSelector((state) => state.ChartReducer.icpUnit);
  const deviceDetails = useSelector((state) => state.UserReducer.deviceDetails);
  const organization = useSelector((state) => state.UserReducer.organization);
  const authDetails = useSelector((state) => state.UserReducer.authDetails);
  const practitionerName = authDetails && authDetails.practitioner && authDetails.practitioner.name ? authDetails.practitioner.name : '';

  const [historyLogBook, setHistoryLogBook] = useState(null);
  const initialHistoryCount = 8;
  const [visibleHistoryCount, setVisibleHistoryCount] = useState(initialHistoryCount);
  const [patientFeeling, setPatientFeeling] = useState(null);
  const [observationData, setObservationData] = useState({});
  const [historyObservationId, setHistoryObservationId] = useState({});
  const [symptoms, setSymptoms] = useState(null);
  const [modalState, setModalState] = useState({
    valveSettings: false,
    note: false,
    tracker: false,
    observation: false,
    history: false,
    historyChart: false,
    exportStudy: false,
    exportFile: false
  });
  const uprightData = logBookData && logBookData.filter((item) => item.position === Enums.position.upright);
  const lyingDownData = logBookData && logBookData.filter((item) => item.position === Enums.position.lyingDown);
  const severityLevels = lookupData && _.filter(lookupData.codings, { type: Enums.severityLevels });
  const isCurrentSession =
    status === Enums.status.pairedViaRemote || fromScreen === Constants.screen.searchPatientRecord || _.isEmpty(bleHeaderData);
  const format = Enums.displayTimeFormat[deviceDetails.timeFormat];
  const timezone = Enums.timezones[deviceDetails.timeZone];

  useEffect(() => {
    getSaveICPLogData();
    if (icpData && icpData.unWellSymptoms) {
      setSymptoms(icpData.unWellSymptoms);
      setPatientFeeling(icpData.unWellSymptoms.valueBoolean === false ? Enums.patientFeeling.unWell : null);
    }
  }, []);

  useEffect(() => {
    if (icpData && icpData.wellSymptoms) {
      setPatientFeeling(Enums.patientFeeling.well);
    } else if (icpData && icpData.unWellSymptoms) {
      setPatientFeeling(icpData.unWellSymptoms.valueBoolean === false ? Enums.patientFeeling.unWell : null);
    }
  }, [icpData.wellSymptoms, icpData.unWellSymptoms]);

  const getSaveICPLogData = async () => {
    const { data } = await apiService.getSaveICPLogDataAsync(patientId);
    if (data) {
      setHistoryLogBook(data);
    }
  };

  const handleObservationModal = (item, index) => {
    setObservationData({ ...item, index });
    openModal('observation');
  };

  const openModal = (type) => {
    if ((authDetails && authDetails.isAuthenticated) || type === Enums.modalValues.observation || type === Enums.modalValues.historyChart) {
      setModalState((prev) => ({ ...prev, [type]: true }));
    } else {
      dispatch(setAuthenticate({ isAuthModalVisible: true }));
    }
  };

  const openSadfeelingModal = () => {
    if (authDetails && authDetails.isAuthenticated) {
      dispatch(updateIcpData({ wellSymptoms: null }));
      setModalState((prev) => ({ ...prev, ['tracker']: true }));
    } else {
      dispatch(setAuthenticate({ isAuthModalVisible: true }));
    }
  };

  const closeModal = (type) => {
    setModalState((prev) => ({ ...prev, [type]: false }));
  };

  const onCloseModal = () => {
    closeModal('exportStudy');
  };

  const onSaveData = () => {
    closeModal('exportStudy');
    openModal('exportFile');
  };

  const onSelectConversionUnit = useCallback((unit) => {
    dispatch(setICPUnit(unit.label));
  }, []);

  const saveFeelings = async () => {
    if (authDetails && authDetails.isAuthenticated) {
      setPatientFeeling(patientFeeling === Enums.patientFeeling.well ? null : Enums.patientFeeling.well);
      const apiJson = {
        valueBoolean: patientFeeling === Enums.patientFeeling.well ? null : true,
        organizationId: organization.owner
      };
      if (observationId) {
        apiJson._id = observationId;
      } else {
        apiJson.kioskId = deviceId;
        apiJson.organizationId = organization.owner;
        apiJson.subject = patientData._id;
        apiJson.puckId = bleHeaderData.puckId;
        apiJson.implantId = bleHeaderData.implantNo;
        apiJson.sessionId = bleHeaderData.sessionId;
        apiJson.organizationId = organization.owner;
        apiJson.appVersion = DeviceInfo.getVersion();
      }
      const { data } = await apiService.saveIcpToLogAsync(apiJson);
      if (data) {
        setSymptoms(null);
        dispatch(setObservationId(data));
        dispatch(updateIcpData({ wellSymptoms: patientFeeling === Enums.patientFeeling.well ? null : true, unWellSymptoms: null }));
      }
    } else {
      dispatch(setAuthenticate({ isAuthModalVisible: true }));
    }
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
            A PDF of this logbook has been emailed to {practitionerName}.
          </Text>
          <View style={{ alignItems: 'center', paddingVertical: Constants.padding, flexDirection: 'row', justifyContent: 'flex-end' }}>
            <HSButton text='Okay' width={'auto'} onPress={() => closeModal('exportFile')} />
          </View>
        </View>
      </HSModal>
    </View>
  );

  const renderSadFeelingsView = (unWellSymptoms, isForHistory = false) => {
    const severityColor =
      severityLevels && unWellSymptoms.severity ? Utils.getDisplayColorByCode(severityLevels, unWellSymptoms.severity) : null;

    return (
      <TouchableOpacity
        style={{
          flexDirection: 'row',
          paddingBottom: Constants.padding,
          alignItems: 'center'
        }}
        onPress={() => openModal('tracker')}
        disabled={isForHistory}
      >
        <Text>Headache </Text>
        {unWellSymptoms.severity ? <SeverityDisplay severity={unWellSymptoms.severity} severityColor={severityColor} /> : null}
        {unWellSymptoms.evidence ? <SymptomsDisplay symptoms={unWellSymptoms.evidence} /> : null}
      </TouchableOpacity>
    );
  };

  const PositionIcpView = ({ item, index }) => {
    const calculatedICPValue = hdpm.convertUnit(item.meanICPValue, icpUnit);
    const calculatedMWAValue = hdpm.convertUnit(item.mwaValue, icpUnit);
    const imagePosition = item && item.subPosition ? item.subPosition : item.position;
    const imageName = Utils.getImageForPosition(imagePosition, item.position);
    const positionLength = item.position === Enums.position.upright ? uprightData.length : lyingDownData.length;
    return (
      <>
        <TouchableOpacity
          key={index}
          style={{
            borderWidth: 1,
            borderColor: '#DEE2F4',
            borderRadius: 4,
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: index === positionLength - 1 ? 0 : Constants.margin,
            backgroundColor: theme.colors.onPrimary,
            marginRight: index % 2 ? 0 : Constants.margin,
            width: '100%',
            elevation: 1,
            height: 50
          }}
          onPress={() => handleObservationModal(item, index)}
        >
          <Image source={imageName} style={{ height: 28, width: 28, marginLeft: Constants.marginSmall }} />
          <View
            style={{
              flex: 1,
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              marginHorizontal: Constants.marginSmall
            }}
          >
            <Text variant='headlineMedium' style={{ textAlign: 'right', fontWeight: 700 }}>
              {calculatedICPValue.toFixed(1)}
            </Text>
            <Text variant='titleMedium' style={{ flex: 1, textAlign: 'right', fontWeight: 400, fontSize: 20 }}>
              {calculatedMWAValue.toFixed(1)}
            </Text>
          </View>
        </TouchableOpacity>
      </>
    );
  };

  const PositionHistoryIcpView = ({ item, index }) => {
    const imagePosition = item.valueCodeableConcept
      ? item.valueCodeableConcept.length > 0 &&
        item.valueCodeableConcept[1] &&
        item.valueCodeableConcept[1].coding &&
        item.valueCodeableConcept[1].coding.code
        ? item.valueCodeableConcept[1].coding.code
        : item.valueCodeableConcept[0].coding.code
      : null;
    const imageName = item.valueCodeableConcept && Utils.getImageForPosition(imagePosition, item.valueCodeableConcept[0].coding.code);
    const calculatedICPValue = item && item.valueQuantity && hdpm.convertUnit(item.valueQuantity.value, icpUnit);
    const calculatedMWAValue = item && item.valueQuantity && hdpm.convertUnit(item.valueInteger, icpUnit);

    return (
      <View
        key={index}
        style={{
          borderRadius: 4,
          flexDirection: 'row',
          alignItems: 'center',
          paddingLeft: Constants.paddingMedium,
          padding: Constants.padding
        }}
        onPress={() => handleObservationModal(item, index)}
      >
        <Image source={imageName} style={{ height: 28, width: 28, marginLeft: Constants.margin }} />
        <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
          <Text variant='headlineMedium' style={{ flex: 1, textAlign: 'right', fontWeight: 700 }}>
            {calculatedICPValue.toFixed(1)}
          </Text>
          <Text variant='titleMedium' style={{ flex: 1, textAlign: 'center', fontWeight: 400, fontSize: 20 }}>
            {calculatedMWAValue.toFixed(1)}
          </Text>
        </View>
      </View>
    );
  };

  const SymptomsDisplay = ({ symptoms }) => {
    const visibleSymptoms = symptoms.slice(0, 1);
    const remainingCount = symptoms.length - visibleSymptoms.length;

    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          flexWrap: 'wrap',
          width: '89%'
        }}
      >
        {visibleSymptoms.map((symptom, index) => (
          <Text variant='bodyMedium' key={index} style={{ marginHorizontal: 4 }}>
            {symptom}
            {index !== visibleSymptoms.length - 1 ? ',' : ''}
          </Text>
        ))}
        {remainingCount > 0 && <Text variant='bodyMedium'> +{remainingCount}</Text>}
      </View>
    );
  };

  const SeverityDisplay = ({ severity, severityColor }) => {
    return (
      <View
        style={{
          borderColor: severityColor,
          borderWidth: 2,
          backgroundColor: theme.colors.onPrimary,
          borderRadius: 4
        }}
      >
        <Text
          style={{
            marginHorizontal: severity === '10' ? 4 : 8,
            color: theme.colors.text
          }}
          variant='bodyMedium'
        >
          {severity}
        </Text>
      </View>
    );
  };

  const renderListEmptyComponent = (imageSource) => {
    return (
      <View style={{ flexDirection: 'row', width: '100%' }}>
        <View
          style={{
            borderWidth: 1,
            borderColor: theme.colors.outlineVariant,
            borderRadius: 4,
            alignItems: 'center',
            flex: 1,
            flexDirection: 'row',
            padding: Constants.padding,
            marginRight: Constants.margin,
            backgroundColor: '#F2F2F2',
            height: 50
          }}
        >
          <Image source={imageSource} style={{ height: 28, width: 28, marginRight: Constants.marginSmall }} />
          <Text></Text>
        </View>
      </View>
    );
  };

  const renderUnits = () => {
    return (
      <View
        style={{
          backgroundColor: isCurrentSession ? null : theme.colors.backgroundVariant,
          paddingTop: 6,
        }}>
        <View
          style={{
            width: 108,
            height: 36,
            backgroundColor: theme.colors.onPrimary,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 8,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: theme.colors.outlineVariant,
            alignSelf: 'center'
          }}
        >
          <View style={{ zIndex: 999, flexDirection: 'row' }}>
            <PickerModel
              leftLabel={'Units:'}
              rightLabel={
                icpUnit === Constants.conversionUnits[0].label
                  ? `${Constants.conversionUnits[0].label}`
                  : `${Constants.conversionUnits[1].label}`
              }
              leftLabelStyle={{ color: theme.colors.textVariant }}
              rightLabelStyle={{ color: theme.colors.iconText }}
              onSelect={onSelectConversionUnit}
              items={Constants.conversionUnits}
              selectedItem={icpUnit === Constants.conversionUnits[0].label ? Constants.conversionUnits[0] : Constants.conversionUnits[1]}
              style={{ width: '140%' }}
            />
          </View>
        </View>
      </View>
    );
  };

  const renderTodayView = () => {
    return (
      <>
        <View
          style={{
            paddingTop: 6,
            backgroundColor: theme.colors.backgroundVariant,
            paddingRight: Constants.paddingMedium,
            paddingLeft: Constants.paddingMedium
          }}
        >
          <View style={HSStyles(theme).mainContainer}>
            <Text variant='titleSmall'>Current Session</Text>
            <TouchableOpacity onPress={() => openModal('valveSettings')}>
              <Text variant='bodyMedium' style={{ color: theme.colors.iconText }}>
                {icpData && icpData.valveValue ? `Valve Setting: ${icpData.valveValue}` : 'Record valve setting'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={[HSStyles(theme).mainContainer, { paddingTop: Constants.padding }]}>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ alignItems: 'flex-end', paddingLeft: Constants.paddingSmall }}>
                <Text variant='bodySmall'>Upright</Text>
              </View>
              <View style={{ flex: 1, paddingLeft: Constants.paddingLarge }}>
                <Text variant='bodySmall'>ICP</Text>
              </View>
              <View style={{ flex: 1, alignItems: 'flex-start', paddingRight: Constants.padding }}>
                <Text variant='bodySmall'>MWA</Text>
              </View>
            </View>

            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ flex: 1, alignItems: 'center' }}>
                  <Text variant='bodySmall'>Prone</Text>
                </View>
                <View style={{ flex: 1, paddingLeft: Constants.paddingLarge }}>
                  <Text variant='bodySmall'>ICP</Text>
                </View>
                <View style={{ flex: 1, alignItems: 'flex-start', paddingRight: Constants.padding }}>
                  <Text variant='bodySmall'>MWA</Text>
                </View>
              </View>
            </View>
          </View>

          <View
            style={{
              flexDirection: 'row',
              paddingHorizontal: Constants.padding
            }}
          >
            <FlatList
              data={uprightData}
              renderItem={PositionIcpView}
              ListEmptyComponent={() => renderListEmptyComponent(require('../../assets/images/upRight_position.png'))}
              showsVerticalScrollIndicator={false}
              keyExtractor={(item, index) => index.toString()}
              style={{
                flexGrow: 1,
                paddingRight: Constants.padding,
                width: '28%',
                maxHeight: 140
              }}
            />
            <FlatList
              data={lyingDownData}
              renderItem={PositionIcpView}
              ListEmptyComponent={() => renderListEmptyComponent(require('../../assets/images/position.png'))}
              showsVerticalScrollIndicator={false}
              keyExtractor={(item, index) => index.toString()}
              style={{
                flexGrow: 1,
                width: '28%',
                maxHeight: 140
              }}
            />
          </View>
          <Divider
            style={{
              color: theme.colors.outlineVariant,
              marginVertical: Constants.padding
            }}
          />
          {renderFeelings()}
          {symptoms && (symptoms.severity || !_.isEmpty(symptoms.evidence)) ? renderSadFeelingsView(symptoms) : null}

          {icpData && icpData.notes ? (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Image
                  source={require('../../assets/images/note.png')}
                  style={{
                    width: 20,
                    height: 20
                  }}
                />
                <Text
                  variant='bodyMedium'
                  numberOfLines={1}
                  style={{
                    color: theme.colors.textVariant,
                    paddingLeft: Constants.padding,
                    width: '84%'
                  }}
                >
                  {icpData.notes}
                </Text>
                <View style={{ paddingLeft: Constants.paddingLarge }}>
                  <HSIcon name='pen' color={theme.colors.icon} onPress={() => openModal('note')} size={16} />
                </View>
              </View>
            </>
          ) : (
            <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', paddingBottom: 4 }} onPress={() => openModal('note')}>
              <Image
                source={require('../../assets/images/note.png')}
                style={{
                  width: 20,
                  height: 20
                }}
              />
              <Text
                variant='bodyMedium'
                style={{
                  color: theme.colors.iconText,
                  paddingLeft: Constants.padding
                }}
                numberOfLines={1}
              >
                Enter note and/or symptoms
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </>
    );
  };

  const renderHistory = ({ item }) => {
    const UprightDataInHistory =
      item.component &&
      item.component.filter(
        (i) =>
          i.valueCodeableConcept && i.valueCodeableConcept.length > 0 && i.valueCodeableConcept[0].coding.code === Enums.position.upright
      );
    const LyingDownDataInHistory =
      item.component &&
      item.component.filter(
        (i) =>
          i.valueCodeableConcept && i.valueCodeableConcept.length > 0 && i.valueCodeableConcept[0].coding.code === Enums.position.lyingDown
      );
    const feeling = item.valueBoolean === true ? require('../../assets/images/well.png') : require('../../assets/images/unWell.png');
    const isHappyFeeling = item.valueBoolean === true ? true : false;
    return (
      <TouchableOpacity
        style={{
          marginBottom: Constants.marginMedium,
          borderColor: theme.colors.outlineVariant,
          borderRadius: 8,
          backgroundColor: theme.colors.onPrimary
        }}
        onPress={() => {
          setHistoryObservationId(item._id);
          openModal('history');
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            padding: Constants.padding
          }}
        >
          <View style={{ flexDirection: 'row' }}>
            <Text variant='bodyMedium' style={{ paddingLeft: '4', paddingRight: Constants.padding }}>
              {dateUtils.displayDateFormat(item.createdAt, deviceDetails.dateFormat, timezone)}
            </Text>
            <Text variant='bodySmall' style={{ paddingTop: 2 }}>
              {dateUtils.displayTime(item.createdAt, format, timezone)}
            </Text>
          </View>
          {item.valueInteger ? (
            <Text variant='labelMedium'>
              <Text variant='bodySmall'>valve:</Text>
              {item.valueInteger}
            </Text>
          ) : null}
          {!_.isUndefined(item.valueBoolean) ? (
            <View
              style={{
                margin: isHappyFeeling && -Constants.margin,
                backgroundColor: isHappyFeeling && '#C2EBD3',
                width: isHappyFeeling && '12%',
                alignItems: isHappyFeeling && 'center',
                justifyContent: isHappyFeeling && 'center',
                borderTopRightRadius: isHappyFeeling && 10
              }}
            >
              <Image source={feeling} />
            </View>
          ) : (
            <View></View>
          )}
        </View>
        <Divider />
        {LyingDownDataInHistory && LyingDownDataInHistory.length > 0 && UprightDataInHistory && UprightDataInHistory.length > 0 ? (
          <View style={{ flexDirection: 'row', width: '100%' }}>
            <FlatList
              data={UprightDataInHistory}
              renderItem={PositionHistoryIcpView}
              keyExtractor={(item, index) => index.toString()}
              showsVerticalScrollIndicator={false}
              style={{ flex: 1 }}
            />
            <FlatList
              data={LyingDownDataInHistory}
              renderItem={PositionHistoryIcpView}
              keyExtractor={(item, index) => index.toString()}
              showsVerticalScrollIndicator={false}
              style={{ flex: 1 }}
            />
          </View>
        ) : (<View style={{ paddingLeft: 13, padding: Constants.padding }}>
          <Text variant="bodySmall">Waveform only - No Saved ICP.</Text>
        </View>
        )}
        {item && (item.severity || !_.isEmpty(item.evidence)) ? (
          <>
            <Divider />
            <View style={{ paddingTop: Constants.padding, paddingHorizontal: Constants.padding }}>{renderSadFeelingsView(item, true)}</View>
          </>
        ) : null}
        {item.note && !_.isEmpty(item.note) ? (
          <>
            {item && (item.severity || !_.isEmpty(item.evidence)) ? null : <Divider />}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingBottom: Constants.padding,
                paddingHorizontal: Constants.padding,
                paddingTop: item && (item.severity || !_.isEmpty(item.evidence)) ? 0 : Constants.padding
              }}
            >
              <Image
                source={require('../../assets/images/note.png')}
                style={{
                  width: 20,
                  height: 20
                }}
              />
              <Text
                variant='bodyMedium'
                numberOfLines={1}
                style={{
                  color: theme.colors.disabled,
                  paddingLeft: Constants.padding,
                  width: '94%'
                }}
              >
                {item.note[0].authorString}
              </Text>
            </View>
          </>
        ) : null}
      </TouchableOpacity>
    );
  };

  const renderFooterHistory = () => {
    const hasMoreData = historyLogBook && visibleHistoryCount < historyLogBook.length;
    const hasHistory = historyLogBook.length > 0;
    return (
      <>
        {hasMoreData && (
          <View style={{ alignItems: 'center' }}>
            <TouchableOpacity
              style={{ alignItems: 'center' }}
              onPress={() => setVisibleHistoryCount((count) => count + initialHistoryCount)}
            >
              <Text variant='bodyMedium' style={{ color: theme.colors.iconText }}>
                Load more
              </Text>
            </TouchableOpacity>
          </View>
        )}
        <Divider
          style={{
            color: theme.colors.outlineVariant,
            marginVertical: Constants.padding
          }}
        />
        {renderExportStudySheet()}
        {hasHistory && (
          <View style={{ alignItems: 'center' }}>
            <TouchableOpacity
              onPress={() => openModal('exportStudy')}
              style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}
            >
              <ShareVector width={WidthPercentage(10)} height={HeightPercentage(3.5)} />
              <Text variant='bodyMedium' style={{ color: theme.colors.iconText }}>
                Export Logbook
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </>
    );
  };

  const renderHistoryView = () => {
    return !historyLogBook ? (
      <Loader />
    ) : (
      <>
        {isCurrentSession ? null : (
          <Divider
            style={{
              borderTopWidth: StyleSheet.hairlineWidth,
              borderTopColor: theme.colors.outlineVariant
            }}
          />
        )}
        <View
          style={{
            paddingHorizontal: Constants.paddingMedium,
            paddingVertical: isCurrentSession ? null : Constants.paddingMedium,
            flex: 1
          }}
        >
          <View style={HSStyles(theme).mainContainer}>
            <View style={{ flexDirection: 'row' }}>
              <Text variant='titleSmall'>Logbook </Text>
              <Text variant='bodySmall'>— list view</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate(Constants.screen.logBookGraph)}>
              <Icon source={'chart-line'} size={20} color={theme.colors.icon} />
            </TouchableOpacity>
          </View>
          <View style={[HSStyles(theme).mainContainer, { paddingTop: Constants.padding }]}>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ alignItems: 'flex-end', paddingLeft: Constants.paddingSmall }}>
                <Text variant='bodySmall'>Upright</Text>
              </View>
              <View style={{ flex: 1, paddingLeft: Constants.paddingLarge }}>
                <Text variant='bodySmall'>ICP</Text>
              </View>
              <View style={{ flex: 1, alignItems: 'flex-start', paddingRight: Constants.padding }}>
                <Text variant='bodySmall'>MWA</Text>
              </View>
            </View>

            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ flex: 1, alignItems: 'flex-end' }}>
                  <Text variant='bodySmall'>Prone</Text>
                </View>
                <View style={{ flex: 1, paddingLeft: Constants.paddingLarge }}>
                  <Text variant='bodySmall'>ICP</Text>
                </View>
                <View style={{ flex: 1, alignItems: 'flex-start' }}>
                  <Text variant='bodySmall'>MWA</Text>
                </View>
              </View>
            </View>
          </View>

          <FlatList
            data={historyLogBook.slice(0, visibleHistoryCount)}
            keyExtractor={(item, index) => index.toString()}
            ListEmptyComponent={
              <Text variant='labelLarge' style={{ paddingTop: Constants.padding }}>
                No historical data available.
              </Text>
            }
            style={{
              marginBottom: Constants.marginSmall
            }}
            renderItem={renderHistory}
            ListFooterComponent={renderFooterHistory}
          />
        </View>
      </>
    );
  };

  const renderFeelings = () => {
    return (
      <View style={HSStyles(theme).mainContainer}>
        <Text variant='bodyMedium'>How is patient feeling?</Text>
        <View style={{ flexDirection: 'row', marginHorizontal: Constants.margin, marginLeft: Constants.margin, marginBottom: 4, flex: 1 }}>
          {/* Well Button */}
          <TouchableOpacity
            style={{
              padding: 10,
              borderWidth: patientFeeling === Enums.patientFeeling.well ? 2 : 1,
              borderColor: patientFeeling === Enums.patientFeeling.well ? theme.colors.surfaceVariant : '#88B8F9',
              borderRadius: 10,
              flex: 1,
              alignItems: 'center',
              marginRight: Constants.marginSmall,
              backgroundColor: patientFeeling === Enums.patientFeeling.well ? '#6FCF97' : theme.colors.onPrimary
            }}
            onPress={() => {
              saveFeelings();
            }}
          >
            <Image
              source={
                patientFeeling === Enums.patientFeeling.well
                  ? require('../../assets/images/feelingSelected.png')
                  : require('../../assets/images/well.png')
              }
              style={{ resizeMode: 'contain' }}
            />
          </TouchableOpacity>

          {/* Unwell Button */}
          <TouchableOpacity
            style={{
              padding: 10,
              borderWidth: patientFeeling === Enums.patientFeeling.unWell ? 2 : 1,
              borderColor: patientFeeling === Enums.patientFeeling.unWell ? theme.colors.surfaceVariant : '#88B8F9',
              borderRadius: 10,
              flex: 1,
              alignItems: 'center',
              backgroundColor: patientFeeling === Enums.patientFeeling.unWell ? '#F2994A' : theme.colors.onPrimary
            }}
            onPress={() => {
              openSadfeelingModal();
            }}
          >
            <Image
              source={
                patientFeeling === Enums.patientFeeling.unWell
                  ? require('../../assets/images/feelingSed.png')
                  : require('../../assets/images/unWell.png')
              }
              style={{ resizeMode: 'contain' }}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderView = () => {
    return (
      <>
        {renderUnits()}
        {isCurrentSession ? null : renderTodayView()}
        {renderHistoryView()}
        {renderExportModal()}
      </>
    );
  };

  const icpMeasurement = useMemo(() => {
    if (modalState.observation) {
      return (
        <View>
          <ObservationModal isModalVisible={modalState.observation} onClose={() => closeModal('observation')}>
            <ICPMeasurement
              onClose={() => closeModal('observation')}
              time={observationData.time}
              meanICPValue={observationData.meanICPValue}
              mwaValue={observationData.mwaValue}
              chartData={observationData.chartData}
              userPosition={observationData.position}
              userSubPosition={observationData.subPosition}
              index={observationData.logNo}
              showDeleteButton={true}
              fromScreen={Enums.fromScreen.LogBook}
            />
          </ObservationModal>
        </View>
      );
    }
    return null;
  }, [modalState.observation]);

  return (
    <>
      {renderView()}
      {modalState.valveSettings && (
        <HSBottomSheetModal isModalVisible={modalState.valveSettings} onClose={() => closeModal('valveSettings')} size='xs'>
          <ValveSettings onClose={() => closeModal('valveSettings')} />
        </HSBottomSheetModal>
      )}

      {modalState.note && (
        <HSBottomSheetModal isModalVisible={modalState.note} onClose={() => closeModal('note')} size='xs'>
          <Note onClose={() => closeModal('note')} />
        </HSBottomSheetModal>
      )}

      {modalState.tracker && (
        <HSBottomSheetModal isModalVisible={modalState.tracker} onClose={() => closeModal('tracker')} size='lg'>
          <HeadacheTracker onClose={() => closeModal('tracker')} onsetSymptoms={setSymptoms} />
        </HSBottomSheetModal>
      )}
      {icpMeasurement}
      {modalState.history && (
        <CustomDrawerModal isVisible={modalState.history} onClose={() => closeModal('history')}>
          <LogBookHistory observationId={historyObservationId} onClose={() => closeModal('history')} navigation={navigation} />
        </CustomDrawerModal>
      )}
    </>
  );
}
