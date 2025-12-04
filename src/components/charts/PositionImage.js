import { Image, useImage } from '@shopify/react-native-skia';

import enums from '../../helpers/Enums';
import utils from '../../helpers/Utils';

const PositionImage = ({ x, y, imagePosition, position, width = 28, height = 28 }) => {
  const positionImg = {
    Upright: useImage(require('../../assets/images/uprightDisplay.png')),
    'Lying Down': useImage(require('../../assets/images/lyingDownDisplay.png')),
    Standing: useImage(require('../../assets/images/standingDisplay.png')),
    Sitting: useImage(require('../../assets/images/sittingDisplay.png')),
    Supine: useImage(require('../../assets/images/supineDisplay.png')),
    Lumbar: useImage(require('../../assets/images/lumbarDisplay.png')),
    CustomUpright: useImage(require('../../assets/images/customSubPosition.png')),
    CustomLyingDown: useImage(require('../../assets/images/customLyingDown.png'))
  };

  const getImageForPosition = () => {
    if (positionImg[imagePosition]) {
      return positionImg[imagePosition];
    }

    switch (position) {
      case enums.position.upright:
        return positionImg['CustomUpright'];
      case enums.position.lyingDown:
        return positionImg['CustomLyingDown'];
      default:
        return null;
    }
  };

  return <Image image={getImageForPosition()} fit='contain' x={x} y={y ?? utils.screenHeight / 2.5} width={width} height={height} />;
};

export default PositionImage;
