const ytLyrics = [
  { time: 67.0, word: "AAP" },
  { time: 67.3, word: "KA" },
  { time: 67.6, word: "HI" },
  { time: 68.0, word: "KEHNA" },
  { time: 68.5, word: "BANTA" },

  { time: 69.6, word: "KEH" },
  { time: 70.1, word: "DO" },
  { time: 70.6, word: "NA" },

  { time: 71.2, word: "HAAN" },
  { time: 71.5, word: "KEH" },
  { time: 71.9, word: "DO" },
  { time: 72.3, word: "NA" },

  { time: 72.7, word: "HAAN" },
  { time: 73.0, word: "KEH" },
  { time: 73.4, word: "DO" },
  { time: 73.8, word: "NA" },

  { time: 74.2, word: "MAIN" },
  { time: 74.5, word: "SHARMA" },
  { time: 74.9, word: "KE" },
  { time: 75.3, word: "KEH" },
  { time: 75.7, word: "DUNGI" },

  { time: 76.2, word: "MAINE" },
  { time: 76.6, word: "BHI" },
  { time: 77.0, word: "DIL" },
  { time: 77.4, word: "DIYA" },

  { time: 78.5, word: "AANKHON" },
  { time: 79.1, word: "AANKHON" },
  { time: 79.7, word: "KA" },
  { time: 80.2, word: "MASLA" },

  { time: 81.2, word: "ACHHA" },
  { time: 82.0, word: "THA" },

  { time: 83.2, word: "AB" },
  { time: 83.5, word: "LE" },
  { time: 83.9, word: "JAAO" },
  { time: 84.3, word: "APNA" },
  { time: 84.8, word: "BANA" },
  { time: 85.3, word: "KE" },

  { time: 86.0, word: "MUJHE" },
  { time: 87.0, word: "MERI" },
  { time: 88.0, word: "JAAN" }
];

