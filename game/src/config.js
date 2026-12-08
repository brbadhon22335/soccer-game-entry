export const VIEW = { width: 1280, height: 720 };
export const PITCH = { left: 74, right: 1206, top: 112, bottom: 648, centerX: 640, centerY: 380 };
export const GOAL = { top: 326, bottom: 434, depth: 34 };
export const MATCH_SECONDS = 90;
export const TEAM_NAMES = ['LANTERNS', 'EMBER'];
export const TEAM_COLORS = [
  { shirt: '#13b8a6', trim: '#eafffb', shorts: '#083f4d', socks: '#f8d66d', keeper: '#f7c948' },
  { shirt: '#f06449', trim: '#fff3e8', shorts: '#4c1d2f', socks: '#ffe3a3', keeper: '#8b5cf6' },
];
export const FORMATIONS = [
  [
    { role: 'GK', x: 116, y: 380, number: 1 },
    { role: 'DF', x: 302, y: 248, number: 4 },
    { role: 'DF', x: 302, y: 512, number: 5 },
    { role: 'MF', x: 474, y: 380, number: 8 },
    { role: 'FW', x: 590, y: 380, number: 9 },
  ],
  [
    { role: 'GK', x: 1164, y: 380, number: 1 },
    { role: 'DF', x: 978, y: 248, number: 4 },
    { role: 'DF', x: 978, y: 512, number: 5 },
    { role: 'MF', x: 806, y: 380, number: 8 },
    { role: 'FW', x: 690, y: 380, number: 9 },
  ],
];
export const GATE_HOMES = [
  { x: 430, y: 252, phase: 0.2 },
  { x: 640, y: 510, phase: 2.1 },
  { x: 850, y: 252, phase: 4.0 },
];
