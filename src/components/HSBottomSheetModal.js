import { Modal, StyleSheet, TouchableWithoutFeedback, View } from 'react-native';
import { useTheme } from 'react-native-paper';

import Utils from '../helpers/Utils';

const HSBottomSheetModal = ({ isModalVisible, onClose, children, size = 'md' }) => {
  const theme = useTheme();

  return (
    <Modal animationType='slide' transparent={true} visible={isModalVisible} onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            backgroundColor: theme.colors.shadow
          }}
        >
          <View
            style={[
              styles(theme).bottomSheet,
              size === 'md' ? styles(theme).mdBottomSheet : size === 'lg' ? styles(theme).lgBottomSheet : styles(theme).xsBottomSheet
            ]}
          >
            <TouchableWithoutFeedback onPress={null}>
              <View style={styles(theme).bottomSheetContainer}>{children}</View>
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
      bottom: 0,
      width: '100%',
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
      borderWidth: 1,
      borderColor: '#828282',
      backgroundColor: theme.colors.onPrimary,
      shadowColor: theme.colors.shadow,
      shadowOpacity: 30,
      shadowRadius: 2,
      shadowOffset: {
        height: 1,
        width: 1
      }
    },
    mdBottomSheet: {
      height: Utils.screenHeight / 1.2,
      minHeight: 480
    },
    xsBottomSheet: {
      height: 'auto'
    },
    lgBottomSheet: {
      height: Utils.screenHeight / 1.05,
      minHeight: 480
    },
    bottomSheetContainer: {
      flex: 1
    }
  });

export default HSBottomSheetModal;
