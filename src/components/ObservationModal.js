import { Modal, StyleSheet, TouchableWithoutFeedback, View } from 'react-native';
import { useTheme } from 'react-native-paper';

import Constants from '../helpers/Constants';

const ObservationModal = ({ isModalVisible, onClose, children }) => {
  const theme = useTheme();
  return (
    <Modal transparent={true} visible={isModalVisible} onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View
          style={{
            flex: 1,
            backgroundColor: theme.colors.shadow
          }}
        >
          <View
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              margin: Constants.marginLarge
            }}
          >
            <TouchableWithoutFeedback onPress={null}>
              <View style={styles(theme).bottomSheet}>{children}</View>
            </TouchableWithoutFeedback>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = (theme) =>
  StyleSheet.create({
    bottomSheet: {
      position: 'absolute',
      top: 0,
      width: '100%',
      borderRadius: 16,
      borderWidth: 1,
      borderColor: '#828282',
      backgroundColor: theme.colors.onPrimary,
      shadowColor: theme.colors.shadow,
      shadowOpacity: 30,
      shadowRadius: 2,
      shadowOffset: {
        height: 1,
        width: 1
      },
      margin: 40
    },
    bottomSheetContainer: {
      flex: 1
    }
  });

export default ObservationModal;
