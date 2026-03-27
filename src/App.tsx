import React from 'react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';
import { Gamepad2, Music } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen flex flex-col selection:bg-cyan-500/30">
      {/* Header */}
      <header className="w-full p-6 flex justify-center items-center border-b border-white/5 bg-[#0a0a0a]">
         <h1 className="text-sm font-mono font-bold tracking-[0.2em] text-white flex items-center gap-4 uppercase">
           <Gamepad2 size={16} className="text-cyan-400" />
           Neon <span className="text-fuchsia-500 mx-1">Snake</span> & Beats
           <Music size={16} className="text-fuchsia-400" />
         </h1>
      </header>

      <main className="flex-1 flex flex-col xl:flex-row items-center justify-center gap-8 p-4 md:p-8 max-w-7xl mx-auto w-full">
        {/* Game Section */}
        <div className="flex-1 w-full flex justify-center">
          <SnakeGame />
        </div>

        {/* Music Player Section */}
        <div className="w-full xl:w-auto flex justify-center">
          <MusicPlayer />
        </div>
      </main>
    </div>
  );
}

export default App;