class RomanceAudio {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.bgMusic = null;
    this.targetSeekTime = -1;
    this.lastPlayTime = 0;
    this.lastSystemTime = 0;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    // Resume context if suspended
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(e => console.warn("Failed to resume AudioContext:", e));
    }
    if (!this.bgMusic) {
      this.bgMusic = new Audio('Majboor - RaagWorld.mp3');
      this.bgMusic.preload = 'auto';
      this.bgMusic.loop = false; // Looping logic is managed manually in animateCycle
      this.bgMusic.muted = this.isMuted;
      this.bgMusic.volume = this.isMuted ? 0 : 0.8;

      this.bgMusic.addEventListener('seeked', () => {
        this.targetSeekTime = -1;
      });

      this.bgMusic.addEventListener('timeupdate', () => {
        const curTime = this.bgMusic.currentTime;
        const startTime = 67.0;
        const endTime = 90.4;

        if (curTime >= endTime) {
          this.seekTo(startTime);
          if (window.romanceModeActive) {
            lastLyricTime = startTime;
            nextLyricIndex = 0;
            spawnSuccessSparkles();
          }
        } else if (curTime < startTime - 0.5) {
          this.seekTo(startTime);
        }
      });

      this.updatePlaybackRate(1.0);
    }
  }

  updatePlaybackRate(sliderValue) {
    if (!this.bgMusic) return;
    this.bgMusic.playbackRate = 1.0; // Locked to 1.0 to prevent audio distortion/stuttering
  }

  toggleMute() {
    this.init();
    this.isMuted = !this.isMuted;

    // Remove pulse highlight on manual mute toggle click
    const btn = document.getElementById('audio-toggle-btn');
    if (btn) {
      btn.classList.remove('pulse-highlight');
    }

    if (this.bgMusic) {
      this.bgMusic.muted = this.isMuted;
      this.bgMusic.volume = this.isMuted ? 0 : 0.8;

      // If we are unmuting during active play, ensure it is playing
      if (!this.isMuted && window.romanceModeActive && isPlaying && this.bgMusic.paused) {
        this.bgMusic.play().catch(e => console.warn("Mute toggle play error:", e));
      }
    }
    return this.isMuted;
  }

  playClick() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1100 + Math.random() * 600, this.ctx.currentTime);

    gain.gain.setValueAtTime(0.015, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.04);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.04);
  }

  playError() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(95, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(70, this.ctx.currentTime + 0.5);

    gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.5);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.5);
  }

  playSuccess() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50];

    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      gain.gain.setValueAtTime(0.0, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.08, now + idx * 0.08 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.5);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.5);
    });
  }

  playExplosion() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const bufferSize = this.ctx.sampleRate * 0.8;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(10, this.ctx.currentTime + 0.7);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.8);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start();
    noise.stop(this.ctx.currentTime + 0.8);
  }

  seekTo(time) {
    if (!this.bgMusic) return;

    // Prevent duplicate/redundant seeks to the same target time
    if (this.targetSeekTime === time) {
      return;
    }
    this.targetSeekTime = time;

    const performSeek = () => {
      try {
        this.bgMusic.currentTime = time;
      } catch (e) {
        console.warn("Seek failed:", e);
      }
    };

    if (this.bgMusic.readyState >= 1) {
      performSeek();
    } else {
      const onMetadata = () => {
        performSeek();
        this.bgMusic.removeEventListener('loadedmetadata', onMetadata);
        this.bgMusic.removeEventListener('canplay', onMetadata);
      };
      this.bgMusic.addEventListener('loadedmetadata', onMetadata);
      this.bgMusic.addEventListener('canplay', onMetadata);
    }
  }

  playMelodyLoop() {
    this.init();
    if (this.bgMusic) {
      this.bgMusic.muted = this.isMuted;
      this.bgMusic.volume = this.isMuted ? 0 : 0.8;

      const curTime = this.bgMusic.currentTime;
      if (this.bgMusic.readyState >= 1) {
        if (curTime < 66.5 || curTime > 90.4) {
          this.seekTo(67.0);
        }
      } else {
        this.seekTo(67.0);
      }

      if (this.bgMusic.paused) {
        this.bgMusic.play().catch(e => {
          console.warn("Audio play blocked by browser:", e);
          const btn = document.getElementById('audio-toggle-btn');
          if (btn && !this.isMuted) {
            btn.classList.add('pulse-highlight');
          }
        });
      }
    }
  }

  stopMelody() {
    if (this.bgMusic) {
      this.bgMusic.pause();
    }
  }
}

const audio = new RomanceAudio();

// --- DOM ELEMENTS ---
const stageIntro = document.getElementById('stage-intro');
const stageRomance = document.getElementById('stage-romance');

const introTypewriter = document.getElementById('intro-typewriter');
const startBtn = document.getElementById('start-btn');
const audioToggleBtn = document.getElementById('audio-toggle-btn');
const soundOnIcon = document.getElementById('sound-on-icon');
const soundOffIcon = document.getElementById('sound-off-icon');

const lyricText = document.getElementById('lyric-text');
const romanceSvg = document.getElementById('romance-svg');
const heartPath = document.getElementById('heart-path');
const heartCenterText = document.getElementById('heart-center-text');
const packetDot = document.getElementById('packet-dot');
const particleLayer = document.getElementById('particle-layer');
const errorMonster = document.getElementById('error-monster');
const errorCard = document.getElementById('error-card');
const deployPatchBtn = document.getElementById('deploy-patch-btn');

const playPauseBtn = document.getElementById('play-pause-btn');
const replayBtn = document.getElementById('replay-btn');
const settingsToggleBtn = document.getElementById('settings-toggle-btn');
const settingsPanel = document.getElementById('settings-panel');
const settingsCloseBtn = document.getElementById('settings-close-btn');

