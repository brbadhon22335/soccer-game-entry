import { FORMATIONS, GATE_HOMES, GOAL, MATCH_SECONDS, PITCH } from './config.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const length = (x, y) => Math.hypot(x, y) || 1;
const normalize = (x, y) => {
  const size = length(x, y);
  return { x: x / size, y: y / size };
};

function nextRandom(state) {
  state.seed = (state.seed * 1664525 + 1013904223) >>> 0;
  return state.seed / 4294967296;
}

function makePlayers() {
  return FORMATIONS.flatMap((formation, team) => formation.map((spot, index) => ({
    id: team * 5 + index,
    team,
    index,
    role: spot.role,
    number: spot.number,
    home: { x: spot.x, y: spot.y },
    x: spot.x,
    y: spot.y,
    vx: 0,
    vy: 0,
    facing: team === 0 ? 0 : Math.PI,
    stamina: 100,
    tackleCooldown: 0,
    decisionCooldown: 0.3 + index * 0.13,
    runPhase: index * 1.7 + team,
  })));
}

function makeBall() {
  return {
    x: PITCH.centerX, y: PITCH.centerY, vx: 0, vy: 0, z: 0, vz: 0,
    owner: null, lastTouch: null, passTeam: null, passTarget: null,
    shotTeam: null, doubleValue: false, curve: 0, kickCooldown: 0,
    gateHits: [], trail: [],
  };
}

export function createWorld(shot = '') {
  const state = {
    mode: 'start',
    previousMode: 'play',
    elapsed: 0,
    timeLeft: MATCH_SECONDS,
    score: [0, 0],
    players: makePlayers(),
    ball: makeBall(),
    controlled: 4,
    gates: GATE_HOMES.map((gate) => ({ ...gate, x: gate.x, y: gate.y, radius: 36, pulse: 0 })),
    gateCharge: [0, 0],
    banner: '',
    bannerTime: 0,
    goalTimer: 0,
    kickoffTeam: 0,
    charging: false,
    shotCharge: 0,
    switchCooldown: 0,
    autoSwitchCooldown: 0,
    particles: [],
    stats: [
      { shots: 0, passes: 0, gates: 0, tackles: 0 },
      { shots: 0, passes: 0, gates: 0, tackles: 0 },
    ],
    seed: 20261208,
    frozenForShot: false,
    lastScorer: null,
  };
  resetKickoff(state, 0, 'Lanterns to kick off');
  if (shot === 'play') stagePlayScreenshot(state);
  if (shot === 'end') stageEndScreenshot(state);
  return state;
}

export function startMatch(state) {
  state.mode = 'play';
  state.elapsed = 0;
  state.timeLeft = MATCH_SECONDS;
  state.score = [0, 0];
  state.gateCharge = [0, 0];
  state.stats = [
    { shots: 0, passes: 0, gates: 0, tackles: 0 },
    { shots: 0, passes: 0, gates: 0, tackles: 0 },
  ];
  state.particles = [];
  resetKickoff(state, 0, 'Kick off — shape the move!');
}

function resetKickoff(state, possessionTeam, message) {
  for (const player of state.players) {
    player.x = player.home.x;
    player.y = player.home.y;
    player.vx = 0;
    player.vy = 0;
    player.facing = player.team === 0 ? 0 : Math.PI;
    player.stamina = Math.max(72, player.stamina);
    player.tackleCooldown = player.team === possessionTeam ? 0 : 1.15;
    player.decisionCooldown = 0.35 + player.index * 0.1;
    if (player.team !== possessionTeam && player.role === 'FW') player.x += player.team === 0 ? -92 : 92;
    if (player.team !== possessionTeam && player.role === 'MF') player.x += player.team === 0 ? -42 : 42;
  }
  state.ball = makeBall();
  const owner = state.players[possessionTeam * 5 + 4];
  owner.x = PITCH.centerX + (possessionTeam === 0 ? -34 : 34);
  owner.y = PITCH.centerY;
  state.ball.owner = owner.id;
  state.ball.lastTouch = possessionTeam;
  placeBallAtOwner(state);
  state.controlled = possessionTeam === 0 ? owner.id : 3;
  state.charging = false;
  state.shotCharge = 0;
  setBanner(state, message, 1.6);
}

