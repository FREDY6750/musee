// ========================================
// utils/audioManager.js - GESTIONNAIRE AUDIO RÉEL
// ========================================

class RealAudioManager {
  constructor() {
    this.currentAudio = null;
    this.audioContext = null;
    this.analyser = null;
    this.dataArray = null;
    this.playing = false;
  }

  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      const bufferLength = this.analyser.frequencyBinCount;
      this.dataArray = new Uint8Array(bufferLength);
    }
  }

  async playSound(audioSource) {
    try {
      this.init();
      
      if (this.currentAudio) {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      }

      // Créer un nouvel élément audio
      this.currentAudio = new Audio();
      
      // Gérer les différents types de sources
      if (audioSource instanceof File) {
        // Fichier uploadé
        this.currentAudio.src = URL.createObjectURL(audioSource);
      } else if (typeof audioSource === 'string') {
        // URL ou base64
        this.currentAudio.src = audioSource;
      } else if (audioSource instanceof Blob) {
        // Blob
        this.currentAudio.src = URL.createObjectURL(audioSource);
      }

      // Connecter à l'analyseur pour visualisation
      const source = this.audioContext.createMediaElementSource(this.currentAudio);
      source.connect(this.analyser);
      this.analyser.connect(this.audioContext.destination);

      // Attendre que l'audio soit prêt
      await new Promise((resolve, reject) => {
        this.currentAudio.addEventListener('canplay', resolve, { once: true });
        this.currentAudio.addEventListener('error', reject, { once: true });
        
        // Timeout après 5 secondes
        setTimeout(() => reject(new Error('Audio loading timeout')), 5000);
      });

      await this.currentAudio.play();
      this.playing = true;

      // Événement de fin
      this.currentAudio.addEventListener('ended', () => {
        this.playing = false;
      });

      return true;
    } catch (error) {
      console.error('Erreur lecture audio:', error);
      this.playing = false;
      return false;
    }
  }

  stop() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.playing = false;
    }
  }

  pause() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.playing = false;
    }
  }

  resume() {
    if (this.currentAudio) {
      this.currentAudio.play();
      this.playing = true;
    }
  }

  setVolume(volume) {
    if (this.currentAudio) {
      this.currentAudio.volume = Math.max(0, Math.min(1, volume));
    }
  }

  getCurrentTime() {
    return this.currentAudio?.currentTime || 0;
  }

  getDuration() {
    return this.currentAudio?.duration || 0;
  }

  seek(time) {
    if (this.currentAudio) {
      this.currentAudio.currentTime = time;
    }
  }

  // Obtenir les données de visualisation audio
  getFrequencyData() {
    if (this.analyser) {
      this.analyser.getByteFrequencyData(this.dataArray);
      return this.dataArray;
    }
    return null;
  }

  isPlaying() {
    return this.playing;
  }
}

const audioManager = new RealAudioManager();
export default audioManager;
