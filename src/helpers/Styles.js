import { StyleSheet } from 'react-native';

const HSStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background
    },
    mainContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    flexRow: {
      flexDirection: 'row'
    },
    flexRowCenter: {
      flexDirection: 'row',
      alignItems: 'center'
    },
    flexColumn: {
      flexDirection: 'column'
    },
    rowContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between'
    },
    colContainer: {
      flexDirection: 'column',
      justifyContent: 'space-between'
    },
    borderBottom: {
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.outlineVariant
    },
    outlineBorder: {
      borderWidth: 1,
      borderColor: theme.colors.outline
    },
    iconTextColor: {
      color: theme.colors.iconText
    },
    alignSelf: {
      alignSelf: 'flex-end'
    },
    labelTextColor: {
      color: theme.colors.label
    },
    error: {
      color: theme.colors.error
    }
  });

export default HSStyles;
