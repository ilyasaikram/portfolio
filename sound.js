let audioCtx = null;
document.addEventListener("click", () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }

  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  playStartupSound();
}, { once: true });

function playPopSound() {
  if (!audioCtx || audioCtx.state !== "running") return;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "sine";
  osc.frequency.value = 500;

  gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    audioCtx.currentTime + 0.1
  );

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start();
  osc.stop(audioCtx.currentTime + 0.1);
}

function playBeepSound() {
  if (!audioCtx || audioCtx.state !== "running") return;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "triangle";
  osc.frequency.value = 800;

  gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    audioCtx.currentTime + 0.1
  );

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start();
  osc.stop(audioCtx.currentTime + 0.1);
}

function playStartupSound() {
  if (!audioCtx || audioCtx.state !== "running") return;
  playBeepSound();
}

/*function playCompleteSound() {
  if (!audioCtx || audioCtx.state !== "running") return;

  const osc = audioCtx.createOscillator();
  osc.frequency.value = 1200;
  osc.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.2);
}*/

function playCompleteSound() {
  // 2. Create Oscillator and Gain nodes
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  // 3. Set Sound Type ('sine', 'square', 'sawtooth', 'triangle')
  oscillator.type = 'square'; 

  // 4. Define Tone Shape
  oscillator.frequency.setValueAtTime(110, audioCtx.currentTime); // Start low (A2)
  oscillator.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.5); // Rise to A4
  
  // 5. Setup Volume Envelope (prevent clicks)
  gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
  gainNode.gain.linearRampToValueAtTime(0.5, audioCtx.currentTime + 0.1); // Fade in
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1); // Fade out

  // 6. Connect and Play
  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  oscillator.start();
  oscillator.stop(audioCtx.currentTime + 1); // Stop after 1 second
}

/*function playBootSound() {
    // Create an audio context (cross-browser compatibility check omitted for brevity)
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)(); //

    // Frequencies (in Hz) for a simplified chime approximation - the actual sequence is complex
    const notes = [440, 554.37, 659.25, 880]; // A4, C#5, E5, A5 approximation
    const duration = 0.5; // seconds per note

    notes.forEach((frequency, index) => {
        const oscillator = audioCtx.createOscillator(); //
        const gainNode = audioCtx.createGain(); //

        oscillator.connect(gainNode); // Connect oscillator to gain node
        gainNode.connect(audioCtx.destination); // Connect gain node to speakers

        oscillator.type = 'sine'; // Use sine waves for a smoother tone
        oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime + index * duration); // Set note frequency

        // Create a basic amplitude envelope (fade in/out for a softer sound)
        gainNode.gain.setValueAtTime(0, audioCtx.currentTime + index * duration);
        gainNode.gain.linearRampToValueAtTime(0.3, audioCtx.currentTime + index * duration + 0.05);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + (index + 1) * duration - 0.05);

        oscillator.start(audioCtx.currentTime + index * duration); // Start note at correct time
        oscillator.stop(audioCtx.currentTime + (index + 1) * duration); // Stop note
    });
}*/

