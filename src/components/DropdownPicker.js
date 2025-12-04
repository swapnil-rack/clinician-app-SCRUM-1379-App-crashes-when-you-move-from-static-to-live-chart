import { View, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import HSIcon from './Icon';
import constants from '../helpers/Constants';

const DropdownPicker = ({ data, title, label, showInfoIcon, onListItemPress, isExpanded, onToggle }) => {
  const theme = useTheme();

  const handleSelect = (itemValue) => {
    onListItemPress(itemValue);
    onToggle();
  };

  return (
    <View style={{ paddingVertical: constants.paddingLarge, gap: 2 }}>
      <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
        <Text variant='bodyMedium'>{title}</Text>
        {showInfoIcon && <HSIcon name={'circle-info'} color={theme.colors.disabled} size={16} />}
      </View>

      <TouchableOpacity onPress={onToggle} style={styles.dropdownButton}>
        <Text>{label} </Text>
        {isExpanded ? <HSIcon name={'caret-up'} size={12} color={'#828282'} /> : <HSIcon name={'caret-down'} size={12} color={'#828282'} />}
      </TouchableOpacity>
      {isExpanded && (
        <View style={styles.dropdownModal}>
          <FlatList
            data={data}
            keyExtractor={(item) => item.value}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.optionItem} onPress={() => handleSelect(item)}>
                <Text>{item.label}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  dropdownButton: {
    width: '100%',
    height: 50,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: constants.paddingMedium,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    backgroundColor: '#fff',
    flexDirection: 'row'
  },
  dropdownModal: {
    width: '100%',
    backgroundColor: '#fff',
    overflow: 'hidden',
    zIndex: 999,
    position: 'absolute',
    top: 95,
    borderWidth: 1,
    borderColor: '#eee',
    elevation: 2
  },
  optionItem: {
    padding: constants.paddingMedium,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  }
});

export default DropdownPicker;
