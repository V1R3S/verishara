// A ring tone made in code: two short tones, twice. No sound file, and silent unless the visitor turns it on.
let audio = null;

export function ring() {
  audio ??= new AudioContext();
  const start = audio.currentTime + 0.05;
  for (const [offset, pitch] of [[0, 440], [0.18, 554], [0.9, 440], [1.08, 554]]) {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.type = "sine";
    tone.frequency.value = pitch;
    volume.gain.setValueAtTime(0, start + offset);
    volume.gain.linearRampToValueAtTime(0.12, start + offset + 0.02);
    volume.gain.linearRampToValueAtTime(0, start + offset + 0.16);
    tone.connect(volume).connect(audio.destination);
    tone.start(start + offset);
    tone.stop(start + offset + 0.18);
  }
}