const inputIntroText = document.getElementById('input-intro-text');
const inputLyrics = document.getElementById('input-lyrics');
const themeColorInput = document.getElementById('theme-color');
const saveSettingsBtn = document.getElementById('save-settings-btn');

const clientMouth = document.getElementById('client-mouth');
const serverMouth = document.getElementById('server-mouth');

// Global Parameters
let introText = "C♡diNG iSN'T ? R♡maNTic";
let packetColor = "#ff3d00";
let isPlaying = true;
let animationProgress = 0;
let pathLength = 0;
let romanceModeActive = false;
window.romanceModeActive = false;
let heartCompleted = false;

// Position Client and Server Group Translates
const clientGroup = document.getElementById('client-entity');
const serverGroup = document.getElementById('server-entity');
clientGroup.setAttribute('transform', 'translate(270, 360)');
serverGroup.setAttribute('transform', 'translate(730, 260)');

// --- STAGE 1: INTRO TYPEWRITER ---
function runIntroTypewriter() {
  introTypewriter.innerHTML = '';
  const text = introText;

  const span1 = document.createElement('span');
  const span2 = document.createElement('span');
  span2.style.color = 'var(--heart-color)';

  const boundaryIndex = text.indexOf('R♡maNTic');
  if (boundaryIndex !== -1) {
    span1.textContent = text.substring(0, boundaryIndex);
    span2.textContent = text.substring(boundaryIndex);
  } else {
    span1.textContent = text;
  }

  introTypewriter.appendChild(span1);
  introTypewriter.appendChild(span2);

  const cursor = document.createElement('span');
  cursor.className = 'cursor';
  introTypewriter.appendChild(cursor);

  // Instantly show the start button
  startBtn.classList.remove('hidden');
}

// --- STAGE 3: THE ROMANCE WORKSPACE ---
function setupVisualStage() {
  pathLength = heartPath.getTotalLength();
  romanceModeActive = false;
  window.romanceModeActive = false;

  // Characters are sad initially
  clientMouth.setAttribute('d', 'M -6,22 Q 0,16 6,22');
  serverMouth.setAttribute('d', 'M -6,22 Q 0,16 6,22');

  // Heart connection looks broken/glitched
  heartPath.className.baseVal = 'heart-line broken';
  heartCenterText.textContent = "Error 500";
  heartCenterText.style.fill = '#ef5350';

  // Show Error Boss & Display Overlay Card
  errorMonster.classList.remove('hidden');
  errorCard.classList.remove('hidden');
  audio.playError();

  // Hide main packet dot
  packetDot.classList.remove('visible');
}

function handleDeployPatch() {
  audio.playClick();
  errorCard.classList.add('hidden');
  launchPatchPacket();
}

function launchPatchPacket() {
  // Spawn a golden green patch packet from the Girl character (270, 360)
  packetDot.className.baseVal = 'packet patch';
  packetDot.classList.add('visible');
  packetDot.setAttribute('cx', 270);
  packetDot.setAttribute('cy', 360);

  // Move it to the center Error Monster coordinates (500, 330)
  let p = 0;
  function animatePatch() {
    if (p < 1) {
      p += 0.035;
      const curX = 270 + (500 - 270) * p;
      const curY = 360 + (330 - 360) * p;
      packetDot.setAttribute('cx', curX);
      packetDot.setAttribute('cy', curY);

      // Girl looks at the patch
      trackPacketWithEyes({ x: curX, y: curY });
      requestAnimationFrame(animatePatch);
    } else {
      triggerBossExplosion();
    }
  }
  animatePatch();
}

