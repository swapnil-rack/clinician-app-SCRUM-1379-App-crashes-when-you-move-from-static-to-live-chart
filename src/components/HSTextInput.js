import { View, StyleSheet } from 'react-native';
import { TextInput, useTheme } from 'react-native-paper';

const HSTextInput = ({
  containerWidth = '100%',
  paddingTop = 0,
  autoCapitalize = 'sentences',
  mode = 'outlined',
  defaultValue,
  rightIcon = null,
  onRightIconPress,
  ...props
}) => {
  const theme = useTheme();

  return (
    <View style={{ width: containerWidth, paddingTop: paddingTop }}>
      <TextInput
        style={styles(theme).input}
        mode={mode}
        defaultValue={defaultValue}
        autoCapitalize={autoCapitalize}
        textBreakStrategy='simple'
        placeholderTextColor={theme.colors.outline}
        label=''
        right={
          rightIcon ? <TextInput.Icon icon={rightIcon} forceTextInputFocus={false} color={'#999999'} onPress={onRightIconPress} /> : null
        }
        {...props}
      />
    </View>
  );
};

const styles = (theme) =>
  StyleSheet.create({
    input: {
      height: 46,
      backgroundColor: theme.colors.surface,
      marginBottom: 4,
      marginTop: 8
    }
  });

export default HSTextInput;
