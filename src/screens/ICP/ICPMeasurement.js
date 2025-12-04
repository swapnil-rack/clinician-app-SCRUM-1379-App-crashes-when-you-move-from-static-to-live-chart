import { useEffect, useMemo, useState } from 'react';

import _ from 'lodash';
import { Alert, Image, TouchableOpacity, View } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { Divider, Icon, Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import CustomPositionModal from './CustomPositionModal';
import ICPLineChart from '../../components/charts/ICPLineChart';
import HSButton from '../../components/HSButton';
import HSChipIcon from '../../components/HSChipIcon';
import HSChipText from '../../components/HSChipText';
import HSModal from '../../components/HSModal';
import Constants from '../../helpers/Constants';
import dateUtils from '../../helpers/dateUtils';
import Enums from '../../helpers/Enums';
import hdpm from '../../helpers/hdpm';
import HSStyles from '../../helpers/Styles';
import utils from '../../helpers/Utils';
import { setDeleteLogBookData, setLogBookData, setObservationId, setUpdateLogBookData } from '../../redux/Slice/ChartSlice';
import { setAuthenticate } from '../../redux/Slice/UserSlice';
import apiService from '../../service/ApiService';

const ICPMeasurement = ({
  onClose,
  time,
  meanICPValue,
  mwaValue,
  userPosition,
  userSubPosition,
  showDeleteButton,
  showPositionButton,
  index,
  fromScreen = null,
  chartData
}) => {
  const theme = useTheme();
  const dispatch = useDispatch();

  const icpUnit = useSelector((state) => state.ChartReducer.icpUnit);
  // State and Selectors
  const deviceId = useSelector((state) => state.UserReducer.deviceId);
  const organization = useSelector((state) => state.UserReducer.organization);
  const authDetails = useSelector((state) => state.UserReducer.authDetails);
  const icpData = useSelector((state) => state.ChartReducer.icpData);
  const patientData = useSelector((state) => state.ChartReducer.patientData);
  const bleHeaderData = useSelector((state) => state.ChartReducer.bleHeaderData);
  const observationId = useSelector((state) => state.ChartReducer.observationId);
  const logBookData = useSelector((state) => state.ChartReducer.logBookData);

  const icpValues = useMemo(() => {
    return icpData && icpData.staticIcpValues.split(', ').map((item) => Number(item));
  }, [icpData.staticIcpValues]);

  const [position, setPosition] = useState(userPosition);
  const [selectedSubPosition, setSelectedSubPosition] = useState(userSubPosition);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);
  const [customSubPosition, setCustomSubPosition] = useState('');
  const [subPositionsUpright, setSubPositionsUpright] = useState([...Constants.subPositionsUpright]);
  const [subPositionsLyingDown, setSubPositionsLyingDown] = useState([...Constants.subPositionsLyingDown]);
  const [selectedPosition, setSelectedPosition] = useState(showPositionButton);
  const [displayDelete, setDisplayDelete] = useState(showDeleteButton);
  const [isLoading, setIsLoading] = useState(false);
  const [hdpmOutput, setHdpmOutput] = useState();
  const isFromHistoryScreen = fromScreen === Enums.fromScreen.history;
  const isFromLogBookScreen = fromScreen === Enums.fromScreen.LogBook;
  // Calculations

  const firstIndex = icpData && !_.isEmpty(icpData.staticLogData) ? Math.round(icpData.staticLogData[0].time) : null;
  const lastIndex =
    icpData && !_.isEmpty(icpData.staticLogData) ? Math.round(icpData.staticLogData[icpData.staticLogData.length - 1].time) : null;

  useEffect(() => {
    if (icpValues) {
      const output = hdpm.calculateMwa(icpValues);
      setHdpmOutput(output);
    }
  }, [icpValues]);

  useEffect(() => {
    if (!customSubPosition && userSubPosition) {
      if (userPosition === Enums.position.upright && !subPositionsUpright.includes(userSubPosition)) {
        setSubPositionsUpright([...subPositionsUpright, userSubPosition]);
      } else if (userPosition === Enums.position.lyingDown && !subPositionsLyingDown.includes(userSubPosition)) {
        setSubPositionsLyingDown([...subPositionsLyingDown, userSubPosition]);
      }
    }
  }, [selectedSubPosition, position]);

  // Functions
  const toggleView = () => {
    setIsExpanded(!isExpanded);
    !userSubPosition && setSelectedSubPosition('');
  };

  const onSelectPosition = (selectedPosition) => {
    if (selectedSubPosition) {
      setPosition(selectedPosition);
      if (position !== selectedPosition && !time) {
        setSelectedSubPosition('');
      }
    } else {
      setPosition(position === selectedPosition && !isExpanded ? '' : selectedPosition);
    }
    if (position !== selectedPosition && !time) {
      setCustomSubPosition('');
      setSubPositionsUpright([...Constants.subPositionsUpright]);
      setSubPositionsLyingDown([...Constants.subPositionsLyingDown]);
    }
  };

  const onAddSubPosition = (customSubPosition) => {
    if (customSubPosition.trim() !== '') {
      setCustomSubPosition(customSubPosition);
      setSelectedSubPosition(customSubPosition);

      if (subPositionsLyingDown.length > 2) {
        subPositionsLyingDown.pop();
      }
      if (subPositionsUpright.length > 2) {
        subPositionsUpright.pop();
      }
      if (position === Enums.position.upright) {
        setSubPositionsUpright([...subPositionsUpright, customSubPosition]);
      }
      if (position === Enums.position.lyingDown) {
        setSubPositionsLyingDown([...subPositionsLyingDown, customSubPosition]);
      }
      setModalVisible(false);
    }
  };

  const renderSubPositions = () => {
    const chipsToShow = position === Enums.position.upright ? subPositionsUpright.slice(0, 2) : subPositionsLyingDown.slice(0, 2);
    const lastChipLabel = customSubPosition ? customSubPosition : '...';

    return (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {chipsToShow.map((subPosition, index) => {
          const customLabel = subPosition.length > 10 ? subPosition.slice(0, 10) + '...' : subPosition;
          return (
            <HSChipText
              key={index}
              label={customLabel}
              selected={subPosition === selectedSubPosition}
              onPress={() => setSelectedSubPosition(subPosition)}
            />
          );
        })}
        <HSChipText
          key='last'
          label={lastChipLabel}
          selected={lastChipLabel === selectedSubPosition}
          onPress={() => setModalVisible(true)}
        />
      </View>
    );
  };

  const renderPosition = () => {
    return (
      <View
        style={[
          HSStyles(theme).mainContainer,
          {
            paddingBottom: Constants.paddingMedium,
            paddingTop: Constants.paddingSmall
          }
        ]}
      >
        <HSChipIcon
          imageSource={require('../../assets/images/upright.png')}
          imageSourceSelected={require('../../assets/images/uprightSelected.png')}
          onPress={() => onSelectPosition(Enums.position.upright)}
          selected={position === Enums.position.upright}
          chipStyle={{
            width: isFromLogBookScreen ? utils.screenWidth / 2.4 : utils.screenWidth / 2.3
          }}
        />
        <HSChipIcon
          imageSource={require('../../assets/images/lyingDown.png')}
          imageSourceSelected={require('../../assets/images/lyingDownSelected.png')}
          onPress={() => onSelectPosition(Enums.position.lyingDown)}
          selected={position === Enums.position.lyingDown}
          chipStyle={{
            width: isFromLogBookScreen ? utils.screenWidth / 2.4 : utils.screenWidth / 2.3
          }}
        />
      </View>
    );
  };

  const lineChartData = useMemo(() => {
    let sec = 0;
    return icpValues.map((value) => {
      const json = {
        time: sec,
        icp: value
      };
      sec = sec + 1;
      return json;
    });
  }, [icpValues]);

  const LogBookMeasurementData = useMemo(() => {
    let sec = 0;
    return (
      chartData &&
      chartData.map((value) => {
        const json = {
          time: sec,
          icp: value.icp
        };
        sec = sec + 1;
        return json;
      })
    );
  }, [chartData]);

  const saveIcpToLog = async () => {
    setIsLoading(true);
    const payload = {
      subject: patientData._id,
      puckId: bleHeaderData.puckId,
      implantId: bleHeaderData.implantNo,
      sessionId: bleHeaderData.sessionId,
      appVersion: DeviceInfo.getVersion(),
      kioskId: deviceId,
      organizationId: organization.owner,
      component: {
        valueSampledData: {
          interval: icpValues.length / Constants.dataPerSecond, // Time in seconds
          data: icpData.staticIcpValues
        },
        valueInteger: hdpmOutput.mwa,
        valueCodeableConcept: [
          {
            coding: {
              code: position
            }
          },
          {
            coding: {
              code: selectedSubPosition
            }
          }
        ],
        valueQuantity: {
          value: hdpmOutput.meanICP
        },
        valueDateTime: new Date(),
        code: {
          coding: {
            code: logBookData ? logBookData.length : 0
          }
        }
      }
    };
    if (observationId) {
      payload._id = observationId;
    }
    try {
      const { data } = await apiService.saveIcpToLogAsync(payload);
      if (data) {
        dispatch(
          setLogBookData({
            position: position,
            subPosition: selectedSubPosition,
            chartData: icpData.staticLogData,
            meanICPValue: hdpmOutput.meanICP,
            icpUnit: icpUnit,
            mwaValue: hdpmOutput.mwa,
            time: dateUtils.currentTime(),
            logNo: logBookData ? logBookData.length : 0
          })
        );
        dispatch(setObservationId(data));
        onClose();
        setIsLoading(false);
      }
    } catch (error) {
      console.error(error); // Handle error properly
    }
  };

  const handleUpdateICP = async () => {
    setIsLoading(true);
    let subPositionToChange = selectedSubPosition;
    if (position !== userPosition && selectedSubPosition === userSubPosition) {
      subPositionToChange = undefined;
    }
    const payload = {
      _id: observationId,
      code: index,
      valueCodeableConcept: [
        {
          coding: {
            code: position
          }
        },
        {
          coding: {
            code: subPositionToChange
          }
        }
      ]
    };
    try {
      const { data } = await apiService.updateIcpToLogAsync(payload);
      if (data) {
        dispatch(
          setUpdateLogBookData({
            index,
            updatedData: {
              position: position,
              subPosition: subPositionToChange,
              chartData: icpData.staticLogData,
              meanICPValue: time ? meanICPValue : hdpmOutput.meanICP,
              mwa: time ? mwaValue : hdpmOutput.mwa,
              time: dateUtils.currentTime()
            }
          })
        );
        onClose();
        setIsLoading(false);
      }
    } catch (error) {
      console.error(error);
    }
    onClose();
  };

  const onCheckAuthenticate = () => {
    if (authDetails && authDetails.isAuthenticated) {
      handleConfirmation();
    } else {
      onClose();
      dispatch(setAuthenticate({ isAuthModalVisible: true }));
    }
  };

  const onDeleteObservation = async () => {
    const { data } = await apiService.deleteObservationAsync(observationId, index);
    if (data) {
      dispatch(setDeleteLogBookData(index));
      onClose();
    }
  };

  const handleConfirmation = () => {
    return Alert.alert('Confirmation', 'Are you sure you want to delete this ICP measurement?', [
      {
        text: 'No'
      },
      {
        text: 'Yes',
        onPress: () => {
          onDeleteObservation();
        },
        style: 'cancel'
      }
    ]);
  };

  const onCheckAuthenticateForUpdateIcp = () => {
    if (authDetails && authDetails.isAuthenticated) {
      handleUpdateICP();
    } else {
      onClose();
      dispatch(setAuthenticate({ isAuthModalVisible: true }));
    }
  };

  const RenderHeader = () => {
    const imagePosition = selectedSubPosition ? selectedSubPosition : position;
    return (
      <>
        <View
          style={[
            HSStyles(theme).mainContainer,
            HSStyles(theme).borderBottom,
            {
              padding: Constants.paddingSmall
            }
          ]}
        >
          <View style={HSStyles(theme).flexRowCenter}>
            <Image source={require('../../assets/images/ICP_brain.png')} />
            <Text variant='labelSmall' style={{ paddingLeft: Constants.padding }}>
              {time ? time : 'ICP MEASUREMENT'}
            </Text>
          </View>
          {isFromHistoryScreen ? null : (
            <TouchableOpacity onPress={onClose}>
              <Icon source='close' color={theme.colors.disabled} size={20} />
            </TouchableOpacity>
          )}
        </View>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginHorizontal: isFromHistoryScreen ? Constants.marginSmall : 0,
            padding: time ? Constants.padding : Constants.paddingSmall
          }}
        >
          <Text variant='bodySmall' style={{ paddingTop: Constants.paddingSmall }}>
            ICP — {icpUnit}
          </Text>
          {position && (
            <View style={HSStyles(theme).flexRow}>
              {time ? (
                <TouchableOpacity
                  style={HSStyles(theme).alignSelf}
                  onPress={() => {
                    setSelectedPosition(true), setDisplayDelete(false);
                  }}
                  disabled={isFromHistoryScreen}
                >
                  <Text
                    variant='bodySmall'
                    style={{
                      color: isFromHistoryScreen ? theme.colors.textVariant : theme.colors.icon
                    }}
                  >
                    {Constants.positionImg[imagePosition] ? imagePosition : 'Custom'}
                  </Text>
                </TouchableOpacity>
              ) : (
                <Text variant='bodyMedium' style={HSStyles(theme).alignSelf}>
                  {Constants.positionImg[imagePosition] ? imagePosition : customSubPosition}
                </Text>
              )}
              <View
                style={{
                  paddingLeft: position === Enums.position.lyingDown && Constants.padding
                }}
              >
                <Image source={utils.getImageForPosition(imagePosition, position)} style={{ width: 30, height: 30 }} />
              </View>
            </View>
          )}
        </View>
      </>
    );
  };

  const RenderView = () => {
    const imagePosition = selectedSubPosition ? selectedSubPosition : position;
    const calculatedICPValue = hdpmOutput && hdpm.convertUnit(hdpmOutput.meanICP, icpUnit);
    const calculatedMWAValue = hdpmOutput && hdpm.convertUnit(hdpmOutput.mwa, icpUnit);
    const ICPValue = hdpmOutput && hdpm.convertUnit(meanICPValue, icpUnit);
    const MWAValue = hdpmOutput && hdpm.convertUnit(mwaValue, icpUnit);
    return (
      <View style={{ padding: time ? Constants.padding : Constants.paddingMedium }}>
        <View style={HSStyles(theme).mainContainer}>
          {hdpmOutput && (
            <View style={HSStyles(theme).flexRow}>
              <Text
                variant='bodyMedium'
                style={[
                  HSStyles(theme).alignSelf,
                  {
                    paddingLeft: Constants.padding,
                    paddingBottom: 4
                  }
                ]}
              >
                ICP
              </Text>
              <Text variant='headlineLarge' style={{ paddingLeft: Constants.padding }}>
                {time ? (isFromHistoryScreen ? meanICPValue.toFixed(1) : ICPValue.toFixed(1)) : calculatedICPValue.toFixed(1)}
              </Text>
              <Text
                variant='labelSmall'
                style={[
                  HSStyles(theme).alignSelf,
                  {
                    paddingLeft: Constants.padding,
                    paddingBottom: 4
                  }
                ]}
              >
                {icpUnit}
              </Text>
            </View>
          )}
          {hdpmOutput && (
            <View style={HSStyles(theme).flexRow}>
              <Text
                variant='bodyMedium'
                style={[
                  HSStyles(theme).alignSelf,
                  {
                    paddingLeft: Constants.padding
                  }
                ]}
              >
                MWA
              </Text>
              <Text variant='titleLarge' style={{ paddingLeft: Constants.padding }}>
                {time ? (isFromHistoryScreen ? mwaValue.toFixed(1) : MWAValue.toFixed(1)) : calculatedMWAValue.toFixed(1)}
              </Text>
              <Text
                variant='labelSmall'
                style={[
                  HSStyles(theme).alignSelf,
                  {
                    paddingLeft: Constants.padding
                  }
                ]}
              >
                {icpUnit}
              </Text>
            </View>
          )}
        </View>
        {selectedPosition && (
          <>
            <View style={[HSStyles(theme).mainContainer, { paddingTop: 8 }]}>
              <Text variant='bodyMedium'>Select patient position</Text>
              {position && (
                <TouchableOpacity onPress={toggleView}>
                  <Text variant='bodyMedium' style={HSStyles(theme).iconTextColor}>
                    {isExpanded ? 'less' : 'more'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
            {renderPosition()}
            {isExpanded && (
              <View
                style={{
                  flexDirection: 'row',
                  paddingBottom: Constants.paddingMedium,
                  justifyContent: position === Enums.position.upright ? 'flex-start' : 'flex-end'
                }}
              >
                {renderSubPositions()}
              </View>
            )}
            {position && (
              <>
                <View style={[HSStyles(theme).borderBottom, { marginBottom: Constants.marginMedium }]} />
                <HSButton
                  text={'Save'}
                  onPress={time ? onCheckAuthenticateForUpdateIcp : saveIcpToLog}
                  width={'100%'}
                  loading={isLoading}
                  disabled={isLoading}
                />
              </>
            )}
          </>
        )}
        {displayDelete && (
          <>
            <Divider
              bold
              style={{
                color: theme.colors.outlineVariant,
                marginTop: Constants.paddingSmall
              }}
            />
            <TouchableOpacity
              style={{
                justifyContent: 'flex-end',
                alignItems: 'center',
                paddingTop: Constants.paddingSmall,
                paddingBottom: Constants.padding
              }}
              onPress={onCheckAuthenticate}
            >
              <Text style={{ color: theme.colors.icon }}>Delete this ICP measurement</Text>
            </TouchableOpacity>
          </>
        )}
        {Constants.positionImg[imagePosition] ? null : isFromHistoryScreen ? (
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'flex-end',
              paddingTop: Constants.padding
            }}
          >
            <View
              style={{
                backgroundColor: theme.colors.secondaryButtonBackground,
                borderWidth: 2,
                borderColor: theme.colors.primary,
                width: 'auto',
                elevation: 4,
                borderRadius: 4,
                padding: 4
              }}
            >
              <Text variant='labelLarge'>{imagePosition}</Text>
            </View>
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <>
      <RenderHeader />
      <View style={{ padding: isFromHistoryScreen ? Constants.paddingSmall : 0 }}>
        <View
          style={[
            HSStyles(theme).borderBottom,
            {
              height: utils.screenHeight / 3.5,
              paddingHorizontal: displayDelete && Constants.padding
            }
          ]}
        >
          <ICPLineChart data={time ? LogBookMeasurementData : lineChartData} xKey='time' yKeys={['icp']} />
          <Text style={{ textAlign: 'center', paddingVertical: Constants.padding }}>Time - seconds</Text>
        </View>
        {isFromHistoryScreen ? null : (
          <View
            style={[
              HSStyles(theme).flexRowCenter,
              {
                justifyContent: 'center'
              }
            ]}
          >
            <Text style={HSStyles(theme).iconTextColor}>{firstIndex}</Text>
            <Text style={[HSStyles(theme).iconTextColor, { paddingLeft: Constants.paddingLarge }]}>{lastIndex}</Text>
          </View>
        )}
        <RenderView />
      </View>
      {isModalVisible && (
        <View>
          <HSModal isModalVisible={isModalVisible} onClose={() => setModalVisible(false)}>
            <View>
              <CustomPositionModal
                customSubPosition={customSubPosition}
                onAddSubPosition={onAddSubPosition}
                onClose={() => setModalVisible(false)}
              />
            </View>
          </HSModal>
        </View>
      )}
    </>
  );
};

export default ICPMeasurement;