/*function playBootSound() {
  // Create audio context
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  
  // Create master gain node for volume control
  const masterGain = audioContext.createGain();
  masterGain.gain.setValueAtTime(0.3, audioContext.currentTime); // Set volume to 30%
  masterGain.connect(audioContext.destination);
  
  const now = audioContext.currentTime;
  
  // Helper function to create oscillator with envelope
  function createNote(frequency, startTime, duration, attackTime = 0.005, releaseTime = 0.05) {
    const osc = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    osc.type = 'sawtooth'; // Windows 95 sound has a slightly rich harmonic content
    osc.frequency.setValueAtTime(frequency, startTime);
    
    // Connect: oscillator -> gain node -> master gain
    osc.connect(gainNode);
    gainNode.connect(masterGain);
    
    // Create amplitude envelope
    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(0.7, startTime + attackTime);
    gainNode.gain.setValueAtTime(0.7, startTime + attackTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration - releaseTime + releaseTime);
    
    // Start and stop
    osc.start(startTime);
    osc.stop(startTime + duration);
    
    return osc;
  }
  
  // Create filter to add warmth (Windows 95 sound has a slightly filtered quality)
  const filter = audioContext.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1200, now);
  filter.Q.setValueAtTime(0.7, now);
  
  // Reconnect master gain through filter
  masterGain.disconnect();
  masterGain.connect(filter);
  filter.connect(audioContext.destination);
  
  // Windows 95 startup sound - a rising arpeggio of notes
  // Base frequencies (in Hz) for the chord progression
  const notes = [
    { freq: 523.25, duration: 0.12 }, // C5
    { freq: 659.25, duration: 0.12 }, // E5
    { freq: 783.99, duration: 0.25 }, // G5
    { freq: 1046.50, duration: 0.35 } // C6 (final note, held longer)
  ];
  
  let currentTime = now + 0.1; // Small delay before starting
  
  // Play each note in sequence
  notes.forEach((note, index) => {
    // Slight variation in attack for each note
    const attackTime = index === notes.length - 1 ? 0.01 : 0.005;
    
    createNote(
      note.freq, 
      currentTime, 
      note.duration, 
      attackTime, 
      index === notes.length - 1 ? 0.1 : 0.05
    );
    
    // Add a second oscillator for the last note to make it richer
    if (index === notes.length - 1) {
      const osc2 = audioContext.createOscillator();
      const gain2 = audioContext.createGain();
      
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(note.freq * 0.5, currentTime); // Sub-octave
      
      osc2.connect(gain2);
      gain2.connect(masterGain);
      
      gain2.gain.setValueAtTime(0, currentTime);
      gain2.gain.linearRampToValueAtTime(0.3, currentTime + 0.01);
      gain2.gain.exponentialRampToValueAtTime(0.001, currentTime + note.duration);
      
      osc2.start(currentTime);
      osc2.stop(currentTime + note.duration);
    }
    
    currentTime += note.duration;
  });
  
  // Resume audio context if it's suspended (browser autoplay policy)
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  
  console.log('Playing Windows 95 startup sound!');
}

// Usage - call this function when you want to play the sound
// Note: Due to browser autoplay policies, this should be called in response to a user gesture
// Example: button click, key press, etc.

// For testing purposes, you can add this to an HTML button:
/
<button onclick="playWindows95StartupSound()">Play Windows 95 Sound</button>
*/

/*function playBootSound() {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  
  // Create effects chain
  const masterGain = audioContext.createGain();
  masterGain.gain.setValueAtTime(0.25, audioContext.currentTime);
  
  // Add a subtle reverb-like effect using delay
  const delay = audioContext.createDelay();
  delay.delayTime.setValueAtTime(0.03, audioContext.currentTime);
  
  const feedbackGain = audioContext.createGain();
  feedbackGain.gain.setValueAtTime(0.15, audioContext.currentTime);
  
  // Connect effects
  masterGain.connect(delay);
  delay.connect(feedbackGain);
  feedbackGain.connect(delay);
  delay.connect(audioContext.destination);
  masterGain.connect(audioContext.destination);
  
  const now = audioContext.currentTime;
  
  function createHarmonicNote(frequency, startTime, duration) {
    const harmonics = [
      { type: 'sawtooth', gain: 0.7, freq: 1.0 },  // Fundamental
      { type: 'triangle', gain: 0.3, freq: 2.0 },  // 2nd harmonic
      { type: 'sine', gain: 0.2, freq: 3.0 }       // 3rd harmonic
    ];
    
    harmonics.forEach(harmonic => {
      const osc = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      osc.type = harmonic.type;
      osc.frequency.setValueAtTime(frequency * harmonic.freq, startTime);
      
      osc.connect(gainNode);
      gainNode.connect(masterGain);
      
      // Amplitude envelope
      gainNode.gain.setValueAtTime(0, startTime);
      gainNode.gain.linearRampToValueAtTime(harmonic.gain, startTime + 0.008);
      gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      
      osc.start(startTime);
      osc.stop(startTime + duration);
    });
  }
  
  // Play the arpeggio
  const notes = [
    { freq: 523.25, duration: 0.15 }, // C5
    { freq: 659.25, duration: 0.15 }, // E5
    { freq: 783.99, duration: 0.25 }, // G5
    { freq: 1046.50, duration: 0.4 }  // C6
  ];
  
  let currentTime = now + 0.1;
  
  notes.forEach(note => {
    createHarmonicNote(note.freq, currentTime, note.duration);
    currentTime += note.duration;
  });
  
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
}*/

