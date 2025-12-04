import { Modal, StyleSheet, TouchableWithoutFeedback, View } from 'react-native';
import { useTheme } from 'react-native-paper';

import Constants from '../helpers/Constants';

const HSModal = ({ isModalVisible, onClose, isBorder = false, children }) => {
  const theme = useTheme();

  return (
    isModalVisible && (
      <Modal animationType='slide' transparent visible={isModalVisible}>
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles(theme).centeredView}>
            <View style={[styles(theme).modalView, { borderWidth: isBorder ? 1 : 0, borderColor: theme.colors.secondaryButtonBorder }]}>
              <TouchableWithoutFeedback onPress={null}>{children}</TouchableWithoutFeedback>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    )
  );
};

const styles = (theme) =>
  StyleSheet.create({
    centeredView: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.colors.shadow
    },
    modalView: {
      backgroundColor: theme.colors.surface,
      borderRadius: 10,
      shadowColor: theme.colors.shadow,
      shadowOffset: {
        width: 0,
        height: 2
      },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 5,
      width: '90%',
      padding: Constants.paddingMedium
    }
  });

export default HSModal;
