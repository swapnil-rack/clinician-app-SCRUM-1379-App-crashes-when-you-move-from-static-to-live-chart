import { useEffect, useState } from 'react';

import { FlatList, Image, TouchableOpacity, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import HSButton from '../../components/HSButton';
import HSTextInput from '../../components/HSTextInput';
import HSIcon from '../../components/Icon';
import ScrollView from '../../components/ScrollView';
import Constants from '../../helpers/Constants';
import dateUtils from '../../helpers/dateUtils';
import Enums from '../../helpers/Enums';
import HSStyles from '../../helpers/Styles';
import { setPatientData } from '../../redux/Slice/ChartSlice';
import { setAuthenticate, setMenuStatus } from '../../redux/Slice/UserSlice';
import apiService from '../../service/ApiService';

export default function SearchPatientRecord({ navigation, route }) {
  const { isICPStudyClick } = route.params || false;
  const theme = useTheme();
  const dispatch = useDispatch();
  const [patientName, setPatientName] = useState('');
  const [filteredPatientData, setFilteredPatientData] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState({});
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const organization = useSelector((state) => state.UserReducer.organization);
  const authDetails = useSelector((state) => state.UserReducer.authDetails);

  useEffect(() => {
    if (authDetails && !authDetails.isAuthenticated) {
      dispatch(setAuthenticate({ isAuthModalVisible: true }));
    }
  }, []);

  const onSearch = async (text) => {
    setPatientName(text);
    if (text.length > 2) {
      const lowerText = text.toLowerCase();
      const apiData = {
        searchText: lowerText,
        organizationId: organization.owner
      };
      const { data } = await apiService.getPatientsInfoAsync(apiData);

      if (data && data.length > 0) {
        setFilteredPatientData(data);
        setIsDropdownOpen(true);
      } else {
        setIsDropdownOpen(false);
        setFilteredPatientData([]);
      }
    } else {
      setIsDropdownOpen(false);
      setFilteredPatientData([]);
      setSelectedPatient(null);
    }
  };

  const onSelect = (item) => {
    if (item && item.name) {
      setPatientName(`${item.name.given} ${item.name.family}`);
      setSelectedPatient({
        _id: item._id,
        name: {
          given: item.name.given,
          family: item.name.family
        }
      });
    }
    setIsDropdownOpen(false);
  };

  const onRightClick = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const onAccessClick = () => {
    setIsDropdownOpen(false);
    dispatch(setPatientData(selectedPatient));
    dispatch(setMenuStatus(Enums.status.pairedViaRemote));
    isICPStudyClick
      ? navigation.navigate(Constants.screen.icpStudies)
      : navigation.navigate(Constants.screen.logBook, {
        patientId: selectedPatient._id,
        fromScreen: Constants.screen.searchPatientRecord
      });
  };

  const renderText = (item, index) => {
    const fullName = `${item.name.given} ${item.name.family}`;
    const emrId = item.emrId;
    const lastEncounterDate = item.lastEncounterDate;

    const lowerFullName = fullName.toLowerCase();
    const lowerQuery = patientName.toLowerCase();
    const startIndex = lowerFullName.indexOf(lowerQuery);

    const isSelected = item._id === (selectedPatient && selectedPatient._id);

    const cardBgColor = isSelected ? theme.colors.primaryContainer : theme.colors.onPrimary;
    const nameColor = isSelected ? theme.colors.onPrimaryContainer : theme.colors.text;
    const emrColor = theme.colors.primary;
    const dateColor = isSelected ? theme.colors.onPrimaryContainer : theme.colors.textVariant;

    const renderCommonContent = (nameContent, isLastItem) => (
      <>
        <View
          style={{
            paddingVertical: 8,
            paddingHorizontal: 14,
            backgroundColor: cardBgColor,
            borderRadius: 10,
            marginVertical: 4,
          }}
        >
          <Text
            style={{
              fontWeight: '600',
              fontSize: 16,
              color: nameColor,
            }}
            numberOfLines={1}
          >
            {nameContent}
          </Text>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginTop: 6,
            }}
          >
            <Text
              style={{
                fontSize: 14,
                color: emrColor,
                fontWeight: '500',
                letterSpacing: 0.3,
              }}
            >
              {emrId || 'N/A'}
            </Text>

            <View
              style={{
                width: 4,
                height: 4,
                borderRadius: 2,
                backgroundColor: '#D3D3D3',
                marginHorizontal: 8,
              }}
            />

            <HSIcon
              name="calendar-check"
              size={16}
              color={isSelected ? theme.colors.primary : theme.colors.outline}
            />
            <Text
              style={{
                marginLeft: 6,
                fontSize: 13,
                color: dateColor,
              }}
            >
              {lastEncounterDate
                ? dateUtils.formatDate(lastEncounterDate)
                : 'No Encounter'}
            </Text>
          </View>
        </View>

        {!isLastItem && (
          <View
            style={{
              height: 1,
              backgroundColor: theme.colors.outlineVariant,
              marginHorizontal: 1,
              marginTop: 1,
            }}
          />
        )}
      </>
    );

    if (startIndex === -1) {
      return renderCommonContent(fullName, index === filteredPatientData.length - 1);
    }

    const beforeMatch = fullName.slice(0, startIndex);
    const matchText = fullName.slice(startIndex, startIndex + patientName.length);
    const afterMatch = fullName.slice(startIndex + patientName.length);

    const nameWithHighlight = (
      <>
        {beforeMatch}
        <Text style={{ color: theme.colors.primary, fontWeight: 'bold' }}>{matchText}</Text>
        {afterMatch}
      </>
    );

    return renderCommonContent(nameWithHighlight, index === filteredPatientData.length - 1);
  };



  const renderSearchPatient = () => {
    return (
      <View>
        <Text
          style={{
            paddingTop: Constants.paddingLarge,
            color: theme.colors.textVariant
          }}
        >
          Patient's Name
        </Text>
        <HSTextInput
          name='patientName'
          placeholder='Enter'
          autoCapitalize='words'
          value={patientName}
          rightIcon={patientName.length > 2 && filteredPatientData.length > 0 ? (isDropdownOpen ? 'chevron-up' : 'chevron-down') : null}
          onRightIconPress={() => onRightClick()}
          onChangeText={onSearch}
          maxLength={50}
        />
        {isDropdownOpen && filteredPatientData.length > 0 && (
          <FlatList
            data={filteredPatientData}
            keyExtractor={(item) => item._id}
            style={{
              backgroundColor: 'white',
              maxHeight: 150,
              borderRadius: 5,
              elevation: 3,
              width: '99%'
            }}
            renderItem={({ item, index }) => (
              <TouchableOpacity
                onPress={() => onSelect(item)}
                style={{
                  backgroundColor: item._id === (selectedPatient && selectedPatient._id) ? theme.colors.outline : theme.colors.onPrimary
                }}
              >
                {renderText(item, index)}
              </TouchableOpacity>
            )}
          />
        )}
      </View>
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
        <TouchableOpacity style={{ padding: Constants.paddingLarge }} onPress={() => navigation.goBack()}>
          <Text variant='bodyMedium' style={{ color: theme.colors.iconText }}>
            Cancel
          </Text>
        </TouchableOpacity>
        <View style={{ padding: Constants.paddingLarge }}>
          <HSButton
            text={'Access Records'}
            width={'auto'}
            disabled={!(selectedPatient && selectedPatient._id)}
            onPress={() => onAccessClick()}
          />
        </View>
      </View>
    );
  };

  const renderView = () => {
    return isICPStudyClick ? (
      <View style={{ padding: Constants.paddingMedium, flex: 1 }}>
        <View style={{ paddingVertical: Constants.paddingLarge }}>
          <Text variant='titleLarge'>Set up ICP study</Text>
        </View>
        <Text variant='titleSmall' style={{ paddingTop: Constants.paddingLarge }}>
          Order study for patient
        </Text>
        {renderSearchPatient()}
        <View style={{ paddingVertical: Constants.paddingLarge }}>
          <Text variant='bodyMedium' style={{ color: theme.colors.iconText }}>
            Or, use puck to connect to patient's record
          </Text>
        </View>
        <View style={{ alignItems: 'center' }}>
          <Image source={require('../../assets/images/Line_black.png')} style={{ width: 375, height: 40 }} resizeMode='contain' />
        </View>
        <View
          style={{
            alignItems: 'center',
            paddingTop: Constants.paddingLarge,
            paddingRight: Constants.padding
          }}
        >
          <Text variant='bodyMedium' style={{ color: theme.colors.iconText }}>
            Or, define ICP study template for use with any patient
          </Text>
        </View>
      </View>
    ) : (
      <View style={{ padding: Constants.paddingMedium, flex: 1 }}>
        <View style={{ paddingVertical: Constants.paddingLarge }}>
          <Text variant='titleLarge'>Access Patient's Records Remotely</Text>
          <Text style={{ paddingVertical: Constants.padding }}>
            Use this option to view ICP measurements logbook and ICP Study reports for a patient who is not in front of you.
          </Text>
          <Text>This is also the way to define an ICP Study remotely.</Text>
        </View>
        <Text variant='titleSmall' style={{ paddingTop: Constants.paddingLarge }}>
          Search patient by name
        </Text>
        {renderSearchPatient()}
        <View style={{ alignItems: 'center', paddingTop: Constants.padding }}>
          <Image source={require('../../assets/images/Line_black.png')} style={{ width: 375, height: 40 }} resizeMode='contain' />
        </View>
        <View style={{ alignItems: 'center', paddingTop: Constants.paddingMedium }}>
          <Text variant='bodyMedium' style={{ color: theme.colors.iconText }}>
            For a patient in front of you, use Hydrosense Puck to connect to patient's record via their implant
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={HSStyles(theme).container}>
      <ScrollView>
        {renderView()}
        {renderFooter()}
      </ScrollView>
    </View>
  );
}