function stagePlayScreenshot(state) {
  state.mode = 'play';
  state.elapsed = 53;
  state.timeLeft = 37;
  state.score = [2, 1];
  state.gateCharge = [2, 1];
  state.stats[0] = { shots: 5, passes: 11, gates: 3, tackles: 4 };
  state.stats[1] = { shots: 4, passes: 9, gates: 2, tackles: 3 };
  const spots = [
    [126, 382], [390, 238], [365, 526], [548, 438], [790, 452],
    [1154, 382], [934, 226], [958, 524], [728, 318], [612, 282],
  ];
  state.players.forEach((player, index) => {
    [player.x, player.y] = spots[index];
    player.facing = player.team === 0 ? -0.15 : Math.PI + 0.2;
  });
  state.controlled = 4;
  state.ball.x = 650;
  state.ball.y = 492;
  state.ball.vx = 430;
  state.ball.vy = -118;
  state.ball.owner = null;
  state.ball.passTeam = 0;
  state.ball.passTarget = 4;
  state.ball.lastTouch = 0;
  state.ball.trail = [
    { x: 548, y: 438 }, { x: 584, y: 458 }, { x: 618, y: 476 }, { x: 650, y: 492 },
  ];
  setBanner(state, 'Gatefire ready — the next Lanterns goal counts double!', 4);
  state.frozenForShot = true;
}

function stageEndScreenshot(state) {
  state.mode = 'end';
  state.elapsed = MATCH_SECONDS;
  state.timeLeft = 0;
  state.score = [3, 2];
  state.gateCharge = [1, 0];
  state.stats[0] = { shots: 8, passes: 17, gates: 5, tackles: 7 };
  state.stats[1] = { shots: 7, passes: 14, gates: 3, tackles: 6 };
  state.ball.x = 1088;
  state.ball.y = 392;
  state.ball.owner = null;
  state.frozenForShot = true;
}

function setBanner(state, text, seconds = 1.8) {
  state.banner = text;
  state.bannerTime = seconds;
}

function placeBallAtOwner(state) {
  const owner = state.players[state.ball.owner];
  if (!owner) return;
  state.ball.x = owner.x + Math.cos(owner.facing) * 25;
  state.ball.y = owner.y + Math.sin(owner.facing) * 25;
  state.ball.vx = owner.vx;
  state.ball.vy = owner.vy;
  state.ball.z = 0;
  state.ball.vz = 0;
}

function spawnParticles(state, x, y, color, count = 18, speed = 180) {
  for (let i = 0; i < count; i++) {
    const angle = nextRandom(state) * Math.PI * 2;
    const velocity = speed * (0.35 + nextRandom(state) * 0.85);
    state.particles.push({
      x, y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - 45,
      life: 0.55 + nextRandom(state) * 0.75,
      maxLife: 1.25,
      size: 2 + nextRandom(state) * 4,
      color,
    });
  }
}

function aimDirection(state, input, player) {
  if (input?.mouse.moved) {
    const dx = input.mouse.x - player.x;
    const dy = input.mouse.y - player.y;
    if (Math.hypot(dx, dy) > 18) return normalize(dx, dy);
  }
  return { x: Math.cos(player.facing), y: Math.sin(player.facing) };
}

function choosePassTarget(state, passer, direction) {
  let best = null;
  let bestScore = -Infinity;
  for (const mate of state.players) {
    if (mate.team !== passer.team || mate.id === passer.id || mate.role === 'GK') continue;
    const dx = mate.x - passer.x;
    const dy = mate.y - passer.y;
    const dist = Math.hypot(dx, dy);
    const alignment = (dx * direction.x + dy * direction.y) / (dist || 1);
    const forward = passer.team === 0 ? mate.x - passer.x : passer.x - mate.x;
    const score = alignment * 520 + forward * 0.32 - dist * 0.22;
    if (score > bestScore) { bestScore = score; best = mate; }
  }
  return best;
}

