import { createSound } from './audio.js';
import { VIEW } from './config.js';
import { createInput } from './input.js';
import { drawGame } from './render.js';
import { createWorld, snapshot, startMatch, updateWorld } from './world.js';

const canvas = document.querySelector('#pitch');
const context = canvas.getContext('2d');
const status = document.querySelector('#sr-status');
const params = new URLSearchParams(window.location.search);
const state = createWorld(params.get('shot') ?? '');
const input = createInput(canvas, VIEW);
const sound = createSound();
let previousTime = performance.now();
let lastStatus = '';

function announce() {
  const text = `${state.mode}, Lanterns ${state.score[0]}, Ember ${state.score[1]}, ${Math.ceil(state.timeLeft)} seconds left`;
  if (text !== lastStatus) {
    status.textContent = text;
    lastStatus = text;
  }
}

function frame(now) {
  const dt = Math.min(0.033, Math.max(0, (now - previousTime) / 1000));
  previousTime = now;

  if ((state.mode === 'start' && (input.clicked || input.pressed.has('enter') || input.pressed.has(' '))) ||
      (state.mode === 'end' && (input.clicked || input.pressed.has('r') || input.pressed.has('enter')))) {
    sound.unlock();
    sound.whistle();
    startMatch(state);
    input.consumeFrame();
  } else if (input.pressed.has('p') && (state.mode === 'play' || state.mode === 'pause')) {
    if (state.mode === 'play') {
      state.previousMode = state.mode;
      state.mode = 'pause';
    } else {
      state.mode = state.previousMode;
    }
    input.consumeFrame();
  } else if (input.pressed.has('r') && state.mode === 'play') {
    sound.unlock();
    startMatch(state);
    input.consumeFrame();
  } else {
    if (input.clicked || input.pressed.size) sound.unlock();
    updateWorld(state, input, dt, sound);
    input.consumeFrame();
  }

  drawGame(context, state, input);
  announce();
  requestAnimationFrame(frame);
}

window.__lanternLeague = {
  state,
  snapshot: () => snapshot(state),
  start: () => startMatch(state),
};

drawGame(context, state, input);
requestAnimationFrame(frame);
