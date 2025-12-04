import Icon from 'react-native-vector-icons/FontAwesome6';

function HSIcon(props) {
  const { color, name, size = 20, onPress } = props;
  return <Icon name={name} size={size} color={color} onPress={onPress} {...props} />;
}

export default HSIcon;