export function passBall(state, passer, input = null, forcedTarget = null, sound = null) {
  if (state.ball.owner !== passer.id) return false;
  const direction = aimDirection(state, input, passer);
  const target = forcedTarget ?? choosePassTarget(state, passer, direction);
  if (!target) return false;
  const lead = 0.24;
  const tx = target.x + target.vx * lead;
  const ty = target.y + target.vy * lead;
  const dir = normalize(tx - passer.x, ty - passer.y);
  const dist = Math.hypot(tx - passer.x, ty - passer.y);
  const speed = clamp(360 + dist * 0.72, 430, 650);
  state.ball.owner = null;
  state.ball.x = passer.x + dir.x * 27;
  state.ball.y = passer.y + dir.y * 27;
  state.ball.vx = dir.x * speed;
  state.ball.vy = dir.y * speed;
  state.ball.z = 0;
  state.ball.vz = 0;
  state.ball.passTeam = passer.team;
  state.ball.passTarget = target.id;
  state.ball.shotTeam = null;
  state.ball.doubleValue = false;
  state.ball.curve = 0;
  state.ball.kickCooldown = 0.16;
  state.ball.gateHits = [];
  state.ball.lastTouch = passer.team;
  passer.facing = Math.atan2(dir.y, dir.x);
  state.stats[passer.team].passes += 1;
  if (passer.team === 0) state.controlled = target.id;
  sound?.pass();
  return true;
}

export function shootBall(state, shooter, charge = 0.55, target = null, sound = null) {
  if (state.ball.owner !== shooter.id) return false;
  const goalX = shooter.team === 0 ? PITCH.right + 24 : PITCH.left - 24;
  const goalY = target?.y ?? clamp(PITCH.centerY + (shooter.y - PITCH.centerY) * -0.28, GOAL.top + 24, GOAL.bottom - 24);
  const tx = target?.x ?? goalX;
  const dir = normalize(tx - shooter.x, goalY - shooter.y);
  const gatefire = state.gateCharge[shooter.team] >= 2;
  if (gatefire) state.gateCharge[shooter.team] -= 2;
  const speed = 650 + charge * 430 + (gatefire ? 115 : 0);
  state.ball.owner = null;
  state.ball.x = shooter.x + dir.x * 28;
  state.ball.y = shooter.y + dir.y * 28;
  state.ball.vx = dir.x * speed;
  state.ball.vy = dir.y * speed;
  state.ball.z = 2;
  state.ball.vz = 105 + charge * 150;
  state.ball.passTeam = null;
  state.ball.passTarget = null;
  state.ball.shotTeam = shooter.team;
  state.ball.doubleValue = gatefire;
  state.ball.curve = gatefire ? (goalY < PITCH.centerY ? 105 : -105) : 0;
  state.ball.kickCooldown = 0.2;
  state.ball.lastTouch = shooter.team;
  shooter.facing = Math.atan2(dir.y, dir.x);
  state.stats[shooter.team].shots += 1;
  if (gatefire) {
    setBanner(state, 'GATEFIRE SHOT — worth double if it goes in!', 1.7);
    spawnParticles(state, state.ball.x, state.ball.y, '#ffd166', 24, 220);
  }
  sound?.kick(charge);
  return true;
}

