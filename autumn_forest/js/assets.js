// Image loader. Every sprite listed in sprites.js lives in assets/<name>.webp.
import { SPRITES } from './sprites.js';

export const images = {};

export function loadAssets() {
  return Promise.all(Object.keys(SPRITES).map((name) => new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => { images[name] = img; resolve(); };
    img.onerror = () => reject(new Error(`Не удалось загрузить assets/${name}.webp`));
    img.src = `assets/${name}.webp`;
  })));
}
