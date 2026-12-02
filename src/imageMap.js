import hero from './images/hero.jpg';
import tozalash from './images/tozalash.jpg';
import santexnika from './images/santexnika.jpg';
import elektrik from './images/elektrik.jpg';
import mebel from './images/mebel.jpg';
import konditsioner from './images/konditsioner.jpg';
import tamirlash from './images/tamirlash.jpg';
import tarjima from './images/tarjima.jpg';
import yuk from './images/yuk.jpg';
import hovli from './images/hovli.jpg';
import dasturlash from './images/dasturlash.jpg';
import buyurtmachi from './images/buyurtmachi.jpg';
import ijrochi from './images/ijrochi.jpg';

const IMAGES = {
  hero,
  tozalash,
  santexnika,
  elektrik,
  mebel,
  konditsioner,
  tamirlash,
  tarjima,
  yuk,
  hovli,
  dasturlash,
  buyurtmachi,
  ijrochi,
};

export default IMAGES;

const NOT_CATEGORY = ['hero', 'buyurtmachi', 'ijrochi'];

export const getCategoryImage = (name = '') => {
  const n = name.toLowerCase();
  const key = Object.keys(IMAGES).find(
    (k) => !NOT_CATEGORY.includes(k) && n.includes(k)
  );
  return key ? IMAGES[key] : null;
};