function tackle(state, player, sound = null) {
  if (player.tackleCooldown > 0 || state.ball.owner === null) return false;
  const owner = state.players[state.ball.owner];
  if (!owner || owner.team === player.team) return false;
  player.tackleCooldown = player.team === 1 ? 1.18 : 0.85;
  const dist = distance(player, owner);
  const dir = normalize(owner.x - player.x, owner.y - player.y);
  player.vx += dir.x * 260;
  player.vy += dir.y * 260;
  player.facing = Math.atan2(dir.y, dir.x);
  if (dist > 54) return false;
  const chance = clamp((player.team === 1 ? 0.7 : 0.8) - dist / 105 + player.stamina / 750, 0.22, player.team === 1 ? 0.68 : 0.78);
  if (nextRandom(state) > chance) {
    setBanner(state, player.team === 0 ? 'The tackle slides past!' : 'Ember wins it back!', 1.1);
    return false;
  }
  state.ball.owner = player.id;
  state.ball.lastTouch = player.team;
  state.ball.passTeam = null;
  state.ball.passTarget = null;
  state.ball.shotTeam = null;
  state.ball.doubleValue = false;
  state.stats[player.team].tackles += 1;
  if (player.team === 0) state.controlled = player.id;
  placeBallAtOwner(state);
  setBanner(state, player.team === 0 ? 'Clean tackle — Lanterns ball!' : 'Ember steals possession!', 1.25);
  spawnParticles(state, owner.x, owner.y, player.team === 0 ? '#5eead4' : '#fda4af', 12, 130);
  sound?.kick(0.25);
  return true;
}

function switchControlled(state) {
  const candidates = state.players.filter((p) => p.team === 0 && p.role !== 'GK');
  candidates.sort((a, b) => distance(a, state.ball) - distance(b, state.ball));
  const next = candidates.find((p) => p.id !== state.controlled) ?? candidates[0];
  state.controlled = next.id;
  state.switchCooldown = 0.35;
  state.autoSwitchCooldown = 1.2;
}

function seek(player, target, maxSpeed, dt, responsiveness = 7) {
  const dx = target.x - player.x;
  const dy = target.y - player.y;
  const dist = Math.hypot(dx, dy);
  const desiredSpeed = dist < 8 ? 0 : maxSpeed * clamp(dist / 85, 0.25, 1);
  const desiredVx = dist ? dx / dist * desiredSpeed : 0;
  const desiredVy = dist ? dy / dist * desiredSpeed : 0;
  const blend = 1 - Math.exp(-responsiveness * dt);
  player.vx += (desiredVx - player.vx) * blend;
  player.vy += (desiredVy - player.vy) * blend;
  if (Math.hypot(player.vx, player.vy) > 18) player.facing = Math.atan2(player.vy, player.vx);
}

function formationTarget(state, player) {
  const ballShiftX = (state.ball.x - PITCH.centerX) * (player.role === 'FW' ? 0.24 : 0.16);
  const ballShiftY = (state.ball.y - PITCH.centerY) * 0.13;
  const attackPush = state.ball.owner !== null && state.players[state.ball.owner].team === player.team
    ? (player.team === 0 ? 54 : -54) : 0;
  return {
    x: clamp(player.home.x + ballShiftX + attackPush, PITCH.left + 34, PITCH.right - 34),
    y: clamp(player.home.y + ballShiftY, PITCH.top + 34, PITCH.bottom - 34),
  };
}

function goalkeeperTarget(state, player) {
  const ownGoalX = player.team === 0 ? PITCH.left : PITCH.right;
  const ballNear = player.team === 0 ? state.ball.x < 390 : state.ball.x > 890;
  const rush = ballNear ? 42 : 18;
  const timeToGoal = Math.abs(state.ball.vx) > 40
    ? clamp(Math.abs(ownGoalX - state.ball.x) / Math.abs(state.ball.vx), 0, 0.55)
    : 0;
  const predictedY = state.ball.y + state.ball.vy * timeToGoal;
  return {
    x: ownGoalX + (player.team === 0 ? rush : -rush),
    y: clamp(predictedY, GOAL.top - 30, GOAL.bottom + 30),
  };
}

