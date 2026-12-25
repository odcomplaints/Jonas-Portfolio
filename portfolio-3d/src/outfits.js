// Kleiderschrank der Figur. Jede Liste ist ein Reiter in der Umkleide, der erste Eintrag ist nicht automatisch der Start (siehe START).
// sw: CSS-Hintergrund der kleinen Vorschau. Neue Farben brauchen nur einen neuen Eintrag, neue Formen auch Teile in three/figure.js.
import { SHIRTS } from './content.js';

const stripes = (cloth, line) => `linear-gradient(90deg,${cloth} 26%,${line} 0 35%,${cloth} 0 45%,${line} 0 54%,${cloth} 0 64%,${line} 0 73%,${cloth} 0)`;
export const START = { top: 'od-world', head: 'none', eyes: 'none', legs: 'black', feet: 'red' };
export const CLOSET = {
  // 'classic' ist der Camo-Hoodie mit Weste, alle anderen sind die Shirts aus content.js
  top: [{ id: 'classic', de: 'Camo-Hoodie mit Weste', en: 'Camo hoodie with vest' }, ...SHIRTS.map((s) => ({ id: s.id, de: s.title, en: s.title, cloth: s.cloth }))],
  head: [
    { id: 'none', de: 'Ohne', en: 'None', sw: 'linear-gradient(#2a1c17 46%,#e8b393 0)' },
    { id: 'beanie', kind: 'beanie', color: '#232225', de: 'Schwarze Mütze', en: 'Black beanie', sw: '#232225' },
    { id: 'beanie-red', kind: 'beanie', color: '#d62c26', de: 'Rote Mütze', en: 'Red beanie', sw: '#d62c26' },
    { id: 'cap', kind: 'cap', color: '#232225', de: 'Cap', en: 'Cap', sw: 'linear-gradient(#232225 62%,#d62c26 0)' },
    { id: 'cap-back', kind: 'cap', back: true, color: '#ece4d8', de: 'Cap andersrum', en: 'Backwards cap', sw: 'linear-gradient(#ece4d8 62%,#d62c26 0)' },
  ],
  // Die Sonnenbrille setzt sich die Figur beim No-Look-Wurf selbst auf
  eyes: [
    { id: 'none', de: 'Ohne Brille', en: 'No glasses', sw: 'radial-gradient(circle at 34% 50%,#161416 0 9%,#0000 10%),radial-gradient(circle at 66% 50%,#161416 0 9%,#0000 10%),#e8b393' },
    { id: 'shades', shades: true, de: 'Sonnenbrille', en: 'Sunglasses', sw: 'linear-gradient(#e8b393 32%,#161416 0 68%,#e8b393 0)' },
  ],
  legs: [
    { id: 'black', cloth: '#242326', line: '#f1ece6', de: 'Schwarz, drei Streifen', en: 'Black, three stripes' },
    { id: 'grey', cloth: '#b5aea9', line: '#242326', de: 'Grau, drei Streifen', en: 'Grey, three stripes' },
    { id: 'red', cloth: '#c92a25', line: '#f1ece6', de: 'Rot, drei Streifen', en: 'Red, three stripes' },
    { id: 'denim', cloth: '#414c5e', de: 'Jeans', en: 'Jeans', sw: '#414c5e' },
    { id: 'camo', camo: true, de: 'Camo', en: 'Camo' },
  ].map((l) => ({ ...l, sw: l.line ? stripes(l.cloth, l.line) : l.sw })),
  feet: [
    { id: 'red', up: '#e5322d', toe: '#f4f0eb', sole: '#f4f0eb', lace: '#f4f0eb', de: 'Rote Sneaker', en: 'Red sneakers', sw: 'linear-gradient(#e5322d 66%,#f4f0eb 0)' },
    { id: 'black', up: '#232225', toe: '#f4f0eb', sole: '#f4f0eb', lace: '#f4f0eb', de: 'Schwarze Sneaker', en: 'Black sneakers', sw: 'linear-gradient(#232225 66%,#f4f0eb 0)' },
    { id: 'white', up: '#f4f0eb', toe: '#f4f0eb', sole: '#cfc7bf', lace: '#d62c26', de: 'Weiße Sneaker', en: 'White sneakers', sw: 'linear-gradient(#f4f0eb 66%,#d62c26 0 74%,#cfc7bf 0)' },
    { id: 'slides', slides: true, up: '#f4f0eb', toe: '#f4f0eb', sole: '#232225', lace: '#f4f0eb', de: 'Schlappen mit Socken', en: 'Slides with socks', sw: 'linear-gradient(#f4f0eb 34%,#232225 0)' },
  ],
};
