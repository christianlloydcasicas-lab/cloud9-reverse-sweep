const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const audioMasterGain = audioCtx.createGain();
audioMasterGain.gain.setValueAtTime(1, audioCtx.currentTime);
audioMasterGain.connect(audioCtx.destination);
let audioMuted = false;

function playTone(freq, type = 'sine', duration = 0.1, vol = 0.15) {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioMasterGain);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

const KEYS_P1 = ['A', 'S', 'D'];
const KEYS_P2 = ['J', 'K', 'L'];

let state = {
  mode: 'ATTRACT',
  vsBot: true,
  timer: 45.0,
  corePos: 0,
  shake: 0,
  winner: '',
  p1: { targetKey: 'A', overdrive: 0, activeOverdrive: 0, score: 0, combo: 0 },
  p2: { targetKey: 'J', overdrive: 0, activeOverdrive: 0, score: 0, combo: 0 },
  particles: [],
  botCooldown: 0
};

function randomKey(pool, current) {
  const filtered = pool.filter(k => k !== current);
  return filtered[Math.floor(Math.random() * filtered.length)];
}

function comboMultiplier(player) {
  return Math.min(2, 1 + player.combo / 10);
}

function resetGame() {
  state.mode = 'PLAYING';
  state.timer = 45.0;
  state.corePos = 0;
  state.shake = 0;
  state.winner = '';
  state.p1 = { targetKey: 'A', overdrive: 0, activeOverdrive: 0, score: 0, combo: 0 };
  state.p2 = { targetKey: 'J', overdrive: 0, activeOverdrive: 0, score: 0, combo: 0 };
  state.particles = [];
  playTone(523.25, 'triangle', 0.25);
}

function spawnParticles(x, y, color, count = 16) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 6;
    state.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1.0,
      color
    });
  }
}

function handleHit(playerNum, keyPressed) {
  if (state.mode !== 'PLAYING') return;
  const isP1 = playerNum === 1;
  const p = isP1 ? state.p1 : state.p2;
  const pool = isP1 ? KEYS_P1 : KEYS_P2;

  if (keyPressed === p.targetKey) {
    p.combo += 1;
    const overdriveMult = p.activeOverdrive > 0 ? 2.5 : 1.0;
    const push = 6.5 * overdriveMult;
    state.corePos += isP1 ? push : -push;
    p.score += Math.round(100 * overdriveMult * comboMultiplier(p));
    p.targetKey = randomKey(pool, p.targetKey);

    const losing = (isP1 && state.corePos < -20) || (!isP1 && state.corePos > 20);
    p.overdrive = Math.min(100, p.overdrive + (losing ? 22 : 10));

    state.shake = p.activeOverdrive > 0 ? 12 : 4;
    const coreX = canvas.width / 2 + (state.corePos / 100) * 340;
    spawnParticles(coreX, canvas.height / 2, isP1 ? '#00aeef' : '#f43f5e', p.activeOverdrive > 0 ? 28 : 12);
    playTone(isP1 ? 440 + p.overdrive * 2 : 380 + p.overdrive * 2, 'sawtooth', 0.08);
    const comboPitch = (isP1 ? 392 : 294) * Math.pow(2, (Math.min(p.combo, 10) - 1) / 12);
    playTone(comboPitch, 'triangle', 0.12, 0.1);
  } else {
    p.combo = 0;
    state.corePos += isP1 ? -3.5 : 3.5;
    playTone(130, 'square', 0.12);
  }
}

function triggerOverdrive(playerNum) {
  if (state.mode !== 'PLAYING') return;
  const p = playerNum === 1 ? state.p1 : state.p2;
  if (p.overdrive >= 100 && p.activeOverdrive <= 0) {
    p.overdrive = 0;
    p.activeOverdrive = 4.0;
    state.shake = 18;
    playTone(784, 'sawtooth', 0.35, 0.25);
  }
}

window.addEventListener('keydown', (e) => {
  const key = e.key.toUpperCase();
  if (key === ' ') {
    if (state.mode !== 'PLAYING') resetGame();
    return;
  }
  if (key === 'B') {
    state.vsBot = !state.vsBot;
    playTone(600, 'sine', 0.08);
    return;
  }
  if (key === 'M') {
    if (e.repeat) return;
    audioMuted = !audioMuted;
    const now = audioCtx.currentTime;
    audioMasterGain.gain.cancelScheduledValues(now);
    audioMasterGain.gain.setTargetAtTime(audioMuted ? 0 : 1, now, 0.015);
    return;
  }
  if (KEYS_P1.includes(key)) handleHit(1, key);
  if (key === 'W') triggerOverdrive(1);

  if (!state.vsBot) {
    if (KEYS_P2.includes(key)) handleHit(2, key);
    if (key === 'I') triggerOverdrive(2);
  }
});