function triggerBossExplosion() {
  audio.playExplosion();

  errorMonster.classList.add('shaking');

  // Spawn explosion particles
  for (let i = 0; i < 30; i++) {
    setTimeout(() => {
      const rx = 500 + (Math.random() - 0.5) * 100;
      const ry = 330 + (Math.random() - 0.5) * 100;
      spawnGlitchParticle(rx, ry);
    }, i * 15);
  }

  setTimeout(() => {
    errorMonster.classList.remove('shaking');
    errorMonster.classList.add('hidden');

    // Repair heart connection
    heartPath.className.baseVal = 'heart-line drawing';
    heartPath.style.strokeDasharray = pathLength;
    heartPath.style.strokeDashoffset = pathLength;

    audio.playSuccess();

    heartCompleted = false;
    activateRomanceCycle();
  }, 500);
}

function spawnGlitchParticle(x, y) {
  const p = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  p.setAttribute('x', x);
  p.setAttribute('y', y);
  p.setAttribute('width', 8 + Math.random() * 12);
  p.setAttribute('height', 8 + Math.random() * 12);
  p.style.fill = Math.random() > 0.5 ? '#ef5350' : '#ffeb3b';
  p.style.opacity = '0.9';
  p.style.transform = `translate(${(Math.random() - 0.5) * 60}px, ${(Math.random() - 0.5) * 60}px)`;
  p.style.transition = 'all 0.6s ease-out';

  particleLayer.appendChild(p);
  setTimeout(() => {
    p.style.opacity = '0';
    setTimeout(() => p.remove(), 600);
  }, 50);
}

function activateRomanceCycle() {
  romanceModeActive = true;
  window.romanceModeActive = true;
  isPlaying = true;
  animationProgress = 0;

  // Characters are happy smiles now!
  clientMouth.setAttribute('d', 'M -6,24 Q 0,28 6,24');
  serverMouth.setAttribute('d', 'M -6,24 Q 0,28 6,24');

  packetDot.className.baseVal = 'packet';
  packetDot.classList.add('visible');

  audio.playMelodyLoop();
  animateCycle();
}

let lastLyricTime = 0;
let nextLyricIndex = 0;

function checkAndTriggerLyrics(currentTime) {
  // If time jumped backwards or significantly forwards, reset the index
  if (currentTime < lastLyricTime || Math.abs(currentTime - lastLyricTime) > 2.0) {
    nextLyricIndex = ytLyrics.findIndex(item => item.time >= currentTime);
    if (nextLyricIndex === -1) {
      nextLyricIndex = ytLyrics.length;
    }
  }

  lastLyricTime = currentTime;

  while (nextLyricIndex < ytLyrics.length && currentTime >= ytLyrics[nextLyricIndex].time) {
    const lyric = ytLyrics[nextLyricIndex];
    if (lyric.word) {
      updateLyrics(lyric.word);
    }
    nextLyricIndex++;
  }
}

