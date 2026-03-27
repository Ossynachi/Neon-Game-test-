import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Disc3 } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: "Cybernetic Horizon",
    artist: "AI Construct Alpha",
    url: "https://raw.githubusercontent.com/mdn/webaudio-examples/main/audio-analyser/viper.mp3"
  },
  {
    id: 2,
    title: "Neon Rain",
    artist: "Synthwave Generator",
    url: "https://raw.githubusercontent.com/mdn/webaudio-examples/main/audio-basics/outfoxing.mp3"
  },
  {
    id: 3,
    title: "Digital Dreams",
    artist: "Neural Network Beta",
    url: "https://raw.githubusercontent.com/mdn/webaudio-examples/main/step-sequencer/lead.mp3"
  }
];

export function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.5;
    }
  }, []);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(err => {
          console.error("Playback error:", err.message);
          setIsPlaying(false);
          setError("Playback failed. Click play to try again.");
        });
      }
    } else if (!isPlaying && audioRef.current) {
      audioRef.current.pause();
    }
  }, [currentTrackIndex, isPlaying]);

  const togglePlay = (e: React.MouseEvent) => {
    e.currentTarget.blur();
    setError(null);
    setIsPlaying(!isPlaying);
  };

  const nextTrack = (e: React.MouseEvent) => {
    e.currentTarget.blur();
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setProgress(0);
    setCurrentTime(0);
    setError(null);
  };

  const prevTrack = (e: React.MouseEvent) => {
    e.currentTarget.blur();
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setProgress(0);
    setCurrentTime(0);
    setError(null);
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.currentTarget.blur();
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const total = audioRef.current.duration;
      setCurrentTime(current);
      setDuration(total || 0);
      setProgress((current / total) * 100 || 0);
    }
  };

  const handleTrackEnd = () => {
    nextTrack({ currentTarget: { blur: () => {} } } as any);
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="widget-container p-6 flex flex-col w-full max-w-[380px]">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
        onError={(e) => {
          console.error("Audio element error:", e.currentTarget.error?.message);
          setIsPlaying(false);
          setError("Error loading audio source.");
        }}
        crossOrigin="anonymous"
      />

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)] animate-pulse' : 'bg-gray-600'}`} />
          <span className="status-label">{isPlaying ? 'REC / PLAYING' : 'STANDBY'}</span>
        </div>
        <span className="status-label">CH-{currentTrackIndex + 1}</span>
      </div>

      {/* Track Info */}
      <div className="flex items-center gap-4 mb-8">
        <div className={`w-16 h-16 rounded-full border border-gray-700 flex items-center justify-center bg-[#0a0a0a] ${isPlaying ? 'radial-track animate-[spin_4s_linear_infinite]' : ''}`}>
          <Disc3 size={24} className={isPlaying ? 'text-cyan-400' : 'text-gray-600'} />
        </div>
        <div className="flex flex-col overflow-hidden">
          <h3 className="font-mono text-sm text-white truncate">{currentTrack.title}</h3>
          <p className="font-mono text-xs text-gray-500 truncate mt-1">{currentTrack.artist}</p>
          {error && <p className="text-red-400 text-[10px] font-mono mt-1 truncate">{error}</p>}
        </div>
      </div>

      {/* Progress */}
      <div className="flex flex-col gap-2 mb-6">
        <div className="h-1 w-full bg-[#0a0a0a] rounded-full overflow-hidden border border-gray-800">
          <div 
            className="h-full bg-cyan-500 transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between items-center">
          <span className="timer-display text-gray-400">{formatTime(currentTime)}</span>
          <span className="timer-display text-gray-600">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-800/50">
        <button 
          onClick={toggleMute}
          className="p-2 text-gray-500 hover:text-white transition-colors"
        >
          {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={prevTrack}
            className="p-2 text-gray-400 hover:text-white transition-colors"
          >
            <SkipBack size={20} />
          </button>
          
          <button 
            onClick={togglePlay}
            className={`w-12 h-12 rounded-full flex items-center justify-center border transition-all
              ${isPlaying 
                ? 'border-cyan-500/50 text-cyan-400 bg-cyan-500/10 shadow-[0_0_15px_rgba(6,182,212,0.2)]' 
                : 'border-gray-700 text-white hover:border-gray-500'
              }`}
          >
            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
          </button>
          
          <button 
            onClick={nextTrack}
            className="p-2 text-gray-400 hover:text-white transition-colors"
          >
            <SkipForward size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
