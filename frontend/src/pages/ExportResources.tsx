import React, { useState } from 'react';

const natureImages = [
  { src: '/assets/forest.jpg', alt: 'Peaceful forest' },
  { src: '/assets/beach.jpg', alt: 'Calm beach' },
  { src: '/assets/mountains.jpg', alt: 'Serene mountains' },
  { src: '/assets/sunset.jpg', alt: 'Sunset over water' },
  // Add more images as needed
];

const musicTracks = [
  { src: '/assets/music/rain.mp3', label: 'Gentle Rain' },
  { src: '/assets/music/ocean.mp3', label: 'Ocean Waves' },
  { src: '/assets/music/piano.mp3', label: 'Soft Piano' },
  // Add more tracks as needed
];

export default function ExportResources() {
  const [bgImage, setBgImage] = useState(natureImages[0]?.src || '');
  const [currentTrack, setCurrentTrack] = useState<string | null>(null);

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center transition-all duration-500"
      style={{ backgroundImage: bgImage ? `url(${bgImage})` : undefined, backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      <div className="bg-white bg-opacity-80 rounded-2xl shadow-lg p-8 max-w-2xl w-full">
        <h2 className="text-2xl font-bold mb-4 text-center">Choose Your Peaceful Scene</h2>
        <div className="grid grid-cols-2 gap-4 mb-6">
          {natureImages.map((img) => (
            <button
              key={img.src}
              className={`rounded-xl overflow-hidden border-4 ${bgImage === img.src ? 'border-accent' : 'border-transparent'} focus:outline-none`}
              onClick={() => setBgImage(img.src)}
              aria-label={img.alt}
            >
              <img src={img.src} alt={img.alt} className="w-full h-32 object-cover transition-transform duration-200 hover:scale-105" />
            </button>
          ))}
        </div>
        <h3 className="text-xl font-semibold mb-2 text-center">Play Calming Music</h3>
        <div className="flex flex-col items-center space-y-2">
          {musicTracks.map((track) => (
            <button
              key={track.src}
              className={`px-4 py-2 rounded-2xl bg-pastelBlue text-gray-800 font-semibold shadow hover:bg-pastelLavender transition ${currentTrack === track.src ? 'ring-2 ring-accent' : ''}`}
              onClick={() => {
                if (currentTrack === track.src) {
                  setCurrentTrack(null);
                  const audio = document.getElementById('audio-player') as HTMLAudioElement;
                  if (audio) audio.pause();
                } else {
                  setCurrentTrack(track.src);
                  setTimeout(() => {
                    const audio = document.getElementById('audio-player') as HTMLAudioElement;
                    if (audio) audio.play();
                  }, 100);
                }
              }}
              aria-label={`Play ${track.label}`}
            >
              {track.label}
            </button>
          ))}
        </div>
        <audio id="audio-player" src={currentTrack || ''} loop autoPlay={!!currentTrack} onPause={() => setCurrentTrack(null)} />
      </div>
    </div>
  );
} 