function playBootSound() {
  // Create audio context
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  
  // Create master gain for volume control
  const masterGain = audioContext.createGain();
  masterGain.gain.setValueAtTime(0.3, audioContext.currentTime); // 30% volume
  masterGain.connect(audioContext.destination);
  
  const now = audioContext.currentTime;
  
  // Windows XP startup sound is a rich, sweeping arpeggio with a specific harmonic structure
  // It uses a C major chord with a distinct envelope
  
  // Create a filter to shape the tone (Windows XP sound has a warmer, more polished quality)
  const filter = audioContext.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1800, now);
  filter.Q.setValueAtTime(0.8, now);
  
  // Reconnect master gain through filter
  masterGain.disconnect();
  masterGain.connect(filter);
  filter.connect(audioContext.destination);
  
  // Helper function to create a note with multiple oscillators for richness
  function createXPStyleNote(frequency, startTime, duration, isLastNote = false) {
    // Use multiple oscillators to create the characteristic Windows XP sound
    const oscillators = [
      { type: 'sawtooth', gain: 0.5, detune: -5 },  // Main body
      { type: 'triangle', gain: 0.3, detune: 0 },   // Warmth
      { type: 'sine', gain: 0.2, detune: 7 }        // Brightness
    ];
    
    oscillators.forEach(oscConfig => {
      const osc = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      osc.type = oscConfig.type;
      osc.frequency.setValueAtTime(frequency, startTime);
      osc.detune.setValueAtTime(oscConfig.detune, startTime);
      
      osc.connect(gainNode);
      gainNode.connect(masterGain);
      
      // Amplitude envelope - XP sound has a specific attack/release curve
      const attackTime = isLastNote ? 0.015 : 0.008;
      const releaseTime = isLastNote ? 0.15 : 0.08;
      
      gainNode.gain.setValueAtTime(0, startTime);
      gainNode.gain.linearRampToValueAtTime(oscConfig.gain, startTime + attackTime);
      
      // Hold
      gainNode.gain.setValueAtTime(oscConfig.gain, startTime + attackTime);
      
      // Release with exponential decay for more natural sound
      gainNode.gain.exponentialRampToValueAtTime(
        0.001, 
        startTime + duration + releaseTime
      );
      
      osc.start(startTime);
      osc.stop(startTime + duration + releaseTime);
    });
    
    // Add a subtle sub-oscillator for the last note to make it fuller
    if (isLastNote) {
      const subOsc = audioContext.createOscillator();
      const subGain = audioContext.createGain();
      
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(frequency * 0.5, startTime);
      
      subOsc.connect(subGain);
      subGain.connect(masterGain);
      
      subGain.gain.setValueAtTime(0, startTime);
      subGain.gain.linearRampToValueAtTime(0.15, startTime + 0.02);
      subGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration + 0.2);
      
      subOsc.start(startTime);
      subOsc.stop(startTime + duration + 0.2);
    }
  }
  
  // Windows XP startup notes (C major arpeggio with specific timing)
  const notes = [
    { freq: 523.25, duration: 0.18 }, // C5
    { freq: 659.25, duration: 0.18 }, // E5
    { freq: 783.99, duration: 0.22 }, // G5
    { freq: 1046.50, duration: 0.45 } // C6 (final note, longer)
  ];
  
  let currentTime = now + 0.15; // Slight delay before starting
  
  // Play the arpeggio
  notes.forEach((note, index) => {
    const isLastNote = index === notes.length - 1;
    createXPStyleNote(note.freq, currentTime, note.duration, isLastNote);
    currentTime += note.duration;
  });
  
  // Add a subtle reverb-like effect using a second delay line
  const reverbDelay = audioContext.createDelay(0.5);
  reverbDelay.delayTime.setValueAtTime(0.045, now);
  
  const reverbGain = audioContext.createGain();
  reverbGain.gain.setValueAtTime(0.12, now);
  
  masterGain.connect(reverbDelay);
  reverbDelay.connect(reverbGain);
  reverbGain.connect(filter);
  
  // Resume audio context if suspended
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  
  console.log('Playing Boot sound!');
}