function updateAiPlayer(state, player, dt, sound) {
  const owner = state.ball.owner === null ? null : state.players[state.ball.owner];
  const teammates = state.players.filter((p) => p.team === player.team && p.role !== 'GK');
  const nearestToBall = [...teammates].sort((a, b) => distance(a, state.ball) - distance(b, state.ball))[0];

  if (player.role === 'GK') {
    seek(player, goalkeeperTarget(state, player), 365, dt, 10);
    if (owner?.id === player.id) {
      player.decisionCooldown -= dt;
      if (player.decisionCooldown <= 0) {
        const target = state.players[player.team * 5 + (nextRandom(state) > 0.45 ? 3 : 4)];
        passBall(state, player, null, target, sound);
        player.decisionCooldown = 0.8;
      }
    }
    return;
  }

  if (owner?.id === player.id) {
    const goal = { x: player.team === 0 ? PITCH.right : PITCH.left, y: PITCH.centerY };
    const opponents = state.players.filter((p) => p.team !== player.team && p.role !== 'GK');
    const nearestOpponent = Math.min(...opponents.map((p) => distance(p, player)));
    const weave = Math.sin(state.elapsed * 2.4 + player.id) * 72;
    seek(player, { x: goal.x, y: clamp(goal.y + weave, PITCH.top + 70, PITCH.bottom - 70) }, player.team === 1 ? 238 : 228, dt, 6);
    player.decisionCooldown -= dt;
    if (player.decisionCooldown <= 0) {
      const distanceToGoal = Math.abs(goal.x - player.x);
      if (distanceToGoal < 305 && nextRandom(state) < 0.64) {
        const targetY = PITCH.centerY + (nextRandom(state) - 0.5) * 96;
        shootBall(state, player, 0.42 + nextRandom(state) * 0.34, { x: goal.x, y: targetY }, sound);
      } else if (nearestOpponent < 98 && nextRandom(state) < 0.66) {
        passBall(state, player, null, null, sound);
      }
      player.decisionCooldown = 0.42 + nextRandom(state) * 0.35;
    }
    return;
  }

  if (!owner && state.ball.passTarget === player.id) {
    seek(player, { x: state.ball.x + state.ball.vx * 0.16, y: state.ball.y + state.ball.vy * 0.16 }, 292, dt, 8);
    return;
  }

  const teamHasBall = owner?.team === player.team;
  if (!teamHasBall && nearestToBall.id === player.id) {
    const target = owner ?? state.ball;
    seek(player, target, player.team === 1 ? 248 : 252, dt, 7.5);
    if (owner && distance(player, owner) < 48) tackle(state, player, sound);
    return;
  }
  if (!teamHasBall && owner && player.role === 'DF') {
    const ownGoalX = player.team === 0 ? PITCH.left + 70 : PITCH.right - 70;
    seek(player, {
      x: owner.x * 0.42 + ownGoalX * 0.58,
      y: owner.y * 0.58 + PITCH.centerY * 0.42 + (player.index === 1 ? -54 : 54),
    }, 238, dt, 6.5);
    return;
  }

  const target = formationTarget(state, player);
  if (teamHasBall && player.role === 'FW') target.y += Math.sin(state.elapsed * 1.7 + player.id) * 34;
  seek(player, target, 218, dt, 5.5);
}

