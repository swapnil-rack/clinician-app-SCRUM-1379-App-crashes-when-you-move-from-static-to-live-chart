import { Picker } from '@react-native-picker/picker';
import { View } from 'react-native';
import { useTheme } from 'react-native-paper';

import HSIcon from './Icon';

const Dropdown = ({ options, selectedValue, onValueChange, placeholder = null, width, marginTop = 4, isEnabled = true }) => {
  const theme = useTheme();

  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: isEnabled ? theme.colors.outline : theme.colors.outlineVariant,
        borderRadius: 4,
        marginTop: marginTop,
        backgroundColor: theme.colors.onPrimary,
        width: width ? width : '100%',
        justifyContent: 'center'
      }}
    >
      <View
        style={{
          height: 46,
          overflow: 'hidden',
          justifyContent: 'center'
        }}
      >
        <Picker
          selectedValue={selectedValue}
          onValueChange={onValueChange}
          style={{ width: '100%' }}
          numberOfLines={2}
          enabled={isEnabled}
          dropdownIconColor={theme.colors.onPrimary}
        >
          {placeholder && (
            <Picker.Item
              label={placeholder}
              value={null}
              style={{
                color: theme.colors.textVariant,
                backgroundColor: theme.colors.onPrimary
              }}
            />
          )}
          {options.map((item) => (
            <Picker.Item
              key={item.value}
              label={item.label}
              value={item.label}
              style={{
                color: isEnabled ? theme.colors.text : theme.colors.outlineVariant,
                fontSize: 14,
                fontFamily: 'OpenSans-Regular',
                fontWeight: 400,
                backgroundColor: theme.colors.onPrimary
              }}
            />
          ))}
        </Picker>
        <HSIcon
          name='chevron-down'
          size={14}
          color={isEnabled ? theme.colors.textVariant : theme.colors.outlineVariant}
          style={{
            position: 'absolute',
            right: 20,
            top: '50%',
            transform: [{ translateY: -8 }]
          }}
        />
      </View>
    </View>
  );
};

export default Dropdown;