function animateCycle() {
  if (!romanceModeActive || !isPlaying) return;

  let syncedToAudio = false;
  if (audio.bgMusic) {
    try {
      let currentTime = audio.bgMusic.currentTime;
      if (!audio.bgMusic.paused) {
        if (audio.lastPlayTime !== currentTime) {
          audio.lastPlayTime = currentTime;
          audio.lastSystemTime = performance.now();
        } else {
          const dt = (performance.now() - audio.lastSystemTime) / 1000;
          if (dt < 0.3) {
            currentTime += dt;
          }
        }
      }
      const startTime = 67.0;
      const endTime = 90.4;

      if (currentTime >= endTime) {
        audio.seekTo(startTime);
        animationProgress = 0;
        lastLyricTime = startTime;
        nextLyricIndex = 0;
        heartCompleted = false; // Reset drawing so it draws again on loop
        spawnSuccessSparkles();
      } else if (currentTime < startTime - 0.5) {
        audio.seekTo(startTime);
        animationProgress = 0;
      } else {
        animationProgress = Math.min(1, Math.max(0, (currentTime - startTime) / (endTime - startTime)));
      }

      checkAndTriggerLyrics(currentTime);
      syncedToAudio = true;

      // Autoplay block detection: highlight sound button if paused but should be playing unmuted
      if (audio.bgMusic.paused && !audio.isMuted && isPlaying) {
        const btn = document.getElementById('audio-toggle-btn');
        if (btn) {
          btn.classList.add('pulse-highlight');
        }
      } else {
        const btn = document.getElementById('audio-toggle-btn');
        if (btn && !audio.isMuted) {
          btn.classList.remove('pulse-highlight');
        }
      }
    } catch (e) {
      console.warn("Error reading Audio state in cycle:", e);
    }
  }

  if (!syncedToAudio) {
    // Fallback if player not ready or not playing
    const speedFactor = 0.0016 * 0.35;
    animationProgress += speedFactor;
    if (animationProgress > 1) {
      animationProgress = 0;
      heartCompleted = false; // Reset drawing in fallback mode
      spawnSuccessSparkles();
    }

    // Drive lyrics in fallback mode using simulated time
    const startTime = 67.0;
    const endTime = 90.4;
    const simulatedTime = startTime + animationProgress * (endTime - startTime);
    checkAndTriggerLyrics(simulatedTime);
  }

  const currentLength = animationProgress * pathLength;
  const point = heartPath.getPointAtLength(currentLength);
  packetDot.setAttribute('cx', point.x);
  packetDot.setAttribute('cy', point.y);

  trackPacketWithEyes(point);
  syncStateTexts(animationProgress);

  if (!heartCompleted) {
    const drawProgress = Math.min(1, animationProgress * 3.0); // 3x faster drawing speed
    heartPath.style.strokeDashoffset = pathLength * (1 - drawProgress);
    if (drawProgress >= 0.99) {
      heartCompleted = true;
      heartPath.style.strokeDashoffset = 0;
    }
  } else {
    heartPath.style.strokeDashoffset = 0;
  }

  requestAnimationFrame(animateCycle);
}

function trackPacketWithEyes(packetPoint) {
  const clientEyeCenter = { x: 270, y: 370 };
  const serverEyeCenter = { x: 730, y: 270 };

  const getPupilOffset = (eyeCenter, packet) => {
    const dx = packet.x - eyeCenter.x;
    const dy = packet.y - eyeCenter.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const maxOffset = 5;
    if (dist === 0) return { x: 0, y: 0 };
    return {
      x: (dx / dist) * maxOffset,
      y: (dy / dist) * maxOffset
    };
  };

  const clientOffset = getPupilOffset(clientEyeCenter, packetPoint);
  const serverOffset = getPupilOffset(serverEyeCenter, packetPoint);

  // Apply Client pupils
  document.getElementById('client-pupil-left').setAttribute('cx', -16 + clientOffset.x);
  document.getElementById('client-pupil-left').setAttribute('cy', 10 + clientOffset.y);
  document.getElementById('client-pupil-right').setAttribute('cx', 16 + clientOffset.x);
  document.getElementById('client-pupil-right').setAttribute('cy', 10 + clientOffset.y);

  // Apply Server pupils
  document.getElementById('server-pupil-left').setAttribute('cx', -16 + serverOffset.x);
  document.getElementById('server-pupil-left').setAttribute('cy', 10 + serverOffset.y);
  document.getElementById('server-pupil-right').setAttribute('cx', 16 + serverOffset.x);
  document.getElementById('server-pupil-right').setAttribute('cy', 10 + serverOffset.y);
}

function syncStateTexts(progress) {
  if (progress < 0.45) {
    heartCenterText.textContent = "Sending Love...";
    heartCenterText.style.fill = 'rgba(255,255,255,0.7)';
    packetDot.style.fill = packetColor;
  } else if (progress >= 0.45 && progress < 0.55) {
    heartCenterText.textContent = "Connecting...";
  } else {
    heartCenterText.textContent = "Love Received ❤️";
    heartCenterText.style.fill = 'rgba(255,255,255,0.7)';
    packetDot.style.fill = "#26a69a";
  }
}

