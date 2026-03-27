import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Trophy, Play, RotateCcw, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';

const NeonKey = ({ children, className = '', color = 'cyan' }: { children: React.ReactNode, className?: string, color?: 'cyan' | 'fuchsia' }) => {
  const isCyan = color === 'cyan';
  return (
    <kbd className={`inline-flex items-center justify-center min-w-[28px] h-[28px] px-1.5 bg-[#0a0a0a] border rounded font-mono text-[10px] font-bold
      ${isCyan 
        ? 'border-cyan-500/30 text-cyan-400' 
        : 'border-fuchsia-500/30 text-fuchsia-400'
      } ${className}`}>
      {children}
    </kbd>
  );
};

const GRID_SIZE = 20;
const CELL_SIZE = 20; // Internal resolution
const CANVAS_SIZE = GRID_SIZE * CELL_SIZE;
const INITIAL_SPEED = 100;

type Point = { x: number; y: number };

const generateFood = (snake: Point[]): Point => {
  let newFood: Point;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    if (!snake.some((segment) => segment.x === newFood.x && segment.y === newFood.y)) {
      break;
    }
  }
  return newFood;
};

export function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'paused' | 'gameover'>('idle');
  
  const snakeRef = useRef<Point[]>([{x: 10, y: 10}, {x: 10, y: 11}, {x: 10, y: 12}]);
  const dirRef = useRef<Point>({x: 0, y: -1});
  const nextDirRef = useRef<Point>({x: 0, y: -1});
  const foodRef = useRef<Point>({x: 5, y: 5});
  const scoreRef = useRef(0);
  
  const reqRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const accumulatorRef = useRef<number>(0);

  // Draw function
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Draw grid lines (adds to the hardware feel)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, CANVAS_SIZE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(CANVAS_SIZE, i * CELL_SIZE);
      ctx.stroke();
    }

    const snake = snakeRef.current;
    const food = foodRef.current;

    // Draw Food
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff00ff';
    ctx.fillStyle = '#ff00ff';
    ctx.beginPath();
    ctx.arc(
      food.x * CELL_SIZE + CELL_SIZE / 2, 
      food.y * CELL_SIZE + CELL_SIZE / 2, 
      CELL_SIZE / 2.5, 
      0, 
      Math.PI * 2
    );
    ctx.fill();

    // Draw Snake
    snake.forEach((segment, index) => {
      const isHead = index === 0;
      const intensity = Math.max(0.1, 1 - (index / snake.length));
      
      ctx.shadowBlur = isHead ? 15 : 10 * intensity;
      ctx.shadowColor = `rgba(0, 229, 255, ${isHead ? 1 : intensity})`;
      ctx.fillStyle = `rgba(0, 229, 255, ${isHead ? 1 : intensity * 0.9})`;
      
      const sizeOffset = isHead ? 0 : (1 - intensity) * 4;
      const size = CELL_SIZE - sizeOffset - 2; // -2 for slight padding
      const offset = (CELL_SIZE - size) / 2;

      // Rounded rect for snake segments
      ctx.beginPath();
      ctx.roundRect(
        segment.x * CELL_SIZE + offset, 
        segment.y * CELL_SIZE + offset, 
        size, 
        size, 
        4
      );
      ctx.fill();
    });
    
    // Reset shadow
    ctx.shadowBlur = 0;
  }, []);

  // Game Loop
  const update = useCallback((time: number) => {
    if (gameState !== 'playing') {
      lastTimeRef.current = time;
      reqRef.current = requestAnimationFrame(update);
      return;
    }

    const deltaTime = time - lastTimeRef.current;
    lastTimeRef.current = time;
    accumulatorRef.current += deltaTime;

    const currentSpeed = Math.max(40, INITIAL_SPEED - scoreRef.current * 1.5);

    if (accumulatorRef.current >= currentSpeed) {
      accumulatorRef.current -= currentSpeed;

      // Move logic
      dirRef.current = nextDirRef.current;
      const head = snakeRef.current[0];
      const newHead = { 
        x: head.x + dirRef.current.x, 
        y: head.y + dirRef.current.y 
      };

      // Collision checks
      if (
        newHead.x < 0 || newHead.x >= GRID_SIZE || 
        newHead.y < 0 || newHead.y >= GRID_SIZE ||
        snakeRef.current.some(s => s.x === newHead.x && s.y === newHead.y)
      ) {
        setGameState('gameover');
        if (scoreRef.current > highScore) {
          setHighScore(scoreRef.current);
        }
        return; // Stop updating this frame
      }

      const newSnake = [newHead, ...snakeRef.current];

      if (newHead.x === foodRef.current.x && newHead.y === foodRef.current.y) {
        scoreRef.current += 10;
        setScore(scoreRef.current);
        foodRef.current = generateFood(newSnake);
      } else {
        newSnake.pop();
      }

      snakeRef.current = newSnake;
    }

    draw();
    reqRef.current = requestAnimationFrame(update);
  }, [gameState, highScore, draw]);

  useEffect(() => {
    reqRef.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(reqRef.current);
  }, [update]);

  // Initial draw
  useEffect(() => {
    draw();
  }, [draw]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ') {
        setGameState(prev => {
          if (prev === 'playing') return 'paused';
          if (prev === 'paused') return 'playing';
          if (prev === 'idle') {
            startGame();
            return 'playing';
          }
          return prev;
        });
        return;
      }

      if (gameState !== 'playing') return;

      const dir = dirRef.current;
      switch (e.key) {
        case 'ArrowUp': case 'w': case 'W':
          if (dir.y !== 1) nextDirRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown': case 's': case 'S':
          if (dir.y !== -1) nextDirRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft': case 'a': case 'A':
          if (dir.x !== 1) nextDirRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight': case 'd': case 'D':
          if (dir.x !== -1) nextDirRef.current = { x: 1, y: 0 };
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState]);

  const startGame = () => {
    snakeRef.current = [{x: 10, y: 10}, {x: 10, y: 11}, {x: 10, y: 12}];
    dirRef.current = {x: 0, y: -1};
    nextDirRef.current = {x: 0, y: -1};
    scoreRef.current = 0;
    setScore(0);
    foodRef.current = generateFood(snakeRef.current);
    accumulatorRef.current = 0;
    lastTimeRef.current = performance.now();
    setGameState('playing');
  };

  return (
    <div className="widget-container p-6 flex flex-col items-center w-full max-w-[500px]">
      {/* Hardware-like Header */}
      <div className="flex items-center justify-between w-full mb-6 border-b border-gray-800 pb-4">
        <div className="flex flex-col">
          <span className="status-label text-cyan-500 mb-1">Current Score</span>
          <span className="timer-display text-3xl text-white">{score.toString().padStart(4, '0')}</span>
        </div>
        
        <div className="flex flex-col items-end">
          <span className="status-label text-fuchsia-500 mb-1 flex items-center gap-1">
            <Trophy size={10} /> High Score
          </span>
          <span className="timer-display text-3xl text-white/80">{highScore.toString().padStart(4, '0')}</span>
        </div>
      </div>

      {/* Game Screen Container */}
      <div className="relative w-full aspect-square bg-[#0a0a0a] rounded-lg overflow-hidden border border-gray-800 shadow-inner">
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="w-full h-full object-contain"
          style={{ imageRendering: 'pixelated' }}
        />

        {/* Overlays */}
        {gameState !== 'playing' && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-20">
            {gameState === 'gameover' ? (
              <>
                <h2 className="text-2xl font-mono font-bold text-fuchsia-500 mb-2 tracking-widest uppercase">System Failure</h2>
                <p className="timer-display text-cyan-300 mb-6">ERR_COLLISION</p>
                <button 
                  onClick={(e) => { e.currentTarget.blur(); startGame(); }}
                  className="px-6 py-2 border border-cyan-500/50 text-cyan-400 font-mono text-sm uppercase tracking-widest hover:bg-cyan-500/10 hover:border-cyan-400 transition-colors rounded"
                >
                  <RotateCcw size={16} className="inline mr-2 -mt-1" /> Reboot
                </button>
              </>
            ) : (
              <>
                <h2 className="text-2xl font-mono font-bold text-cyan-400 mb-6 tracking-widest uppercase">
                  {gameState === 'idle' ? 'Standby' : 'Paused'}
                </h2>
                <button 
                  onClick={(e) => { 
                    e.currentTarget.blur(); 
                    gameState === 'idle' ? startGame() : setGameState('playing'); 
                  }}
                  className="px-6 py-2 border border-fuchsia-500/50 text-fuchsia-400 font-mono text-sm uppercase tracking-widest hover:bg-fuchsia-500/10 hover:border-fuchsia-400 transition-colors rounded"
                >
                  <Play size={16} className="inline mr-2 -mt-1" /> {gameState === 'idle' ? 'Initialize' : 'Resume'}
                </button>
                
                {gameState === 'idle' && (
                  <div className="mt-8 flex flex-col items-center gap-4 opacity-70 scale-90">
                    <div className="flex items-center gap-6">
                      <div className="flex flex-col items-center gap-1">
                        <NeonKey><ArrowUp size={14} /></NeonKey>
                        <div className="flex gap-1">
                          <NeonKey><ArrowLeft size={14} /></NeonKey>
                          <NeonKey><ArrowDown size={14} /></NeonKey>
                          <NeonKey><ArrowRight size={14} /></NeonKey>
                        </div>
                      </div>
                      <span className="font-mono text-xs text-gray-500">OR</span>
                      <div className="flex flex-col items-center gap-1">
                        <NeonKey color="fuchsia">W</NeonKey>
                        <div className="flex gap-1">
                          <NeonKey color="fuchsia">A</NeonKey>
                          <NeonKey color="fuchsia">S</NeonKey>
                          <NeonKey color="fuchsia">D</NeonKey>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 mt-2">
                      <NeonKey className="w-32 text-xs">SPACE</NeonKey>
                      <span className="font-mono text-[10px] text-gray-400 uppercase">Pause/Resume</span>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
