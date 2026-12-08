import { GOAL, PITCH, TEAM_COLORS, TEAM_NAMES, VIEW } from './config.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function panel(ctx, x, y, width, height, fill = 'rgba(4, 24, 38, 0.88)') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  roundedRect(ctx, x, y, width, height, 22);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,255,255,.28)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawCrowd(ctx, state) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, '#102a43');
  gradient.addColorStop(0.16, '#123524');
  gradient.addColorStop(0.88, '#0d2f22');
  gradient.addColorStop(1, '#081b2a');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  const colors = ['#f8d66d', '#5eead4', '#fda4af', '#bfdbfe', '#ffffff', '#fb923c'];
  for (let row = 0; row < 5; row++) {
    for (let i = 0; i < 92; i++) {
      const x = 18 + i * 13.7 + ((row % 2) * 5);
      const bounce = Math.sin(state.elapsed * 3 + i * 0.7 + row) * (state.mode === 'goal' ? 3 : 0.8);
      ctx.fillStyle = colors[(i * 7 + row * 11) % colors.length];
      ctx.globalAlpha = 0.52 + ((i + row) % 4) * 0.1;
      ctx.beginPath();
      ctx.arc(x, 24 + row * 15 + bounce, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, 682 + row * 8 - bounce * 0.4, 3.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  for (const x of [92, 1188]) {
    const glow = ctx.createRadialGradient(x, 74, 4, x, 74, 150);
    glow.addColorStop(0, 'rgba(255,246,190,.75)');
    glow.addColorStop(1, 'rgba(255,246,190,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 160, 0, 320, 230);
    ctx.fillStyle = '#e2e8f0';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(x - 18 + i * 12, 72, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawPitch(ctx) {
  const width = PITCH.right - PITCH.left;
  const height = PITCH.bottom - PITCH.top;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.5)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  roundedRect(ctx, PITCH.left - 18, PITCH.top - 18, width + 36, height + 36, 28);
  ctx.fillStyle = '#14532d';
  ctx.fill();
  ctx.restore();

  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i % 2 ? '#1d7a43' : '#23854a';
    ctx.fillRect(PITCH.left + i * width / 14, PITCH.top, width / 14 + 1, height);
  }
  const sheen = ctx.createLinearGradient(PITCH.left, PITCH.top, PITCH.right, PITCH.bottom);
  sheen.addColorStop(0, 'rgba(255,255,255,.10)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(0,0,0,.14)');
  ctx.fillStyle = sheen;
  ctx.fillRect(PITCH.left, PITCH.top, width, height);

  ctx.strokeStyle = 'rgba(255,255,255,.92)';
  ctx.lineWidth = 4;
  ctx.strokeRect(PITCH.left, PITCH.top, width, height);
  ctx.beginPath();
  ctx.moveTo(PITCH.centerX, PITCH.top);
  ctx.lineTo(PITCH.centerX, PITCH.bottom);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PITCH.centerX, PITCH.centerY, 82, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(PITCH.centerX, PITCH.centerY, 5, 0, Math.PI * 2); ctx.fill();

  for (const side of [0, 1]) {
    const x = side === 0 ? PITCH.left : PITCH.right - 172;
    const smallX = side === 0 ? PITCH.left : PITCH.right - 72;
    ctx.strokeRect(x, 222, 172, 316);
    ctx.strokeRect(smallX, 292, 72, 176);
    const spotX = side === 0 ? PITCH.left + 118 : PITCH.right - 118;
    ctx.beginPath(); ctx.arc(spotX, PITCH.centerY, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.arc(spotX, PITCH.centerY, 62, side === 0 ? -0.93 : Math.PI - 0.93, side === 0 ? 0.93 : Math.PI + 0.93);
    ctx.stroke();
  }

  for (const [x, y, start] of [
    [PITCH.left, PITCH.top, 0], [PITCH.right, PITCH.top, Math.PI / 2],
    [PITCH.right, PITCH.bottom, Math.PI], [PITCH.left, PITCH.bottom, Math.PI * 1.5],
  ]) {
    ctx.beginPath(); ctx.arc(x, y, 24, start, start + Math.PI / 2); ctx.stroke();
  }
  drawGoal(ctx, 0);
  drawGoal(ctx, 1);
}

function drawGoal(ctx, side) {
  const x = side === 0 ? PITCH.left - GOAL.depth : PITCH.right;
  ctx.save();
  ctx.fillStyle = 'rgba(226,246,255,.20)';
  ctx.fillRect(x, GOAL.top, GOAL.depth, GOAL.bottom - GOAL.top);
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * GOAL.depth / 4, GOAL.top);
    ctx.lineTo(x + i * GOAL.depth / 4, GOAL.bottom);
    ctx.stroke();
  }
  for (let i = 0; i <= 6; i++) {
    const y = GOAL.top + i * (GOAL.bottom - GOAL.top) / 6;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + GOAL.depth, y); ctx.stroke();
  }
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.strokeRect(x, GOAL.top, GOAL.depth, GOAL.bottom - GOAL.top);
  ctx.restore();
}

function drawGates(ctx, state) {
  for (const gate of state.gates) {
    const pulse = 1 + Math.sin(state.elapsed * 4 + gate.phase) * 0.045 + gate.pulse * 0.18;
    ctx.save();
    ctx.translate(gate.x, gate.y);
    ctx.scale(pulse, pulse);
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 58);
    glow.addColorStop(0, 'rgba(255,209,102,.42)');
    glow.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, 58, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 7;
    ctx.shadowColor = '#ffb703';
    ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.arc(0, 0, gate.radius, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.9)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, gate.radius - 7, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ff8c42';
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.bezierCurveTo(15, -4, 12, 13, 0, 20);
    ctx.bezierCurveTo(-13, 12, -15, -5, 0, -20);
    ctx.fill();
    ctx.fillStyle = '#fff7d6';
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.bezierCurveTo(7, 2, 6, 10, 0, 14);
    ctx.bezierCurveTo(-7, 9, -6, 1, 0, -7);
    ctx.fill();
    ctx.fillStyle = 'rgba(4,24,38,.82)';
    roundedRect(ctx, -24, 39, 48, 20, 10);
    ctx.fill();
    ctx.fillStyle = '#ffe8a3';
    ctx.font = '800 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GATE +1', 0, 53);
    ctx.restore();
  }
}

