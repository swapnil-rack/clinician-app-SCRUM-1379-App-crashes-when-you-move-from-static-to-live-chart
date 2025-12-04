import { useEffect, useState } from 'react';

import _ from 'lodash';
import { Keyboard, TouchableOpacity, View } from 'react-native';
import { Checkbox, RadioButton, Text, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';

import DatePicker from '../../components/DatePicker';
import Dropdown from '../../components/Dropdown';
import HSButton from '../../components/HSButton';
import HSTextInput from '../../components/HSTextInput';
import HSIcon from '../../components/Icon';
import ScrollView from '../../components/ScrollView';
import BluetoothManager from '../../helpers/BluetoothManager';
import Constants from '../../helpers/Constants';
import dateUtils from '../../helpers/dateUtils';
import Enums from '../../helpers/Enums';
import HSStyles from '../../helpers/Styles';
import { setPatientData } from '../../redux/Slice/ChartSlice';
import { setMenuStatus } from '../../redux/Slice/UserSlice';
import apiService from '../../service/ApiService';

export default function AddPatientInfo({ navigation, route }) {
  const { isBannerClick } = route.params || false;
  const theme = useTheme();
  const dispatch = useDispatch();
  const lookupData = useSelector((state) => state.UserReducer.lookupData);
  const deviceId = useSelector((state) => state.UserReducer.deviceId);
  const peripheralId = useSelector((state) => state.ChartReducer.peripheralId);
  const serviceUUId = useSelector((state) => state.ChartReducer.serviceUUId);
  const bleHeaderData = useSelector((state) => state.ChartReducer.bleHeaderData);

  const received = 'headerReceived';
  const initState = {
    brand: null,
    dateOfInsertion: new Date(),
    showDateOfInsertion: false,
    valveLocation: null,
    firstName: '',
    lastName: '',
    dateOfBirth: null,
    showDateOfBirth: false,
    hydrocephalus: null,
    model: null,
    emrId: '',
    shuntInsertion: '',
    dateOfShuntInsertion: null,
    showDateOfShuntInsertion: false,
    siphonGuard: false,
    errors: {}
  };
  const [state, setState] = useState(initState);
  const [modelOptions, setModelOptions] = useState([]);
  const [isShuntDateShow, setShuntDateShow] = useState(false);
  const [isVisibleTooltip, setVisibleTooltip] = useState(false);

  useEffect(() => {
    if (state.brand) {
      const selectedBrandObject = lookupData && lookupData.relatedCodings.find((brand) => brand.name === state.brand);
      if (selectedBrandObject && selectedBrandObject.concept) {
        const selectedModelOptions = selectedBrandObject.concept.map((model) => ({
          label: model.display,
          value: model.display
        }));
        setModelOptions(selectedModelOptions);
      }
    }
  }, [state.brand]);

  const hydrocephalusData =
    lookupData &&
    _.map(
      _.filter(lookupData.codings, {
        type: Enums.patientInfoPickerType.hydrocephalus
      }),
      (item) => ({ label: item.display, value: item._id })
    );
  const valueLocationOption =
    lookupData &&
    _.map(
      _.filter(lookupData.codings, {
        type: Enums.patientInfoPickerType.valveLocation
      }),
      (item) => ({ label: item.display, value: item._id })
    );
  const brandOptions =
    lookupData &&
    _.map(lookupData.relatedCodings, (brand) => ({
      label: brand.name,
      value: brand._id
    }));

  const onInputChange = (field, value) => {
    setState({
      ...state,
      [field]: value,
      errors: {
        ...state.errors,
        [field]: ''
      }
    });
  };

  const onPressDateOfInsertion = () => {
    Keyboard.dismiss();
    setState({
      ...state,
      showDateOfInsertion: true
    });
  };

  const onPressDateOfBirth = () => {
    Keyboard.dismiss();
    setState({
      ...state,
      showDateOfBirth: true
    });
  };

  const onPressDateOfShunt = () => {
    Keyboard.dismiss();
    setState({
      ...state,
      showDateOfShuntInsertion: true
    });
  };

  const onBrandChange = (value) => {
    setShuntDateShow(false);
    setState({
      ...state,
      brand: value,
      model: null,
      valveLocation: null,
      dateOfShuntInsertion: null,
      shuntInsertion: '',
      siphonGuard: false
    });
  };

  const onSiphonGuardCheck = () => {
    // Update the checkbox state in the form data
    setState({
      ...state,
      siphonGuard: !state.siphonGuard
    });
  };

  const onSave = async () => {
    const apiData = {
      name: {
        given: state.firstName,
        family: state.lastName
      },
      birthDate: state.dateOfBirth,
      emrId: state.emrId,
      hydrocephalus: state.hydrocephalus,
      serialNumber: bleHeaderData.implantNo.toString(),
      insertionDate: state.dateOfInsertion,
      deviceId: deviceId,
      shunt: [
        {
          brand: state.brand,
          model: state.model
        }
      ],
      valveLocation: state.valveLocation,
      shuntInsertionDate:
        state.shuntInsertion && state.shuntInsertion === Enums.shuntInsertion.hydrosense
          ? state.dateOfInsertion
          : state.dateOfShuntInsertion
    };

    const { data, error } = await apiService.savePatientInfoAsync(apiData);
    if (data) {
      dispatch(setPatientData({ _id: data, ...apiData }));
      if (!isBannerClick) {
        await BluetoothManager.WriteData(peripheralId, serviceUUId, serviceUUId, received);
      }
      dispatch({ type: 'START_INTERVAL' });
      dispatch(setMenuStatus(Enums.status.pairedWithAll));
      navigation.navigate(Constants.screen.chart);
    } else if (error) {
      setState({
        ...state,
        errors: error
      });
    }
  };

  const onSkipClick = async () => {
    dispatch({ type: 'START_INTERVAL' });
    dispatch(setPatientData([]));
    dispatch(setMenuStatus(Enums.status.pairedWithAll));
    navigation.navigate(Constants.screen.chart);
    if (!isBannerClick) {
      await BluetoothManager.WriteData(peripheralId, serviceUUId, serviceUUId, received);
    }
  };

  const renderShuntView = () => {
    let isValveLocationVisible = false;
    if (brandOptions && state.brand) {
      const selectedBrand = brandOptions.find((item) => item.label === state.brand);
      isValveLocationVisible = selectedBrand.label !== 'No shunt';
    }
    return (
      <>
        <Text
          variant='labelSmall'
          style={{
            paddingTop: Constants.padding,
            color: theme.colors.label
          }}
        >
          SHUNT
        </Text>
        <View style={HSStyles(theme).rowContainer}>
          <Dropdown
            placeholder='Brand (select)'
            options={brandOptions}
            selectedValue={state.brand}
            onValueChange={(itemValue) => {
              onBrandChange(itemValue);
            }}
            width={'48%'}
          />
          {modelOptions && modelOptions.length > 0 && (
            <Dropdown
              placeholder='Model (select)'
              options={modelOptions}
              selectedValue={state.model}
              onValueChange={(itemValue) => onInputChange('model', itemValue)}
              width={'49%'}
            />
          )}
        </View>
        {modelOptions && modelOptions.length > 0 && (
          <View
            style={{
              paddingTop: Constants.padding,
              flexDirection: 'row',
              alignItems: 'center'
            }}
          >
            <Checkbox.Android
              color={theme.colors.primary}
              size='sm'
              status={state.siphonGuard ? 'checked' : 'unchecked'}
              onPress={onSiphonGuardCheck}
              value={state.siphonGuard}
              style={{ borderColor: theme.colors.primary }}
            />
            <Text variant='bodyMedium'>with SiphonGuard</Text>
          </View>
        )}
        {state.brand && isValveLocationVisible ? (
          <>
            <Dropdown
              placeholder='Valve location (select)'
              options={valueLocationOption}
              selectedValue={state.valveLocation}
              onValueChange={(itemValue) => onInputChange('valveLocation', itemValue)}
              marginTop={Constants.marginSmall}
            />
            <View style={{ paddingTop: Constants.padding }}>
              <Text variant='bodyMedium' style={{ color: theme.colors.textVariant }}>
                Date of Shunt Insertion
              </Text>
              {!isShuntDateShow ? (
                <RadioButton.Group onValueChange={(itemValue) => onInputChange('shuntInsertion', itemValue)} value={state.shuntInsertion}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <RadioButton.Android value={Enums.shuntInsertion.hydrosense} color={theme.colors.primary} />
                      <Text variant='bodyMedium'>Same as Hydrosense</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <RadioButton.Android value={Enums.shuntInsertion.prior} color={theme.colors.primary} />
                      <Text variant='bodyMedium'>Prior</Text>
                      {state.shuntInsertion === Enums.shuntInsertion.prior ? (
                        <TouchableOpacity onPress={() => setShuntDateShow(true)}>
                          <Text style={{ color: theme.colors.iconText }}> (enter date)</Text>
                        </TouchableOpacity>
                      ) : null}
                    </View>
                  </View>
                </RadioButton.Group>
              ) : null}
              <>
                {isShuntDateShow ? (
                  <TouchableOpacity onPress={() => onPressDateOfShunt()}>
                    <HSTextInput
                      name='dateOfShuntInsertion'
                      placeholder='MM-DD-YYYY'
                      rightIcon={'chevron-down'}
                      editable={false}
                      value={_.isNil(state.dateOfShuntInsertion) ? '' : dateUtils.displayDate(state.dateOfShuntInsertion)}
                      errorText={state.errors.dateOfShuntInsertion}
                      onPressIn={onPressDateOfShunt}
                      onKeyPress={onPressDateOfShunt}
                      onRightIconPress={onPressDateOfShunt}
                      leftIcon='calendar-range'
                    />
                  </TouchableOpacity>
                ) : null}
                {state.showDateOfShuntInsertion && (
                  <DatePicker
                    name='dateOfShuntInsertion'
                    mode='date'
                    date={_.isNil(state.dateOfShuntInsertion) ? new Date() : new Date(state.dateOfShuntInsertion)}
                    maximumDate={new Date()}
                    onConfirm={(date) => {
                      setState({
                        ...state,
                        dateOfShuntInsertion: new Date(date),
                        showDateOfShuntInsertion: false,
                        errors: {
                          ...state.errors,
                          dateOfShuntInsertion: ''
                        }
                      });
                    }}
                    onCancel={() => {
                      setState({
                        ...state,
                        showDateOfShuntInsertion: false
                      });
                    }}
                  />
                )}
              </>
            </View>
          </>
        ) : null}
      </>
    );
  };

  const renderNameView = () => {
    return (
      <View style={HSStyles(theme).rowContainer}>
        <HSTextInput
          name='firstName'
          placeholder='First Name'
          value={state.firstName}
          autoCapitalize='words'
          onChangeText={(value) => onInputChange('firstName', value)}
          errorText={state.errors.firstName}
          containerWidth={'48%'}
          maxLength={25}
        />
        <HSTextInput
          name='lastName'
          placeholder='Last Name'
          value={state.lastName}
          autoCapitalize='words'
          onChangeText={(value) => onInputChange('lastName', value)}
          errorText={state.errors.lastName}
          containerWidth={'48%'}
          maxLength={25}
        />
      </View>
    );
  };

  const renderView = () => {
    return (
      <View style={{ padding: Constants.paddingMedium, flex: 1 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: Constants.padding
          }}
        >
          <Text variant='headlineSmall' style={{ paddingRight: Constants.padding }}>
            Enter Patient Info
          </Text>
          <TouchableOpacity onPress={() => setVisibleTooltip(!isVisibleTooltip)}>
            <HSIcon name={'circle-info'} color={theme.colors.disabled} size={20} />
          </TouchableOpacity>
        </View>
        {isVisibleTooltip ? (
          <View
            style={{
              position: 'absolute',
              top: 60,
              right: 50,
              backgroundColor: theme.colors.textVariant,
              padding: 10,
              borderRadius: 5,
              zIndex: 10,
              alignItems: 'center',
              width: '50%'
            }}
          >
            <Text
              variant='bodySmall'
              style={{
                color: theme.colors.background,
                paddingLeft: Constants.padding
              }}
            >
              Patient name and date or birth required to save patient data.
            </Text>
          </View>
        ) : null}
        {renderNameView()}
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text
              variant='bodyMedium'
              style={{
                paddingTop: Constants.padding,
                color: theme.colors.textVariant
              }}
            >
              DOB
            </Text>
            <TouchableOpacity onPress={() => onPressDateOfBirth()} style={{ width: '92%', paddingLeft: Constants.paddingLarge }}>
              <HSTextInput
                name='dateOfBirth'
                placeholder='MM/DD/YYYY'
                rightIcon={'chevron-down'}
                editable={false}
                value={_.isNil(state.dateOfBirth) ? '' : dateUtils.displayDate(state.dateOfBirth)}
                errorText={state.errors.dateOfBirth}
                onPressIn={onPressDateOfBirth}
                onKeyPress={onPressDateOfBirth}
                onRightIconPress={onPressDateOfBirth}
                leftIcon='calendar-range'
              />
            </TouchableOpacity>
          </View>
          {state.showDateOfBirth && (
            <DatePicker
              name='dateOfBirth'
              mode='date'
              date={_.isNil(state.dateOfBirth) ? new Date() : new Date(state.dateOfBirth)}
              maximumDate={new Date()}
              onConfirm={(date) => {
                setState({
                  ...state,
                  dateOfBirth: new Date(date),
                  showDateOfBirth: false,
                  errors: {
                    ...state.errors,
                    dateOfBirth: ''
                  }
                });
              }}
              onCancel={() => {
                setState({
                  ...state,
                  showDateOfBirth: false
                });
              }}
            />
          )}
        </>
        <Dropdown
          placeholder='Type of hydrocephalus (select)'
          options={hydrocephalusData}
          selectedValue={state.hydrocephalus}
          onValueChange={(itemValue) => onInputChange('hydrocephalus', itemValue)}
        />
        <View>
          <HSTextInput
            name='emrId'
            placeholder='EMR #'
            value={state.emrId}
            keyboardType='default'
            onChangeText={(value) => {
              const formattedValue = value.replace(/[^a-zA-Z0-9-]/g, '');
              onInputChange('emrId', formattedValue);
            }}
            maxLength={10}
          />
        </View>

        <View style={{ paddingTop: Constants.paddingMedium }}>
          <Text variant='labelSmall' style={{ color: theme.colors.label }}>
            HydroSense
          </Text>
          {bleHeaderData ? (
            <>
              <Text variant='bodyMedium' style={{ paddingTop: 2, color: theme.colors.textVariant }}>
                Serial Number
              </Text>
              <Text variant='labelLarge' style={{ paddingTop: 2 }}>
                {bleHeaderData.implantNo}
              </Text>
            </>
          ) : null}
        </View>
        <Text
          style={{
            paddingTop: Constants.padding,
            color: theme.colors.textVariant
          }}
        >
          Date of Insertion
        </Text>
        <TouchableOpacity onPress={() => onPressDateOfInsertion()}>
          <HSTextInput
            name='dateOfInsertion'
            placeholder='Select Insertion Date'
            editable={false}
            rightIcon={'chevron-down'}
            value={_.isNil(state.dateOfInsertion) ? '' : dateUtils.displayDate(state.dateOfInsertion)}
            errorText={state.errors.dateOfInsertion}
            onPressIn={onPressDateOfInsertion}
            onKeyPress={onPressDateOfInsertion}
            onRightIconPress={onPressDateOfBirth}
            leftIcon='calendar-range'
          />
        </TouchableOpacity>
        {state.showDateOfInsertion && (
          <DatePicker
            name='dateOfInsertion'
            mode='date'
            maximumDate={new Date()}
            date={_.isNil(state.dateOfInsertion) ? new Date() : new Date(state.dateOfInsertion)}
            onConfirm={(date) => {
              setState({
                ...state,
                dateOfInsertion: new Date(date),
                showDateOfInsertion: false,
                errors: {
                  ...state.errors,
                  dateOfInsertion: ''
                }
              });
            }}
            onCancel={() => {
              setState({
                ...state,
                showDateOfInsertion: false
              });
            }}
          />
        )}
        {renderShuntView()}
        {state.errors && state.errors.device ? <Text style={HSStyles(theme).error}>{state.errors.device}</Text> : null}
      </View>
    );
  };

  const renderFooter = () => {
    const buttonDisabled = !(state.firstName && state.lastName && state.dateOfBirth) || state.errors.device;
    return (
      <>
        <TouchableOpacity
          style={{
            flexDirection: 'row',
            justifyContent: 'flex-end',
            paddingBottom: Constants.padding,
            paddingRight: Constants.paddingSmall
          }}
          onPress={() => onSkipClick()}
        >
          <Text variant='bodyMedium' style={{ color: theme.colors.iconText }}>
            Skip (do this later)
          </Text>
        </TouchableOpacity>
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
          <TouchableOpacity
            style={{ padding: Constants.paddingLarge }}
            onPress={() => navigation.navigate(Constants.screen.implantInPatient)}
          >
            <Text variant='bodyMedium' style={{ color: theme.colors.iconText }}>
              Back
            </Text>
          </TouchableOpacity>
          <View style={{ padding: Constants.paddingLarge }}>
            <HSButton
              text={'Save'}
              width={'auto'}
              onPress={() => {
                onSave();
              }}
              disabled={buttonDisabled}
            />
          </View>
        </View>
      </>
    );
  };

  return (
    <ScrollView>
      {renderView()}
      {renderFooter()}
    </ScrollView>
  );
}
