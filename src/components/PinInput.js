import { useEffect } from 'react';

import { StyleSheet, Text, View } from 'react-native';
import { CodeField, Cursor, useBlurOnFulfill, useClearByFocusCell } from 'react-native-confirmation-code-field';
import { useTheme } from 'react-native-paper';

import Constants from '../helpers/Constants';

const PinInput = ({ value, cellCount, setValue, errorText }) => {
  const theme = useTheme();

  const ref = useBlurOnFulfill({ value, cellCount: cellCount });
  const [props, getCellOnLayoutHandler] = useClearByFocusCell({
    value,
    setValue
  });

  useEffect(() => {
    // Focus on the first cell when the component mounts
    ref.current.focus();
  }, []);

  const renderCell = ({ index, symbol, isFocused }) => {
    let textChild = null;

    if (symbol) {
      textChild = symbol; // Display the symbol directly in the cell.
    } else if (isFocused) {
      textChild = <Cursor />;
    }

    return (
      <Text key={index} style={[styles(theme).cell, isFocused && styles(theme).focusCell]} onLayout={getCellOnLayoutHandler(index)}>
        {textChild}
      </Text>
    );
  };

  return (
    <View>
      <View style={{ marginRight: '32%', marginVertical: Constants.margin }}>
        <CodeField
          ref={ref}
          {...props}
          value={value}
          onChangeText={setValue}
          cellCount={cellCount}
          keyboardType='default'
          autoCapitalize='none'
          textContentType='oneTimeCode'
          renderCell={renderCell}
        />
      </View>
      {errorText ? <Text style={styles(theme).error}>{errorText}</Text> : null}
    </View>
  );
};

const styles = (theme) =>
  StyleSheet.create({
    cell: {
      width: 32,
      height: 42,
      fontSize: 28,
      borderWidth: 1,
      borderColor: theme.colors.outline,
      borderRadius: 10,
      textAlign: 'center'
    },
    focusCell: {
      borderColor: theme.colors.primary,
      borderWidth: 1
    },
    error: {
      fontSize: 13,
      paddingTop: Constants.paddingLarge,
      paddingLeft: Constants.paddingLarge,
      color: theme.colors.error
    }
  });

export default PinInput;