function drawPlayer(ctx, player, state) {
  const colors = TEAM_COLORS[player.team];
  const shirt = player.role === 'GK' ? colors.keeper : colors.shirt;
  const speed = Math.hypot(player.vx, player.vy);
  const stride = Math.sin(player.runPhase) * clamp(speed / 42, 0, 7);
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  ctx.beginPath(); ctx.ellipse(3, 24, 20, 7, 0, 0, Math.PI * 2); ctx.fill();

  if (player.id === state.controlled && state.mode !== 'end') {
    ctx.strokeStyle = '#fff176';
    ctx.lineWidth = 4;
    ctx.shadowColor = '#ffd166';
    ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.ellipse(0, 22, 27, 11, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff176';
    ctx.beginPath();
    ctx.moveTo(0, -43); ctx.lineTo(-9, -55); ctx.lineTo(9, -55); ctx.closePath(); ctx.fill();
  }

  ctx.strokeStyle = '#7c4a2d';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 12); ctx.lineTo(-8 - stride, 27);
  ctx.moveTo(7, 12); ctx.lineTo(9 + stride, 27);
  ctx.stroke();
  ctx.strokeStyle = colors.socks;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-8 - stride * 0.7, 23); ctx.lineTo(-8 - stride, 28);
  ctx.moveTo(9 + stride * 0.7, 23); ctx.lineTo(9 + stride, 28);
  ctx.stroke();

  ctx.fillStyle = colors.shorts;
  roundedRect(ctx, -13, 5, 26, 15, 5); ctx.fill();
  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.moveTo(-16, -18);
  ctx.lineTo(16, -18);
  ctx.lineTo(13, 10);
  ctx.lineTo(-13, 10);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.22)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = colors.trim;
  ctx.fillRect(-16, -19, 32, 5);
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(player.number), 0, 4);

  ctx.strokeStyle = '#8d5524';
  ctx.lineWidth = 6;
  const armSwing = Math.cos(player.runPhase) * clamp(speed / 55, 0, 5);
  ctx.beginPath();
  ctx.moveTo(-14, -13); ctx.lineTo(-22, 3 + armSwing);
  ctx.moveTo(14, -13); ctx.lineTo(22, 3 - armSwing);
  ctx.stroke();

  ctx.fillStyle = player.id % 3 === 0 ? '#8d5524' : player.id % 3 === 1 ? '#c68642' : '#f1c27d';
  ctx.beginPath(); ctx.arc(0, -29, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = player.team === 0 ? '#123524' : '#32131f';
  ctx.beginPath(); ctx.arc(0, -34, 11, Math.PI, Math.PI * 2); ctx.fill();
  const noseX = Math.cos(player.facing) * 10;
  const noseY = Math.sin(player.facing) * 4;
  ctx.fillStyle = '#17202a';
  ctx.beginPath(); ctx.arc(noseX * 0.55, -28 + noseY * 0.35, 1.8, 0, Math.PI * 2); ctx.fill();

  if (player.role === 'GK') {
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-23, 4 + armSwing, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(23, 4 - armSwing, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawBall(ctx, state) {
  const ball = state.ball;
  ctx.save();
  if (ball.trail.length > 1) {
    ctx.strokeStyle = ball.doubleValue ? 'rgba(255,183,3,.72)' : 'rgba(255,255,255,.38)';
    ctx.lineWidth = ball.doubleValue ? 6 : 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ball.trail.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,.3)';
  ctx.beginPath(); ctx.ellipse(ball.x + 4, ball.y + 13, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
  const lift = ball.z * 0.38;
  const radius = 11 + ball.z * 0.025;
  ctx.translate(ball.x, ball.y - lift);
  ctx.rotate(state.elapsed * 3 + ball.x * 0.01);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#263238';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1b2430';
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const angle = -Math.PI / 2 + i * Math.PI * 2 / 5;
    const x = Math.cos(angle) * radius * 0.42;
    const y = Math.sin(angle) * radius * 0.42;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 5; i++) {
    const angle = -Math.PI / 2 + i * Math.PI * 2 / 5;
    ctx.beginPath();
    ctx.arc(Math.cos(angle) * radius * 0.82, Math.sin(angle) * radius * 0.82, radius * 0.17, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawAim(ctx, state, input) {
  const player = state.players[state.controlled];
  if (state.mode !== 'play' || state.ball.owner !== player.id) return;
  ctx.save();
  if (input.mouse.moved) {
    ctx.strokeStyle = state.charging ? 'rgba(255,209,102,.95)' : 'rgba(255,255,255,.42)';
    ctx.lineWidth = state.charging ? 4 : 2;
    ctx.setLineDash([8, 9]);
    ctx.beginPath();
    ctx.moveTo(state.ball.x, state.ball.y);
    ctx.lineTo(input.mouse.x, input.mouse.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#fff';
    ctx.beginPath(); ctx.arc(input.mouse.x, input.mouse.y, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(input.mouse.x - 19, input.mouse.y); ctx.lineTo(input.mouse.x - 7, input.mouse.y);
    ctx.moveTo(input.mouse.x + 7, input.mouse.y); ctx.lineTo(input.mouse.x + 19, input.mouse.y);
    ctx.moveTo(input.mouse.x, input.mouse.y - 19); ctx.lineTo(input.mouse.x, input.mouse.y - 7);
    ctx.moveTo(input.mouse.x, input.mouse.y + 7); ctx.lineTo(input.mouse.x, input.mouse.y + 19);
    ctx.stroke();
  }
  if (state.charging) {
    const width = 76;
    ctx.fillStyle = 'rgba(0,0,0,.55)';
    roundedRect(ctx, player.x - width / 2, player.y - 72, width, 12, 6); ctx.fill();
    const gradient = ctx.createLinearGradient(player.x - width / 2, 0, player.x + width / 2, 0);
    gradient.addColorStop(0, '#5eead4');
    gradient.addColorStop(0.65, '#ffd166');
    gradient.addColorStop(1, '#ef476f');
    ctx.fillStyle = gradient;
    roundedRect(ctx, player.x - width / 2 + 2, player.y - 70, (width - 4) * state.shotCharge, 8, 4); ctx.fill();
  }
  ctx.restore();
}

function formatClock(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

function drawHud(ctx, state) {
  panel(ctx, 356, 14, 568, 76, 'rgba(3, 22, 36, 0.92)');
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5eead4';
  ctx.font = '900 25px system-ui, sans-serif';
  ctx.fillText(TEAM_NAMES[0], 468, 47);
  ctx.fillStyle = '#fda4af';
  ctx.fillText(TEAM_NAMES[1], 812, 47);
  ctx.fillStyle = '#ffffff';
  ctx.font = '950 42px system-ui, sans-serif';
  ctx.fillText(`${state.score[0]} — ${state.score[1]}`, 640, 55);
  ctx.fillStyle = state.timeLeft <= 10 && state.mode === 'play' ? '#ffd166' : '#dbeafe';
  ctx.font = '850 20px system-ui, sans-serif';
  ctx.fillText(formatClock(state.timeLeft), 640, 81);

  for (let team = 0; team < 2; team++) {
    const startX = team === 0 ? 414 : 758;
    ctx.fillStyle = 'rgba(255,255,255,.72)';
    ctx.font = '750 11px system-ui, sans-serif';
    ctx.fillText('GATEFIRE', startX + 54, 68);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(startX + 34 + i * 20, 80, 7, 0, Math.PI * 2);
      ctx.fillStyle = i < state.gateCharge[team] ? '#ffd166' : 'rgba(255,255,255,.18)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.55)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  const player = state.players[state.controlled];
  panel(ctx, 28, 18, 238, 66, 'rgba(3,22,36,.78)');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e0f2fe';
  ctx.font = '800 14px system-ui, sans-serif';
  ctx.fillText(`YOU  #${player.number} ${player.role}`, 46, 43);
  ctx.fillStyle = 'rgba(255,255,255,.2)';
  roundedRect(ctx, 46, 55, 188, 12, 6); ctx.fill();
  ctx.fillStyle = player.stamina > 28 ? '#5eead4' : '#fb7185';
  roundedRect(ctx, 46, 55, 188 * player.stamina / 100, 12, 6); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.fillText('STAMINA', 50, 65);

  panel(ctx, 1014, 18, 238, 66, 'rgba(3,22,36,.78)');
  ctx.fillStyle = '#ffe8a3';
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.fillText('THREAD THE RINGS', 1034, 43);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '650 13px system-ui, sans-serif';
  ctx.fillText('2 charges = double goal', 1034, 65);
  ctx.restore();
}

function drawBanner(ctx, state) {
  if (!state.banner || state.bannerTime <= 0 || state.mode === 'start' || state.mode === 'end') return;
  ctx.save();
  ctx.globalAlpha = clamp(state.bannerTime, 0, 1);
  ctx.font = state.mode === 'goal' ? '950 48px system-ui, sans-serif' : '850 25px system-ui, sans-serif';
  const width = Math.min(900, ctx.measureText(state.banner).width + 64);
  panel(ctx, 640 - width / 2, state.mode === 'goal' ? 292 : 96, width, state.mode === 'goal' ? 82 : 48, 'rgba(3,22,36,.88)');
  ctx.fillStyle = state.mode === 'goal' ? '#ffd166' : '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(state.banner, 640, state.mode === 'goal' ? 347 : 128);
  ctx.restore();
}

function drawStart(ctx, state) {
  panel(ctx, 338, 142, 604, 438, 'rgba(3, 24, 40, 0.91)');
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = '950 52px system-ui, sans-serif';
  ctx.fillText('LANTERN LEAGUE', 640, 205);
  ctx.fillStyle = '#5eead4';
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillText('GATEFIRE FOOTBALL', 640, 238);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '650 19px system-ui, sans-serif';
  ctx.fillText('Five-a-side soccer under the floodlights.', 640, 276);
  ctx.fillText('Pass through the floating rings to charge Gatefire:', 640, 304);
  ctx.fillStyle = '#ffe8a3';
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.fillText('spend 2 charges on a curved shot worth DOUBLE.', 640, 332);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 18px system-ui, sans-serif';
  const lines = [
    'WASD / arrows — move        Shift — sprint',
    'Space / J — pass toward mouse',
    'Hold mouse / K — charge shot, release to fire',
    'L / right-click — tackle     Q — switch player',
  ];
  lines.forEach((line, index) => ctx.fillText(line, 420, 382 + index * 31));
  ctx.textAlign = 'center';
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '650 16px system-ui, sans-serif';
  ctx.fillText('90 seconds · boards keep the ball in play · most points wins', 640, 522);

  const pulse = 1 + Math.sin(state.elapsed * 4) * 0.025;
  ctx.translate(640, 552);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#13b8a6';
  roundedRect(ctx, -142, -24, 284, 48, 24); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '950 21px system-ui, sans-serif';
  ctx.fillText('CLICK OR PRESS ENTER', 0, 8);
  ctx.restore();
}

function drawEnd(ctx, state) {
  panel(ctx, 348, 150, 584, 420, 'rgba(3, 24, 40, 0.92)');
  ctx.save();
  ctx.textAlign = 'center';
  const result = state.score[0] > state.score[1] ? 'LANTERNS WIN!' : state.score[0] < state.score[1] ? 'EMBER WINS' : 'A DRAW UNDER THE LIGHTS';
  ctx.fillStyle = state.score[0] >= state.score[1] ? '#5eead4' : '#fda4af';
  ctx.font = '950 47px system-ui, sans-serif';
  ctx.fillText(result, 640, 218);
  ctx.fillStyle = '#ffffff';
  ctx.font = '950 72px system-ui, sans-serif';
  ctx.fillText(`${state.score[0]} — ${state.score[1]}`, 640, 300);
  ctx.font = '750 18px system-ui, sans-serif';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('FULL TIME', 640, 334);

  const rows = [
    ['Shots', state.stats[0].shots, state.stats[1].shots],
    ['Passes', state.stats[0].passes, state.stats[1].passes],
    ['Gate passes', state.stats[0].gates, state.stats[1].gates],
    ['Tackles won', state.stats[0].tackles, state.stats[1].tackles],
  ];
  ctx.font = '750 19px system-ui, sans-serif';
  rows.forEach(([label, home, away], index) => {
    const y = 382 + index * 34;
    ctx.textAlign = 'right'; ctx.fillStyle = '#5eead4'; ctx.fillText(String(home), 540, y);
    ctx.textAlign = 'center'; ctx.fillStyle = '#e2e8f0'; ctx.fillText(label, 640, y);
    ctx.textAlign = 'left'; ctx.fillStyle = '#fda4af'; ctx.fillText(String(away), 740, y);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillText('CLICK OR PRESS R FOR A REMATCH', 640, 540);
  ctx.restore();
}

function drawParticles(ctx, state) {
  ctx.save();
  for (const particle of state.particles) {
    ctx.globalAlpha = clamp(particle.life / particle.maxLife, 0, 1);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawGame(ctx, state, input) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawCrowd(ctx, state);
  drawPitch(ctx);
  drawGates(ctx, state);
  drawAim(ctx, state, input);
  const sortedPlayers = [...state.players].sort((a, b) => a.y - b.y);
  for (const player of sortedPlayers) drawPlayer(ctx, player, state);
  drawBall(ctx, state);
  drawParticles(ctx, state);
  drawHud(ctx, state);
  drawBanner(ctx, state);
  if (state.mode === 'start') drawStart(ctx, state);
  if (state.mode === 'end') drawEnd(ctx, state);
  if (state.mode === 'pause') {
    panel(ctx, 490, 292, 300, 126);
    ctx.fillStyle = '#fff';
    ctx.font = '950 42px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', 640, 348);
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.fillText('Press P to resume', 640, 386);
  }
  if (state.mode === 'play' || state.mode === 'goal') {
    ctx.save();
    ctx.fillStyle = 'rgba(3,22,36,.72)';
    roundedRect(ctx, 365, 680, 550, 30, 15); ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WASD move · Space pass · hold mouse/K shoot · L tackle · Q switch · P pause', 640, 700);
    ctx.restore();
  }
}
