/* MathML from a few short functions. The browser sets it itself, with the small maths font in assets/fonts. */
const tag = (name) => (...c) => `<${name}>${c.join('')}</${name}>`;
export const i = (x) => `<mi>${x}</mi>`;                                   // one letter: italic; a word: upright
export const up = (x) => `<mi mathvariant="normal">${x}</mi>`;
export const n = (x) => `<mn>${x}</mn>`;
export const o = (x, how = '') => `<mo${how && ' ' + how}>${x}</mo>`;
export const row = tag('mrow'), sub = tag('msub'), sup = tag('msup'), both = tag('msubsup'), frac = tag('mfrac'), under = tag('munder');
export const fence = (a, b, ...c) => row(o(a, 'stretchy="false"'), ...c, o(b, 'stretchy="false"')), par = (...c) => fence('(', ')', ...c);
export const loss = (name) => sub(i('ℒ'), up(name));
/** Pieces of one equation; they stay whole and wrap between each other on a narrow screen. */
export const equation = (...pieces) => `<div class="eq">${pieces.map((p) => `<math>${p}</math>`).join('')}</div>`;