function updateControlled(state, input, dt, sound) {
  const player = state.players[state.controlled];
  const axis = input.axis();
  const sprinting = (input.keys.has('shift')) && player.stamina > 2 && axis.active;
  const maxSpeed = sprinting ? 348 : 252;
  if (axis.active) {
    seek(player, { x: player.x + axis.x * 140, y: player.y + axis.y * 140 }, maxSpeed, dt, 10);
    player.facing = Math.atan2(axis.y, axis.x);
  } else {
    player.vx *= Math.exp(-7 * dt);
    player.vy *= Math.exp(-7 * dt);
    if (input.mouse.moved && state.ball.owner === player.id) {
      const dir = aimDirection(state, input, player);
      player.facing = Math.atan2(dir.y, dir.x);
    }
  }
  player.stamina = clamp(player.stamina + (sprinting ? -30 : 17) * dt, 0, 100);

  if (input.pressed.has('q') && state.switchCooldown <= 0) switchControlled(state);
  if ((input.pressed.has(' ') || input.pressed.has('j')) && state.ball.owner === player.id) {
    passBall(state, player, input, null, sound);
  }
  if ((input.pressed.has('l') || input.rightClicked) && state.ball.owner !== player.id) {
    tackle(state, player, sound);
  }

  const wantsCharge = input.mouse.down || input.keys.has('k');
  if (state.ball.owner === player.id && wantsCharge && !state.charging && (input.clicked || input.pressed.has('k'))) {
    state.charging = true;
    state.shotCharge = 0.08;
  }
  if (state.charging) {
    if (state.ball.owner !== player.id) {
      state.charging = false;
      state.shotCharge = 0;
    } else {
      state.shotCharge = clamp(state.shotCharge + dt / 0.82, 0, 1);
      const dir = aimDirection(state, input, player);
      player.facing = Math.atan2(dir.y, dir.x);
      if (!wantsCharge) {
        const target = input.mouse.moved ? { x: input.mouse.x, y: input.mouse.y } : null;
        shootBall(state, player, state.shotCharge, target, sound);
        state.charging = false;
        state.shotCharge = 0;
      }
    }
  }
}

function separatePlayers(state) {
  for (let i = 0; i < state.players.length; i++) {
    for (let j = i + 1; j < state.players.length; j++) {
      const a = state.players[i];
      const b = state.players[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const minimum = 31;
      if (dist > 0 && dist < minimum) {
        const push = (minimum - dist) / 2;
        const nx = dx / dist;
        const ny = dy / dist;
        a.x -= nx * push; a.y -= ny * push;
        b.x += nx * push; b.y += ny * push;
      }
    }
  }
}

function segmentDistance(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / ((dx * dx + dy * dy) || 1), 0, 1);
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}

function checkGatePass(state, previous, sound) {
  if (state.ball.passTeam === null || Math.hypot(state.ball.vx, state.ball.vy) < 170) return;
  state.gates.forEach((gate, index) => {
    if (state.ball.gateHits.includes(index)) return;
    if (segmentDistance(gate.x, gate.y, previous.x, previous.y, state.ball.x, state.ball.y) <= gate.radius) {
      state.ball.gateHits.push(index);
      const team = state.ball.passTeam;
      state.gateCharge[team] = Math.min(3, state.gateCharge[team] + 1);
      state.stats[team].gates += 1;
      gate.pulse = 1;
      spawnParticles(state, gate.x, gate.y, '#ffd166', 20, 170);
      setBanner(state, team === 0
        ? `Gatefire ${state.gateCharge[team]}/2 — thread another pass through a ring!`
        : 'Ember charges Gatefire through the ring!', 1.45);
      sound?.gate();
    }
  });
}

function deflectBall(state, player, sound) {
  const away = normalize(state.ball.x - player.x, state.ball.y - player.y);
  const side = player.team === 0 ? 1 : -1;
  const dir = normalize(away.x + side * 0.75, away.y + (state.ball.y < PITCH.centerY ? -0.55 : 0.55));
  const speed = player.role === 'GK' ? 560 : 430;
  state.ball.vx = dir.x * speed;
  state.ball.vy = dir.y * speed;
  state.ball.vz = Math.max(state.ball.vz, 120);
  state.ball.passTeam = null;
  state.ball.passTarget = null;
  state.ball.shotTeam = null;
  state.ball.doubleValue = false;
  state.ball.curve = 0;
  state.ball.kickCooldown = 0.22;
  state.ball.lastTouch = player.team;
  setBanner(state, player.role === 'GK' ? 'What a save!' : 'Blocked!', 1.15);
  spawnParticles(state, state.ball.x, state.ball.y, '#ffffff', 14, 150);
  sound?.kick(0.45);
}