let wordDirectionIndex = 0;
const wordColors = ['#ff4081', '#00e676', '#29b6f6', '#ffeb3b', '#ab47bc', '#ff9100', '#00e5ff'];
const wordAnimations = ['floatWordUp', 'floatWordDown', 'floatWordLeft', 'floatWordRight'];

function spawnFloatingWord(text, x, y) {
  if (!text) return;

  const wordEl = document.createElement('div');
  wordEl.className = 'floating-word';
  wordEl.textContent = text;

  // Pick direction and color
  const animationName = wordAnimations[wordDirectionIndex % 4];
  wordDirectionIndex++;

  const color = wordColors[Math.floor(Math.random() * wordColors.length)];

  // Normalize coordinates relative to the viewBox size mapped to the workspace
  const posX = isNaN(x) ? 50 : (x / 10);
  const posY = isNaN(y) ? 50 : (y / 7);

  wordEl.style.left = `${posX}%`;
  wordEl.style.top = `${posY}%`;
  wordEl.style.color = color;
  wordEl.style.animationName = animationName;

  // Append to animation workspace
  const workspace = document.querySelector('.animation-workspace');
  if (workspace) {
    workspace.appendChild(wordEl);

    // Remove after animation completes
    setTimeout(() => {
      wordEl.remove();
    }, 2200);
  }
}

function updateLyrics(text) {
  lyricText.textContent = text;
  lyricText.classList.remove('visible');
  void lyricText.offsetWidth;
  lyricText.classList.add('visible');

  const pX = parseFloat(packetDot.getAttribute('cx'));
  const pY = parseFloat(packetDot.getAttribute('cy'));

  // Spawn floating words with direction & color
  spawnFloatingWord(text, pX, pY);

  if (!isNaN(pX) && !isNaN(pY)) {
    spawnHeartParticle(pX, pY);
  }
}

// Sparkle calculations
function spawnHeartParticle(x, y) {
  const heart = document.createElementNS("http://www.w3.org/2000/svg", "path");
  heart.setAttribute('d', "M 0,0 C -5,-10 -15,-10 -15,0 C -15,10 0,20 0,20 C 0,20 15,10 15,0 C 15,-10 5,-10 0,0 Z");
  heart.setAttribute('transform', `translate(${x}, ${y}) scale(0.6)`);
  heart.setAttribute('class', 'sparkle-heart');
  heart.style.fill = `hsl(${340 + Math.random() * 30}, 85%, 65%)`;

  particleLayer.appendChild(heart);
  setTimeout(() => heart.remove(), 1500);
}

function spawnSuccessSparkles() {
  for (let i = 0; i < 15; i++) {
    setTimeout(() => {
      const baseObj = Math.random() > 0.5 ? { x: 270, y: 360 } : { x: 730, y: 260 };
      const rx = baseObj.x + (Math.random() - 0.5) * 100;
      const ry = baseObj.y + (Math.random() - 0.5) * 100;
      spawnHeartParticle(rx, ry);
    }, i * 65);
  }
}

// --- CONTROLS HANDLERS ---
function togglePlayPause() {
  isPlaying = !isPlaying;
  const playIcon = playPauseBtn.querySelector('.play-icon');
  const pauseIcon = playPauseBtn.querySelector('.pause-icon');

  if (isPlaying) {
    playIcon.classList.add('hidden');
    pauseIcon.classList.remove('hidden');
    if (romanceModeActive) {
      audio.playMelodyLoop();
      animateCycle();
    }
  } else {
    playIcon.classList.remove('hidden');
    pauseIcon.classList.add('hidden');
    audio.stopMelody();
  }
}

function handleReplay() {
  isPlaying = false;
  audio.stopMelody();
  setupVisualStage();

  const playIcon = playPauseBtn.querySelector('.play-icon');
  const pauseIcon = playPauseBtn.querySelector('.pause-icon');
  playIcon.classList.add('hidden');
  pauseIcon.classList.remove('hidden');
}

