import { useEffect, useState } from 'react';

import _ from 'lodash';
import { FlatList, Image, TouchableOpacity, View } from 'react-native';
import { Divider, Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import HSCard from '../../components/Card';
import MultiLineChart from '../../components/charts/multiLineChart';
import ImageButton from '../../components/ImageButton';
import Loader from '../../components/Loader';
import Constants from '../../helpers/Constants';
import dateUtils from '../../helpers/dateUtils';
import enums from '../../helpers/Enums';
import Enums from '../../helpers/Enums';
import hdpm from '../../helpers/hdpm';
import HSStyles from '../../helpers/Styles';
import utils from '../../helpers/Utils';
import { setAuthenticate } from '../../redux/Slice/UserSlice';
import apiService from '../../service/ApiService';

export default function ICPStudies({ navigation }) {
  const theme = useTheme();
  const dispatch = useDispatch();

  const authDetails = useSelector((state) => state.UserReducer.authDetails);
  const patientData = useSelector((state) => state.ChartReducer.patientData);
  const deviceDetails = useSelector((state) => state.UserReducer.deviceDetails);

  const [icpStudyData, setIcpStudyData] = useState({
    orderedICPStudies: [],
    pastICPStudies: []
  });
  const [isLoading, setLoading] = useState(true);
  const format = Enums.displayTimeFormat[deviceDetails.timeFormat];
  const timezone = Enums.timezones[deviceDetails.timeZone];

  useEffect(() => {
    getOrderedICPStudies();
  }, []);

  const getOrderedICPStudies = async () => {
    const { data } = await apiService.getICPStudiesAsync(patientData._id);
    if (data) {
      const orderedICPStudies = _.filter(data, (item) => item.homeStudyDetails.status === enums.icpStudyStatus.Ordered);
      const pastICPStudies = _.filter(
        data,
        (item) =>
          item.homeStudyDetails.homeStudyLog.stage === enums.icpStudyStatus.Completed &&
          item.homeStudyDetails.homeStudyLog.status !== enums.icpStudyStatus.cancelled
      );
      const inProgressStudyIndex = _.findIndex(
        pastICPStudies,
        (item) => item.homeStudyDetails.homeStudyLog.status === enums.icpStudyStatus.uploaded
      );
      if (inProgressStudyIndex !== -1) {
        const downloadedZip = await utils.downloadAndUnzip(pastICPStudies[inProgressStudyIndex].homeStudyDetails.valueAttachment);
        if (downloadedZip) {
          const icpMeasurements = [];
          for (const measurements of pastICPStudies[inProgressStudyIndex].homeStudyDetails.measurements) {
            const readFile = await utils.readFile(measurements.fileIndex);
            const calculatedMwa = hdpm.calculateMwa(readFile);
            icpMeasurements.push({
              createdAt: measurements.createdAt,
              ...calculatedMwa
            });
          }
          pastICPStudies[inProgressStudyIndex] = {
            ...pastICPStudies[inProgressStudyIndex],
            homeStudyDetails: {
              ...pastICPStudies[inProgressStudyIndex].homeStudyDetails,
              icpMeasurements: icpMeasurements
            }
          };
          const apiJson = {
            homeStudyId: pastICPStudies[inProgressStudyIndex].homeStudyId,
            icpMeasurements: icpMeasurements
          };
          await apiService.saveHomeStudyMeasurementsAsync(apiJson);
        }
      }
      setIcpStudyData({
        orderedICPStudies,
        pastICPStudies: pastICPStudies
      });
    }
    setLoading(false);
  };


  const onAuthCheck = (isFromIcpClick = true, item = null) => {
    if (authDetails && authDetails.isAuthenticated) {
      if (isFromIcpClick) {
        navigation.navigate(Constants.screen.icpStudyType);
      } else {
        navigation.navigate(Constants.screen.orderedHomeStudyDetail, { icpStudyDetails: item });
      }
    } else {
      dispatch(setAuthenticate({ isAuthModalVisible: true }));
    }
  };

  const renderView = () => {
    return (
      <View style={{ padding: Constants.paddingMedium, flex: 1 }}>
        <Text variant='titleLarge' style={{ paddingBottom: Constants.padding }}>
          Monitor ICP remotely
        </Text>
        <View style={HSStyles(theme).container}>
          <Text variant='bodyLarge' style={HSStyles(theme).container}>
            The implant can record ICP data for up to 24 hours. The <Text variant='titleSmall'>Puck Kit</Text> is needed at the start and at
            the end of the study to prep the implant, but the rest of the time the patient goes about their day unencumbered.
          </Text>
          <View style={[HSStyles(theme).container, { alignItems: 'center', paddingVertical: Constants.paddingLarge }]}>
            <Image source={require('../../assets/images/homeStudyKit.png')} />
          </View>
          <Text variant='bodyLarge' style={HSStyles(theme).container}>
            Once the study is completed, a <Text variant='titleSmall'>ICP Study Report</Text> will be automatically sent to the clinic after
            completion.
          </Text>
          <View style={[HSStyles(theme).container, { alignItems: 'center' }]}>
            <Image source={require('../../assets/images/reportThumbnail.png')} />
          </View>
        </View>
        <ImageButton
          iconStyle={{ width: 30, height: 30 }}
          iconSource={require('../../assets/images/homeStudyIcon.png')}
          text='New ICP Study'
          onPress={() => onAuthCheck()}
        />
      </View>
    );
  };

  const renderCard = ({ item }) => {
    const { homeStudyId, homeStudyDetails } = item;
    const handlePress = () => {
      if (
        homeStudyDetails.status === enums.stage.completed &&
        homeStudyDetails.homeStudyLog.stage === enums.stage.completed &&
        homeStudyDetails.homeStudyLog.status === enums.icpStudyStatus.uploaded
      ) {
        const apiJson = {
          _id: homeStudyId,
          status: enums.icpStudyStatus.delivered,
          stage: enums.stage.completed
        };
        const { data } = apiService.updateHomeStudyStatusAsync(apiJson);
        if (data) {
          navigation.navigate(Constants.screen.icpStudyDetail, { homeStudyId: homeStudyId });
        }
      }
      {
        homeStudyDetails.status === enums.icpStudyStatus.Ordered
          ? onAuthCheck(false, { homeStudyDetails, homeStudyId })
          : navigation.navigate(Constants.screen.icpStudyDetail, { homeStudyId: homeStudyId });
      }
    };
    return (
      <TouchableOpacity onPress={handlePress}>
        <>
          <HSCard
            customStyle={{
              borderWidth: homeStudyDetails.status === enums.icpStudyStatus.Completed ? 1 : 2,
              borderColor: theme.colors.disabled,
              marginTop: Constants.marginSmall,
              marginHorizontal: Constants.marginSmall,
              padding: Constants.padding
            }}
            padding={0}
          >
            <View style={HSStyles(theme).mainContainer}>
              <Text variant='bodyMedium'>
                {dateUtils.displayDateFormat(homeStudyDetails.createdAt, deviceDetails.dateFormat, timezone)}
              </Text>
              <Text variant='labelSmall'>{homeStudyDetails.status}</Text>
            </View>
            <Divider style={{ marginVertical: 4 }} />

            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {homeStudyDetails.studyDuration ? (
                <>
                  <Text variant='bodyMedium' style={{ color: theme.colors.textVariant, paddingRight: Constants.padding }}>
                    Duration:
                  </Text>
                  <Text variant='labelMedium'>
                    {homeStudyDetails.studyDuration[0].value} {Constants.units[homeStudyDetails.studyDuration[0].unit]}
                  </Text>
                </>
              ) : null}
            </View>
            {homeStudyDetails.studyType === enums.studyType.regularStudy ? (
              homeStudyDetails.measurementLength ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', paddingTop: 4 }}>
                  <Text variant='bodyMedium' style={{ color: theme.colors.textVariant, paddingRight: Constants.padding }}>
                    Data Density:
                  </Text>
                  <Text variant='labelMedium'>
                    {homeStudyDetails.measurementLength[0].value} {Constants.units[homeStudyDetails.measurementLength[0].unit]} every{' '}
                    {homeStudyDetails.scanFrequency.value} {Constants.displayUnits[homeStudyDetails.scanFrequency.unit]} (x
                    {homeStudyDetails.totalMeasurements})
                  </Text>
                </View>
              ) : null
            ) : homeStudyDetails.preStartTime ? (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text variant='bodyMedium' style={{ color: theme.colors.textVariant, paddingRight: Constants.padding }}>
                  Start Time:
                </Text>
                <Text variant='labelMedium'>{dateUtils.displayTime(homeStudyDetails.preStartTime, format, timezone)}</Text>
              </View>
            ) : null}
            {homeStudyDetails.status === enums.icpStudyStatus.Completed && homeStudyDetails.icpMeasurements && (
              <View style={{ borderWidth: 0.2, borderRadius: 10, width: '100%', height: 160, marginVertical: Constants.padding }}>
                <MultiLineChart
                  data={homeStudyDetails.icpMeasurements}
                  formatLabel={false}
                  chartHeight={160}
                  hideXLabel={true}
                  hideYLabel={true}
                  showICP={true}
                  showMWA={true}
                />
              </View>
            )}
          </HSCard>
        </>
      </TouchableOpacity>
    );
  };

  const renderStudies = () => {
    return (
      <View style={{ paddingTop: Constants.paddingLarge, flex: 1 }}>
        <ImageButton
          iconStyle={{ width: 30, height: 30 }}
          iconSource={require('../../assets/images/homeStudyIcon.png')}
          text='New ICP Study'
          onPress={() => onAuthCheck()}
        />
        {!_.isEmpty(icpStudyData.orderedICPStudies) && renderCard({ item: icpStudyData.orderedICPStudies[0] })}
        {!_.isEmpty(icpStudyData.pastICPStudies) && (
          <View style={{ flex: 1 }}>
            <View>
              <Text style={{ marginLeft: Constants.marginLarge, marginTop: Constants.marginMedium }} variant='titleSmall'>
                PAST ICP STUDIES
              </Text>
              <Divider style={{ marginTop: Constants.margin }} bold />
            </View>
            <View style={{ marginBottom: Constants.paddingSmall, flex: 1 }}>
              <FlatList
                data={icpStudyData.pastICPStudies}
                keyExtractor={(item, index) => index.toString()}
                renderItem={(item) => renderCard(item)}
                showsVerticalScrollIndicator={false}
              />
            </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={HSStyles(theme).container}>
      {isLoading ? (
        <Loader />
      ) : (
        <>
          {icpStudyData && _.isEmpty(icpStudyData.orderedICPStudies) && _.isEmpty(icpStudyData.pastICPStudies)
            ? renderView()
            : renderStudies()}
        </>
      )}
    </View>
  );
}