function updateLooseBall(state, dt, sound) {
  const ball = state.ball;
  const previous = { x: ball.x, y: ball.y };
  ball.vy += ball.curve * dt;
  ball.curve *= Math.exp(-1.7 * dt);
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z = Math.max(0, ball.z + ball.vz * dt);
  ball.vz -= 520 * dt;
  if (ball.z === 0) ball.vz = Math.max(0, ball.vz);
  const friction = Math.exp(-1.18 * dt);
  ball.vx *= friction;
  ball.vy *= friction;
  checkGatePass(state, previous, sound);

  const posts = [
    { x: PITCH.left, y: GOAL.top }, { x: PITCH.left, y: GOAL.bottom },
    { x: PITCH.right, y: GOAL.top }, { x: PITCH.right, y: GOAL.bottom },
  ];
  for (const post of posts) {
    const dist = Math.hypot(ball.x - post.x, ball.y - post.y);
    if (dist < 15) {
      const normal = normalize(ball.x - post.x, ball.y - post.y);
      const dot = ball.vx * normal.x + ball.vy * normal.y;
      ball.vx -= 1.72 * dot * normal.x;
      ball.vy -= 1.72 * dot * normal.y;
      ball.x = post.x + normal.x * 16;
      ball.y = post.y + normal.y * 16;
      setBanner(state, 'Off the post!', 1.1);
    }
  }

  if (ball.y < PITCH.top + 10) { ball.y = PITCH.top + 10; ball.vy = Math.abs(ball.vy) * 0.78; }
  if (ball.y > PITCH.bottom - 10) { ball.y = PITCH.bottom - 10; ball.vy = -Math.abs(ball.vy) * 0.78; }
  const inMouth = ball.y > GOAL.top + 5 && ball.y < GOAL.bottom - 5;
  if (ball.x < PITCH.left - 12 && inMouth) return scoreGoal(state, 1, sound);
  if (ball.x > PITCH.right + 12 && inMouth) return scoreGoal(state, 0, sound);
  if (ball.x < PITCH.left + 10 && !inMouth) { ball.x = PITCH.left + 10; ball.vx = Math.abs(ball.vx) * 0.78; }
  if (ball.x > PITCH.right - 10 && !inMouth) { ball.x = PITCH.right - 10; ball.vx = -Math.abs(ball.vx) * 0.78; }
  if (ball.x < PITCH.left - GOAL.depth) ball.x = PITCH.left - GOAL.depth;
  if (ball.x > PITCH.right + GOAL.depth) ball.x = PITCH.right + GOAL.depth;

  if (ball.kickCooldown > 0) return;
  const speed = Math.hypot(ball.vx, ball.vy);
  const sorted = [...state.players].sort((a, b) => distance(a, ball) - distance(b, ball));
  for (const player of sorted) {
    const dist = distance(player, ball);
    const isTarget = ball.passTarget === player.id;
    if (speed > 475 && player.role === 'GK' && dist < 54) { deflectBall(state, player, sound); return; }
    if (speed > 560 && !isTarget && dist < 25) { deflectBall(state, player, sound); return; }
    if (dist < (isTarget ? 34 : 27) && speed < 590) {
      ball.owner = player.id;
      ball.passTeam = null;
      ball.passTarget = null;
      ball.shotTeam = null;
      ball.doubleValue = false;
      ball.curve = 0;
      ball.lastTouch = player.team;
      player.decisionCooldown = player.role === 'GK' ? 0.48 : 0.38;
      if (player.team === 0 && player.role !== 'GK') state.controlled = player.id;
      placeBallAtOwner(state);
      return;
    }
  }
}

function scoreGoal(state, team, sound) {
  const value = state.ball.doubleValue && state.ball.shotTeam === team ? 2 : 1;
  state.score[team] += value;
  state.lastScorer = team;
  state.mode = 'goal';
  state.goalTimer = 2.05;
  state.charging = false;
  state.shotCharge = 0;
  setBanner(state, value === 2 ? 'GATEFIRE GOAL — TWO POINTS!' : team === 0 ? 'GOAL FOR THE LANTERNS!' : 'GOAL FOR EMBER!', 2.0);
  spawnParticles(state, state.ball.x, state.ball.y, team === 0 ? '#5eead4' : '#fb923c', 70, 310);
  spawnParticles(state, PITCH.centerX, 150, '#ffd166', 45, 260);
  sound?.goal();
}