let lastTime = performance.now();
function update(dt) {
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 45);

  state.particles.forEach(pt => {
    pt.x += pt.vx;
    pt.y += pt.vy;
    pt.life -= dt * 2.2;
  });
  state.particles = state.particles.filter(pt => pt.life > 0);

  if (state.mode === 'ATTRACT') {
    state.corePos = Math.sin(performance.now() / 500) * 45;
    return;
  }

  if (state.mode !== 'PLAYING') return;

  state.timer -= dt;
  if (state.p1.activeOverdrive > 0) state.p1.activeOverdrive -= dt;
  if (state.p2.activeOverdrive > 0) state.p2.activeOverdrive -= dt;

  if (state.vsBot) {
    state.botCooldown -= dt;
    if (state.botCooldown <= 0) {
      handleHit(2, state.p2.targetKey);
      if (state.p2.overdrive >= 100) triggerOverdrive(2);
      state.botCooldown = 0.24 + Math.random() * 0.14;
    }
  }

  if (state.corePos >= 100) {
    state.mode = 'GAMEOVER';
    state.winner = 'PLAYER 1 (CLOUD9 BLUE) WINS!';
    playTone(880, 'triangle', 0.5);
  } else if (state.corePos <= -100) {
    state.mode = 'GAMEOVER';
    state.winner = state.vsBot ? 'CPU BOT WINS!' : 'PLAYER 2 WINS!';
    playTone(220, 'sawtooth', 0.5);
  } else if (state.timer <= 0) {
    state.mode = 'GAMEOVER';
    state.winner = state.corePos >= 0 ? 'TIME UP — PLAYER 1 WINS!' : 'TIME UP — PLAYER 2 WINS!';
  }
}

function draw() {
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#00aeef';
  ctx.font = 'bold 24px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('CLOUD9: REVERSE SWEEP', canvas.width / 2, 42);

  ctx.fillStyle = state.timer < 10 ? '#f43f5e' : '#ffffff';
  ctx.font = 'bold 36px monospace';
  ctx.fillText(state.timer.toFixed(1) + 's', canvas.width / 2, 86);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '14px system-ui';
  ctx.fillText(state.vsBot ? 'MODE: 1P vs CPU BOT (Press B for 2P)' : 'MODE: 1v1 BOOTH DUEL (Press B for CPU)', canvas.width / 2, 110);

  ctx.fillStyle = audioMuted ? '#f43f5e' : '#22c55e';
  ctx.font = 'bold 12px system-ui';
  ctx.fillText(`BOOTH AUDIO: ${audioMuted ? 'MUTED' : 'ON'} (M)`, canvas.width / 2, 134);

  const trackX = 160, trackY = canvas.height / 2, trackW = 680;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(trackX, trackY - 12, trackW, 24);

  ctx.fillStyle = 'rgba(0, 174, 239, 0.25)';
  ctx.fillRect(trackX, trackY - 12, trackW * 0.25, 24);
  ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';
  ctx.fillRect(trackX + trackW * 0.75, trackY - 12, trackW * 0.25, 24);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(canvas.width / 2 - 2, trackY - 24, 4, 48);

  const coreX = canvas.width / 2 + (state.corePos / 100) * (trackW / 2);
  ctx.beginPath();
  ctx.arc(coreX, trackY, 26, 0, Math.PI * 2);
  ctx.fillStyle = state.corePos >= 0 ? '#00aeef' : '#f43f5e';
  ctx.shadowColor = state.corePos >= 0 ? '#00aeef' : '#f43f5e';
  ctx.shadowBlur = 25;
  ctx.fill();
  ctx.shadowBlur = 0;

  drawPlayerHUD(1, 140, 380, state.p1, '#00aeef', 'W');
  drawPlayerHUD(2, canvas.width - 140, 380, state.p2, '#f43f5e', 'I');

  state.particles.forEach(pt => {
    ctx.globalAlpha = pt.life;
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x - 4, pt.y - 4, 8, 8);
  });
  ctx.globalAlpha = 1;

  if (state.mode !== 'PLAYING') {
    ctx.fillStyle = 'rgba(6, 11, 20, 0.82)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#00aeef';
    ctx.font = 'bold 44px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(
      state.mode === 'ATTRACT' ? 'READY FOR BOOTH DUEL?' : state.winner,
      canvas.width / 2,
      canvas.height / 2 - 20
    );

    ctx.fillStyle = '#ffffff';
    ctx.font = '20px system-ui';
    ctx.fillText('Press SPACE to Start Match', canvas.width / 2, canvas.height / 2 + 30);
  }

  ctx.restore();
}

function drawPlayerHUD(num, x, y, p, color, odKey) {
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.font = 'bold 20px system-ui';
  ctx.fillText(num === 1 ? 'PLAYER 1' : (state.vsBot ? 'CPU BOT' : 'PLAYER 2'), x, y - 45);

  ctx.strokeStyle = p.activeOverdrive > 0 ? '#facc15' : color;
  ctx.lineWidth = 4;
  ctx.strokeRect(x - 36, y - 30, 72, 72);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px monospace';
  ctx.fillText(p.targetKey, x, y + 20);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x - 70, y + 58, 140, 14);
  ctx.fillStyle = p.overdrive >= 100 || p.activeOverdrive > 0 ? '#facc15' : color;
  const fillRatio = p.activeOverdrive > 0 ? p.activeOverdrive / 4.0 : p.overdrive / 100;
  ctx.fillRect(x - 70, y + 58, 140 * fillRatio, 14);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 12px system-ui';
  ctx.fillText(
    p.activeOverdrive > 0 ? 'REVERSE SWEEP ACTIVE!' : (p.overdrive >= 100 ? `PRESS [${odKey}] OVERDRIVE!` : `OVERDRIVE ${p.overdrive}%`),
    x,
    y + 88
  );

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px system-ui';
  ctx.fillText(`SCORE ${p.score}`, x, y + 108);

  const badgeY = y + 115;
  ctx.shadowColor = color;
  ctx.shadowBlur = p.combo > 0 ? 16 : 7;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
  ctx.fillRect(x - 72, badgeY, 144, 22);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x - 72, badgeY, 144, 22);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px system-ui';
  ctx.fillText(`COMBO ${p.combo} · ${comboMultiplier(p).toFixed(1)}x`, x, badgeY + 15);
}

function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
