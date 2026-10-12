/**
 * Diccionario sabor -> imagen de la lata, con require() literal por entrada
 * (Metro no soporta require() con rutas dinámicas, tiene que resolverse en
 * build-time). Las claves coinciden exactamente con Catalogo.Sabor.
 */

import type {ImageSourcePropType} from 'react-native';

const imagenesMonster: Record<string, ImageSourcePropType> = {
  'Absolutely Zero': require('./images/Absolutely Zero.png'),
  'Aussie Style Lemonade': require('./images/Aussie Style Lemonade.png'),
  'Full Throttle': require('./images/Full Throttle.png'),
  'Juiced Bad Apple': require('./images/Juiced Bad Apple.png'),
  'Juiced Khaotic': require('./images/Juiced Khaotic.png'),
  'Juiced Mixxd Punch': require('./images/Juiced Mixxd Punch.png'),
  'Juiced Monarch': require('./images/Juiced Monarch.png'),
  'Juiced Rio Punch': require('./images/Juiced Rio Punch.png'),
  'Juiced Viking Berry': require('./images/Juiced Viking Berry.png'),
  'Lando Norris (F1 Edition)': require('./images/Lando Norris (F1 Edition).png'),
  'Mango Loco': require('./images/Mango Loco.png'),
  'Original Green': require('./images/Original Green.png'),
  'Rehab Lemonade': require('./images/Rehab Lemonade.png'),
  'Rehab Tea+Peach': require('./images/Rehab Tea+Peach.png'),
  'Rehab Wildberry': require('./images/Rehab Wildberry.png'),
  'Ultra Fantasy Ruby Red': require('./images/Ultra Fantasy Ruby Red.png'),
  'Ultra Fiesta Mango': require('./images/Ultra Fiesta Mango.png'),
  'Ultra Golden Pineapple': require('./images/Ultra Golden Pineapple.png'),
  'Ultra Paradise': require('./images/Ultra Paradise.png'),
  'Ultra Peachy Keen': require('./images/Ultra Peachy Keen.png'),
  'Ultra Red': require('./images/Ultra Red.png'),
  'Ultra Rosa': require('./images/Ultra Rosa.png'),
  'Ultra Strawberry Dreams': require('./images/Ultra Strawberry Dreams.png'),
  'Ultra Vice Guava': require('./images/Ultra Vice Guava.png'),
  'Ultra Watermelon': require('./images/Ultra Watermelon.png'),
  'Ultra White': require('./images/Ultra White.png'),
  'Zero Sugar': require('./images/Zero Sugar.png'),
};

export default imagenesMonster;