function updateParticles(state, dt) {
  for (const particle of state.particles) {
    particle.life -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 260 * dt;
    particle.vx *= Math.exp(-1.4 * dt);
  }
  state.particles = state.particles.filter((particle) => particle.life > 0);
}

export function updateWorld(state, input, dt, sound = null) {
  state.elapsed += dt;
  state.bannerTime = Math.max(0, state.bannerTime - dt);
  state.switchCooldown = Math.max(0, state.switchCooldown - dt);
  state.autoSwitchCooldown = Math.max(0, state.autoSwitchCooldown - dt);
  state.ball.kickCooldown = Math.max(0, state.ball.kickCooldown - dt);
  for (const gate of state.gates) {
    gate.y = gate.homeY ?? gate.y;
    gate.y = GATE_HOMES[state.gates.indexOf(gate)].y + Math.sin(state.elapsed * 0.78 + gate.phase) * 42;
    gate.pulse = Math.max(0, gate.pulse - dt * 1.8);
  }
  updateParticles(state, dt);
  if (state.frozenForShot || state.mode === 'start' || state.mode === 'end' || state.mode === 'pause') return;

  if (state.mode === 'goal') {
    state.goalTimer -= dt;
    state.ball.x += state.ball.vx * dt * 0.25;
    state.ball.y += state.ball.vy * dt * 0.25;
    if (state.goalTimer <= 0) {
      if (state.timeLeft <= 0) state.mode = 'end';
      else {
        state.mode = 'play';
        resetKickoff(state, state.lastScorer === 0 ? 1 : 0, 'Back to the centre spot');
      }
    }
    return;
  }

  state.timeLeft = Math.max(0, state.timeLeft - dt);
  if (state.timeLeft <= 0 && state.ball.shotTeam === null) {
    state.mode = 'end';
    setBanner(state, 'Full time!', 3);
    sound?.whistle();
    return;
  }

  for (const player of state.players) {
    player.tackleCooldown = Math.max(0, player.tackleCooldown - dt);
    if (player.id !== state.controlled) player.stamina = clamp(player.stamina + 8 * dt, 35, 100);
  }

  const owner = state.ball.owner === null ? null : state.players[state.ball.owner];
  if (owner?.team === 1 && state.autoSwitchCooldown <= 0) {
    const nearest = state.players
      .filter((p) => p.team === 0 && p.role !== 'GK')
      .sort((a, b) => distance(a, owner) - distance(b, owner))[0];
    if (nearest && nearest.id !== state.controlled) state.controlled = nearest.id;
    state.autoSwitchCooldown = 0.55;
  }

  updateControlled(state, input, dt, sound);
  for (const player of state.players) {
    if (player.id !== state.controlled) updateAiPlayer(state, player, dt, sound);
  }
  separatePlayers(state);
  for (const player of state.players) {
    player.x = clamp(player.x + player.vx * dt, PITCH.left + 18, PITCH.right - 18);
    player.y = clamp(player.y + player.vy * dt, PITCH.top + 20, PITCH.bottom - 20);
    player.runPhase += Math.hypot(player.vx, player.vy) * dt * 0.055;
  }

  if (state.ball.owner !== null) placeBallAtOwner(state);
  else updateLooseBall(state, dt, sound);

  state.ball.trail.push({ x: state.ball.x, y: state.ball.y - state.ball.z * 0.35 });
  if (state.ball.trail.length > 16) state.ball.trail.shift();
}

export function snapshot(state) {
  return {
    mode: state.mode,
    score: [...state.score],
    timeLeft: Math.ceil(state.timeLeft),
    controlled: state.controlled,
    owner: state.ball.owner,
    ball: { x: Math.round(state.ball.x), y: Math.round(state.ball.y) },
    gateCharge: [...state.gateCharge],
    stats: state.stats.map((row) => ({ ...row })),
  };
}
