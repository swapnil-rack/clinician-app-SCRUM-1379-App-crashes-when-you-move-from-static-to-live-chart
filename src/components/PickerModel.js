import { useEffect, useState } from 'react';

import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Divider, Text, useTheme } from 'react-native-paper';

import Check from '../assets/images/check.svg';
import Constants from '../helpers/Constants';

export default function PickerModel({
  leftLabel,
  rightLabel,
  leftLabelStyle,
  rightLabelStyle,
  items,
  onSelect,
  selectedItem = null,
  style
}) {
  const theme = useTheme();

  const [selectedValue, setSelectedValue] = useState(selectedItem);
  const [expanded, setIsExpanded] = useState(false);

  useEffect(() => {
    if (selectedItem) {
      setSelectedValue(selectedItem);
    }
  }, [selectedItem]);

  const handleOptionSelect = (item) => {
    onSelect(item);
    setIsExpanded(false);
  };

  const renderItem = (item, index) => (
    <View key={index}>
      <TouchableOpacity
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: Constants.paddingSmall,
          paddingHorizontal: Constants.paddingMedium
        }}
        onPress={() => handleOptionSelect(item)}
      >
        <View style={{ flex: 1 }}>
          <Text
            variant='bodyLarge'
            style={{
              fontWeight: selectedValue && selectedValue.value === item.value ? 700 : 400,
              color: theme.colors.text
            }}
          >
            {item.label}
          </Text>
        </View>
        <View>{selectedValue && selectedValue.value === item.value && <Check height={24} width={24} />}</View>
      </TouchableOpacity>
      <Divider bold />
    </View>
  );

  return (
    <View>
      <TouchableOpacity
        hitSlop={{ top: 20, bottom: 10, right: 50, left: 50 }}
        style={{ flexDirection: 'row', gap: 4 }}
        onPress={() => setIsExpanded(!expanded)}
      >
        <Text style={leftLabelStyle}>{leftLabel}</Text>
        <Text style={rightLabelStyle}>{rightLabel}</Text>
      </TouchableOpacity>
      {expanded && <View style={[styles(theme).itemView, { ...style }]}>{items.map(renderItem)}</View>}
    </View>
  );
}

const styles = (theme) =>
  StyleSheet.create({
    itemView: {
      backgroundColor: '#FFFFFF',
      borderRadius: 4,
      width: '100%',
      elevation: 5,
      borderWidth: 1,
      borderColor: theme.colors.textVariant,
      position: 'absolute',
      alignSelf: 'center',
      top: 24
    }
  });
