// audio.js – preloads and plays game sounds

const sounds = {};

const SOUND_URLS = {
    hit: '/sounds/bat-hit.mp3',
    cheer: '/sounds/crowd-cheer.mp3',
    clap: '/sounds/light-clap.mp3',
    wicket: '/sounds/wicket.mp3',
};

export function preloadSounds() {
    for (const [key, url] of Object.entries(SOUND_URLS)) {
        const audio = new Audio(url);
        audio.preload = 'auto';
        audio.volume = 0.7;
        sounds[key] = audio;
    }
}

export function playSound(name) {
    const audio = sounds[name];
    if (!audio) return;
    try {
        audio.currentTime = 0;
        audio.play().catch(() => {/* autoplay policy */ });
    } catch (e) { /* silence */ }
}
