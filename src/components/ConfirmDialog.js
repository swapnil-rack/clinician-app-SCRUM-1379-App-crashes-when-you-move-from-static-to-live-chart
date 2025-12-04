import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Dialog, Portal, Text, useTheme } from 'react-native-paper';

import HSButton from './HSButton';
import Constants from '../helpers/Constants';

export default function ConfirmDialog(props) {
  const { title, mainText, secondaryText, message, onClose, onApply, isOpen, size, isLoading = false, showCloseButton = true } = props;
  const theme = useTheme();

  return (
    <Portal>
      <Dialog
        visible={isOpen}
        onDismiss={onClose}
        dismissable={false}
        style={{
          width: size === 'sm' ? '80%' : '90%',
          backgroundColor: theme.colors.background
        }}
      >
        <Dialog.Title>
          <Text variant='titleLarge'>{title}</Text>
        </Dialog.Title>
        <Dialog.Content>
          <Text variant='bodyLarge'>{message}</Text>
        </Dialog.Content>
        {showCloseButton ? (
          <View style={styles.button}>
            <TouchableOpacity
              style={{
                backgroundColor: theme.colors.secondaryButtonBackground,
                borderWidth: 2,
                borderColor: theme.colors.secondaryButtonBorder,
                borderRadius: 8,
                paddingHorizontal: Constants.paddingLarge,
                justifyContent: 'center',
                alignItems: 'center'
              }}
              onPress={onClose}
              disabled={isLoading}
            >
              <Text style={[theme.fonts.titleMedium, { color: theme.colors.secondaryButtonBorder }]}>{secondaryText}</Text>
            </TouchableOpacity>
            <View style={{ display: 'flex' }}>
              <HSButton onPress={onApply} text={mainText} width={'auto'} loading={isLoading} />
            </View>
          </View>
        ) : (
          <HSButton onPress={onApply} text={mainText} width={'90%'} disabled={isLoading} />
        )}
      </Dialog>
    </Portal>
  );
}
const styles = StyleSheet.create({
  button: {
    paddingHorizontal: Constants.paddingLarge,
    paddingBottom: Constants.paddingLarge,
    justifyContent: 'space-between',
    flexDirection: 'row'
  }
});
