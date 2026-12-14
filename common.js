// Sound Effects using Web Audio API (Offline & lightweight)
class SoundManager {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.ctx = new AudioContext();
      }
    }
  }

  playSuccess() {
    try {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      
      const now = this.ctx.currentTime;
      // Arpeggio chord (C5, E5, G5, C6)
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, index) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + index * 0.08);
        
        gain.gain.setValueAtTime(0.2, now + index * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.08 + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + index * 0.08);
        osc.stop(now + index * 0.08 + 0.4);
      });
    } catch (e) {
      // Audio not permitted or not supported
    }
  }

  playError() {
    try {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.linearRampToValueAtTime(120, now + 0.25);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.25);
    } catch (e) {
      // Audio not permitted or not supported
    }
  }
}

const sounds = new SoundManager();

// Star & Score Storage
function getTotalStars() {
  return parseInt(localStorage.getItem('blitzrechnen_stars') || '0', 10);
}

function addStars(count = 1) {
  const current = getTotalStars() + count;
  localStorage.setItem('blitzrechnen_stars', current.toString());
  updateStarsDisplay();
  return current;
}

function updateStarsDisplay() {
  const badge = document.getElementById('global-stars-count');
  if (badge) {
    badge.textContent = getTotalStars();
  }
}

// Module completion tracking
function recordTaskSolved(moduleId) {
  const key = `blitzrechnen_module_${moduleId}`;
  const solved = parseInt(localStorage.getItem(key) || '0', 10) + 1;
  localStorage.setItem(key, solved.toString());
  addStars(1);
}

document.addEventListener('DOMContentLoaded', () => {
  updateStarsDisplay();
  // Init audio on first interaction
  const initAudio = () => {
    sounds.init();
    window.removeEventListener('click', initAudio);
    window.removeEventListener('keydown', initAudio);
  };
  window.addEventListener('click', initAudio);
  window.addEventListener('keydown', initAudio);
});