// Check for file:// protocol and show a toast warning
function checkProtocol() {
  if (window.location.protocol === 'file:') {
    const toast = document.createElement('div');
    toast.className = 'protocol-warning-toast';
    toast.innerHTML = `
      <div class="protocol-warning-toast-content">
        <div class="protocol-warning-toast-title">⚠️ Local File Access (file://)</div>
        <div class="protocol-warning-toast-desc">Browser autoplay policies and local audio streaming may be restricted. Please run the project using the dev server (<strong>http://localhost:3000</strong>).</div>
      </div>
      <button class="protocol-warning-toast-close">&times;</button>
    `;
    document.body.appendChild(toast);

    // Show toast with delay
    setTimeout(() => {
      toast.classList.add('show');
    }, 1000);

    // Close button event listener
    toast.querySelector('.protocol-warning-toast-close').addEventListener('click', () => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 500);
    });
  }
}

// --- INITIAL setup ---
function initializeApp() {
  runIntroTypewriter();
  checkProtocol();

  // Initialize audio context on very first user gesture anywhere on the page
  const startMusicOnInteraction = () => {
    audio.init();
    // Remove listeners so they only run once
    document.removeEventListener('click', startMusicOnInteraction);
    document.removeEventListener('keydown', startMusicOnInteraction);
    document.removeEventListener('touchstart', startMusicOnInteraction);
  };

  document.addEventListener('click', startMusicOnInteraction);
  document.addEventListener('keydown', startMusicOnInteraction);
  document.addEventListener('touchstart', startMusicOnInteraction);

  // Floating sound toggle
  audioToggleBtn.addEventListener('click', () => {
    const isMuted = audio.toggleMute();
    if (isMuted) {
      soundOnIcon.classList.add('hidden');
      soundOffIcon.classList.remove('hidden');
    } else {
      soundOnIcon.classList.remove('hidden');
      soundOffIcon.classList.add('hidden');
    }
  });

  startBtn.addEventListener('click', () => {
    audio.init();
    audio.playSuccess();
    stageIntro.classList.remove('active');
    stageRomance.classList.add('active');
    setupVisualStage();
  });

  // Deploy patch directly from Error Card
  deployPatchBtn.addEventListener('click', () => {
    audio.init();
    if (audio.bgMusic) {
      try {
        audio.seekTo(67.0);
        audio.bgMusic.muted = audio.isMuted;
        audio.bgMusic.volume = audio.isMuted ? 0 : 0.8;

        audio.updatePlaybackRate(1.0);
      } catch (e) {
        console.warn("Could not setup player on deploy-patch-btn:", e);
      }
    }
    handleDeployPatch();
  });

  // Play Pause & Replay
  playPauseBtn.addEventListener('click', togglePlayPause);
  replayBtn.addEventListener('click', handleReplay);

  // Settings Panel actions
  settingsToggleBtn.addEventListener('click', () => {
    settingsPanel.classList.toggle('open');
  });

  settingsCloseBtn.addEventListener('click', () => {
    settingsPanel.classList.remove('open');
  });

  // Save settings
  saveSettingsBtn.addEventListener('click', () => {
    if (inputIntroText.value.trim()) {
      introText = inputIntroText.value.trim();
    }

    // Parse and apply custom lyrics
    if (inputLyrics.value.trim()) {
      const lyricParts = inputLyrics.value.split(',').map(s => s.trim().toUpperCase());
      for (let i = 0; i < ytLyrics.length; i++) {
        if (i < lyricParts.length) {
          ytLyrics[i].word = lyricParts[i];
        } else {
          ytLyrics[i].word = "";
        }
      }
    }

    packetColor = themeColorInput.value;
    packetDot.style.fill = packetColor;
    document.documentElement.style.setProperty('--packet-color', packetColor);

    settingsPanel.classList.remove('open');
    spawnSuccessSparkles();
  });
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}
