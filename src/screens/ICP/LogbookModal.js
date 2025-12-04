import React from 'react';
import { useSelector } from 'react-redux';

import _ from 'lodash';
import { FlatList, Image, TouchableOpacity, View } from 'react-native';
import { Divider, Text, useTheme } from 'react-native-paper';

import HSButton from '../../components/HSButton';
import Constants from '../../helpers/Constants';
import dateUtils from '../../helpers/dateUtils';
import Enums from '../../helpers/Enums';
import hdpm from '../../helpers/hdpm';
import HSStyles from '../../helpers/Styles';
import Utils from '../../helpers/Utils';

export default function LogBookModal({ onClose }) {
  const theme = useTheme();
  const icpUnit = useSelector(state => state.ChartReducer.icpUnit);
  const deviceDetails = useSelector(state => state.UserReducer.deviceDetails);
  const timezone = Enums.timezones[deviceDetails.timeZone];
  const format = Enums.displayTimeFormat[deviceDetails.timeFormat];

  const item = {
    "component": [
      {
        "valueQuantity": {
          "value": 24.7,
          "unit": "mm[Hg]",
          "system": "https://unitsofmeasure.org",
          "code": "mm[Hg]"
        },
        "valueCodeableConcept": [
          { "coding": { "code": "Upright" } },
          { "coding": { "code": "Standing" } }
        ],
        "valueInteger": 8.7,
      },
      {

        "valueQuantity": {
          "value": 24.5,
          "unit": "mm[Hg]",
          "system": "https://unitsofmeasure.org",
          "code": "mm[Hg]"
        },
        "valueCodeableConcept": [{ "coding": { "code": "Upright" } }],
        "valueInteger": 8.7,
      },
      {
        "code": { "coding": { "code": "2" } },
        "valueQuantity": {
          "value": 24.6,
          "unit": "mm[Hg]",
          "system": "https://unitsofmeasure.org",
          "code": "mm[Hg]"
        },
        "valueCodeableConcept": [{ "coding": { "code": "Lying Down" } }],
        "valueInteger": 8.7,
      },
      {
        "valueQuantity": {
          "value": 25.2,
          "unit": "mm[Hg]",
          "system": "https://unitsofmeasure.org",
          "code": "mm[Hg]"
        },
        "valueCodeableConcept": [
          { "coding": { "code": "Lying Down" } },
          { "coding": { "code": "Supine" } }
        ],
        "valueInteger": 9.1,
      },
    ],
    "createdAt": "2025-08-20T09:14:16.441Z",
    "note": [{ authorString: "Buzzing in the ear" }],
    "valueBoolean": true,
    "valueInteger": 12,
    "_id": "502ce60d-6fa5-4f09-80e0-838dff59e19d"
  }
  const UprightDataInHistory = item.component && item.component.filter(i => i.valueCodeableConcept && i.valueCodeableConcept.length > 0 && i.valueCodeableConcept[0].coding.code === Enums.position.upright);
  const LyingDownDataInHistory = item.component && item.component.filter(i => i.valueCodeableConcept && i.valueCodeableConcept.length > 0 && i.valueCodeableConcept[0].coding.code === Enums.position.lyingDown);
  const feeling =
    item.valueBoolean === true
      ? require('../../assets/images/well.png')
      : require('../../assets/images/unWell.png');
  const isHappyFeeling = item.valueBoolean === true ? true : false;

  const PositionHistoryIcpView = ({ item, index }) => {
    const imagePosition = item.valueCodeableConcept
      ? item.valueCodeableConcept.length > 0 &&
        item.valueCodeableConcept[1] &&
        item.valueCodeableConcept[1].coding &&
        item.valueCodeableConcept[1].coding.code
        ? item.valueCodeableConcept[1].coding.code
        : item.valueCodeableConcept[0].coding.code
      : null;
    const imageName =
      item.valueCodeableConcept &&
      Utils.getImageForPosition(
        imagePosition,
        item.valueCodeableConcept[0].coding.code,
      );
    const calculatedICPValue = item && item.valueQuantity && hdpm.convertUnit(item.valueQuantity.value, icpUnit);
    const calculatedMWAValue = item && item.valueQuantity && hdpm.convertUnit(item.valueInteger, icpUnit);

    return (
      <View
        key={index}
        style={{
          borderRadius: 2,
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 4,
          gap: 12,
          justifyContent: 'center'
        }}
        onPress={() => handleObservationModal(item, index)}>
        <Image
          source={imageName}
          style={{ height: 28, width: 28, }}
        />
        <Text variant="headlineMedium" style={{ fontWeight: 700 }}>{calculatedICPValue.toFixed(1)}</Text>
        <Text variant="titleMedium" style={{ fontWeight: 400, fontSize: 20 }}>{calculatedMWAValue.toFixed(1)}</Text>
      </View>
    );
  };

  return (
    <>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
        }}>
        <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
          <Text
            variant="titleMedium"
            style={{
              fontWeight: 400,
            }}>
            {dateUtils.displayDateFormat(item.createdAt, deviceDetails.dateFormat, timezone)}
          </Text>
          <Text variant="bodySmall" style={{ fontSize: 14 }}>
            {dateUtils.displayTime(item.createdAt, format, timezone)}
          </Text>
        </View>
        {item.valueInteger ? (
          <Text variant="labelMedium">
            <Text variant="bodySmall" style={{ fontSize: 14 }}>Valve: </Text>
            {item.valueInteger}
          </Text>
        ) : null}
        <View
          style={{
            // marginRight: 4,
            margin: isHappyFeeling && -Constants.margin,
            backgroundColor: isHappyFeeling && '#C2EBD3',
            width: isHappyFeeling && '12%', alignItems: isHappyFeeling && 'center',
            justifyContent: isHappyFeeling && 'center', borderTopRightRadius: isHappyFeeling && 10
          }}
        >
          <Image source={feeling} />
        </View>

      </View>
      <Divider style={{ marginTop: 14 }} />
      <View style={[HSStyles(theme).mainContainer, { paddingTop: Constants.padding }]}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ alignItems: 'flex-end' }}>
            <Text variant="bodySmall">Upright</Text>
          </View>
          <View style={{ flex: 1, paddingLeft: Constants.paddingLarge }}>
            <Text variant="bodySmall">ICP</Text>
          </View>
          <View style={{ flex: 1, alignItems: 'flex-start', paddingRight: Constants.padding }}>
            <Text variant="bodySmall">MWA</Text>
          </View>
        </View>

        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' }}>
            <View>
              <Text variant="bodySmall">Prone</Text>
            </View>
            <View >
              <Text variant="bodySmall">ICP</Text>
            </View>
            <View>
              <Text variant="bodySmall">MWA</Text>
            </View>
          </View>
        </View>
      </View>
      {item.component ? (
        <View style={{ flexDirection: 'row', width: '100%', gap: 8, }}>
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
      ) : null}
      {item && (item.severity || !_.isEmpty(item.evidence))
        ?
        <>
          <Divider />
          <View style={{ paddingTop: Constants.padding, paddingHorizontal: Constants.padding }}>
            {renderSadFeelingsView(item, true)}
          </View>
        </>
        : null}
      {item.note && !_.isEmpty(item.note) ? (
        <>
          {item && (item.severity || !_.isEmpty(item.evidence))
            ? null : <Divider style={{ marginTop: 10 }} />}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingBottom: Constants.padding, paddingHorizontal: Constants.padding,
              paddingTop: item && (item.severity || !_.isEmpty(item.evidence)) ? 0 : Constants.padding
            }}>
            <Image
              source={require('../../assets/images/note.png')}
              style={{
                width: 20,
                height: 20,
              }}
            />
            <Text
              variant="bodyMedium"
              numberOfLines={1}
              style={{
                color: theme.colors.disabled,
                paddingLeft: Constants.padding,
                width: '94%',
              }}>
              {item.note[0].authorString}
            </Text>
          </View>
        </>
      ) : null}
      <Divider style={{ margin: 1 }} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: Constants.paddingSmall }}>
        <TouchableOpacity
          style={{
            justifyContent: 'center',
            alignItems: 'center'
          }}
          onPress={() => { onClose() }}>
          <Text
            variant='labelLarge'
            style={[
              { color: theme.colors.iconText },
            ]}>
            Done
          </Text>
        </TouchableOpacity>
        <HSButton
          text={'View Session Summary'}
          width={'100%'}
        // onPress={onSaveSubPosition}
        // disabled={!subPosition}
        />
      </View>
    </>
  );
}
