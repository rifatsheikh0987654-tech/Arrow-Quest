/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowUp, ArrowDown, ArrowLeft, ArrowRight, 
  Settings, HelpCircle, Heart, Plus, Trash2, 
  Play, Pause, Save, Wand2, RefreshCcw,
  ChevronLeft, Info, CheckCircle2
} from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";

// --- Types & Constants ---

const GRID_SIZE = 20;

type Point = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

interface Level {
  id: string;
  name: string;
  path: Point[];
}

const TEMPLATES: Record<string, Point[]> = {
  'Dog': [
    {x:5,y:10},{x:5,y:9},{x:4,y:9},{x:4,y:8},{x:5,y:8},{x:6,y:8},{x:7,y:8},{x:8,y:8},{x:9,y:8},{x:10,y:8},{x:11,y:8},{x:12,y:8},{x:13,y:8},{x:14,y:8},{x:14,y:7},{x:15,y:7},{x:16,y:7},{x:16,y:8},{x:16,y:9},{x:15,y:9},{x:14,y:9},{x:14,y:10},{x:13,y:10},{x:12,y:10},{x:11,y:10},{x:11,y:11},{x:12,y:11},{x:13,y:11},{x:13,y:12},{x:12,y:12},{x:11,y:12},{x:10,y:12},{x:9,y:12},{x:9,y:11},{x:8,y:11},{x:7,y:11},{x:7,y:12},{x:6,y:12},{x:5,y:12},{x:5,y:11},{x:6,y:11},{x:6,y:10},{x:5,y:10}
  ],
  'Cat': [
    {x:5,y:5},{x:6,y:4},{x:7,y:5},{x:8,y:5},{x:9,y:4},{x:10,y:5},{x:10,y:6},{x:10,y:7},{x:11,y:7},{x:12,y:7},{x:13,y:7},{x:14,y:8},{x:14,y:9},{x:14,y:10},{x:13,y:11},{x:12,y:11},{x:11,y:11},{x:10,y:11},{x:9,y:11},{x:8,y:11},{x:7,y:11},{x:6,y:11},{x:6,y:10},{x:6,y:9},{x:5,y:8},{x:5,y:7},{x:5,y:6},{x:5,y:5}
  ],
  'Bird': [
    {x:5,y:10},{x:6,y:9},{x:7,y:8},{x:8,y:7},{x:9,y:8},{x:10,y:9},{x:11,y:10},{x:12,y:11},{x:13,y:12},{x:14,y:11},{x:15,y:10},{x:16,y:9},{x:17,y:8},{x:18,y:9},{x:17,y:10},{x:16,y:11},{x:15,y:12},{x:14,y:13},{x:13,y:14},{x:12,y:13},{x:11,y:12},{x:10,y:11},{x:9,y:10},{x:8,y:9},{x:7,y:10},{x:6,y:11},{x:5,y:12},{x:4,y:11},{x:5,y:10}
  ],
  'Elephant': [
    {x:10,y:10},{x:11,y:10},{x:12,y:10},{x:13,y:11},{x:14,y:12},{x:14,y:13},{x:13,y:14},{x:12,y:15},{x:11,y:15},{x:10,y:15},{x:9,y:15},{x:8,y:14},{x:7,y:13},{x:6,y:13},{x:5,y:14},{x:4,y:15},{x:3,y:14},{x:3,y:13},{x:4,y:12},{x:5,y:11},{x:6,y:11},{x:7,y:11},{x:8,y:10},{x:9,y:10},{x:10,y:10}
  ],
  'Fish': [
    {x:5,y:10},{x:6,y:9},{x:8,y:8},{x:10,y:8},{x:12,y:9},{x:13,y:10},{x:14,y:11},{x:15,y:12},{x:15,y:8},{x:14,y:9},{x:13,y:10},{x:12,y:11},{x:10,y:12},{x:8,y:12},{x:6,y:11},{x:5,y:10}
  ],
  'Butterfly': [
    {x:10,y:5},{x:10,y:15},{x:9,y:14},{x:7,y:13},{x:5,y:10},{x:7,y:7},{x:9,y:6},{x:10,y:5},{x:11,y:6},{x:13,y:7},{x:15,y:10},{x:13,y:13},{x:11,y:14},{x:10,y:15}
  ],
  'Turtle': [
    {x:5,y:12},{x:4,y:12},{x:3,y:11},{x:3,y:10},{x:4,y:9},{x:6,y:8},{x:8,y:7},{x:10,y:7},{x:12,y:8},{x:14,y:9},{x:15,y:10},{x:15,y:11},{x:14,y:12},{x:13,y:12},{x:10,y:12},{x:9,y:13},{x:8,y:12},{x:5,y:12}
  ]
};

const MASTER_ANIMALS = [
  "Dog", "Cat", "Bird", "Elephant", "Fish", "Butterfly", "Turtle", "Lion", "Tiger", "Giraffe", "Zebra", "Monkey", "Kangaroo", "Panda", "Rabbit", "Fox", "Wolf", "Horse", "Donkey", "Cow", "Sheep", "Goat", "Pig", "Chicken", "Duck", "Swan", "Eagle", "Parrot", "Owl", "Penguin", "Whale", "Dolphin", "Shark", "Octopus", "Crab", "Lobster", "Shrimp", "Bee", "Ant", "Ladybug", "Dragonfly", "Scorpion", "Snake", "Lizard", "Frog", "Toad", "Deer", "Moose", "Bear", "Raccoon", "Squirrel", "Beaver", "Otter", "Seal", "Walrus", "Polar Bear", "Panda", "Koala", "Sloth", "Armadillo", "Anteater", "Hedgehog", "Porcupine", "Bat", "Flamingo", "Ostrich", "Hummingbird", "Peacock", "Turkey", "Quail", "Hawk", "Falcon", "Vulture", "Seagull", "Pelican", "Camel", "Llama", "Alpaca", "Grizzly Bear", "Black Bear", "Red Panda", "Cheetah", "Leopard", "Jaguar", "Cougar", "Lynx", "Bobcat", "Hyena", "Chimpanzee", "Gorilla", "Orangutan", "Lemur", "Meerkats", "Warthog", "Hippopotamus", "Rhinoceros", "Buffalo", "Ox", "Yak", "Mule", "Zebu", "Bison", "Elk", "Gazelle", "Impala", "Antelope", "Ibex", "Chamois", "Wolverine", "Badger", "Mongoose", "Ferret", "Weasel", "Mink", "Ermine", "Stoat", "Sable", "Martens", "Fisher", "Tamarin", "Marmoset", "Capuchin", "Spider Monkey", "Howler Monkey", "Macaque", "Baboon", "Mandrill", "Gibbon", "Bonobo", "Platypus", "Echidna", "Newt", "Salamander", "Axolotl", "Chameleon", "Iguana", "Gecko", "Komodo Dragon", "Monitor Lizard", "Alligator", "Crocodile", "Gharial", "Caiman", "Sea Turtle", "Snapping Turtle", "Tortoise", "Python", "Cobra", "Viper", "Adder", "Rattlesnake", "Anaconda", "Mamba", "Coral Snake", "Garter Snake", "Clownfish", "Goldfish", "Koi", "Betta", "Angelfish", "Guppy", "Swordtail", "Mollies", "Tetra", "Discus", "Oscars", "Cichlid", "Piranha", "Electric Eel", "Stingray", "Manta Ray", "Seahorse", "Starfish", "Sea Urchin", "Jellyfish", "Anemone", "Coral", "Sponge", "Clam", "Mussel", "Oyster", "Scallop", "Snail", "Slug", "Squid", "Cuttlefish", "Nautilus"
];

// Fill up to 500 with unique names
const LEVEL_LIST = [...MASTER_ANIMALS];
while (LEVEL_LIST.length < 500) {
    const variant = Math.floor(LEVEL_LIST.length / MASTER_ANIMALS.length);
    const prefix = variant === 1 ? "Exotic" : variant === 2 ? "Wild" : variant === 3 ? "Royal" : "Mystic";
    LEVEL_LIST.push(`${prefix} ${MASTER_ANIMALS[LEVEL_LIST.length % MASTER_ANIMALS.length]}`);
}

// --- Initialization ---

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [currentLevelIndex, setCurrentLevelIndex] = useState(() => {
    const saved = localStorage.getItem('arrow_maze_level');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [level, setLevel] = useState<Level>(() => {
    const savedIdx = localStorage.getItem('arrow_maze_level');
    const idx = savedIdx ? parseInt(savedIdx, 10) : 0;
    const name = LEVEL_LIST[idx] || LEVEL_LIST[0];
    return { id: String(idx), name: name, path: TEMPLATES[name] || [] };
  });

  useEffect(() => {
    localStorage.setItem('arrow_maze_level', currentLevelIndex.toString());
  }, [currentLevelIndex]);

  // Handle initial auto-generation if the first level has no template
  useEffect(() => {
    if (level.path.length === 0) {
      autoGenerateLevel(level.name, currentLevelIndex);
    }
  }, []);
  const [playerPosition, setPlayerPosition] = useState(0);
  const [lives, setLives] = useState(5);
  const [isEditor, setIsEditor] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'play' | 'edit'>('play');

  const nextLevel = () => {
    const nextIdx = currentLevelIndex + 1;
    if (nextIdx < LEVEL_LIST.length) {
      setCurrentLevelIndex(nextIdx);
      const nextName = LEVEL_LIST[nextIdx];
      
      // If template exists, use it. Otherwise, use empty path and let AI generate.
      if (TEMPLATES[nextName]) {
        setLevel({ id: String(nextIdx), name: nextName, path: TEMPLATES[nextName] });
        resetGame();
      } else {
        setLevel({ id: String(nextIdx), name: nextName, path: [] });
        resetGame();
        // Trigger auto-generate for the new level
        autoGenerateLevel(nextName, nextIdx);
      }
    } else {
      setMessage("You've completed all 500 levels! 🏆");
    }
  };

  const autoGenerateLevel = async (animalName: string, idx: number) => {
    setIsGenerating(true);
    setMessage(`AI is creating Level ${idx + 1}: ${animalName}...`);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Create a continuous path of coordinates for a simple maze shaped like a ${animalName}. 
        The grid is ${GRID_SIZE}x${GRID_SIZE} (0 to ${GRID_SIZE - 1}).
        Return ONLY a JSON array of objects like [{"x": 5, "y": 5}, {"x": 6, "y": 5}, ...].
        The points must be adjacent (no diagonals). The path should have between 25 and 60 points.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                x: { type: Type.INTEGER },
                y: { type: Type.INTEGER }
              },
              required: ["x", "y"]
            }
          }
        }
      });

      const newPath = JSON.parse(response.text || '[]');
      if (Array.isArray(newPath) && newPath.length > 0) {
        setLevel(prev => ({ ...prev, path: newPath }));
        setMessage(null);
      } else {
        setMessage('AI busy, try Refresh.');
      }
    } catch (error) {
      setMessage('Problem creating level.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Input handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isEditor) return;
      if (lives <= 0) return;
      
      let dir: Direction | null = null;
      if (e.key === 'ArrowUp') dir = 'UP';
      if (e.key === 'ArrowDown') dir = 'DOWN';
      if (e.key === 'ArrowLeft') dir = 'LEFT';
      if (e.key === 'ArrowRight') dir = 'RIGHT';

      if (dir) handleMove(dir);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playerPosition, level, lives, isEditor]);

  const handleMove = (dir: Direction) => {
    if (playerPosition >= level.path.length - 1) return;

    const current = level.path[playerPosition];
    const next = level.path[playerPosition + 1];

    let isValid = false;
    if (dir === 'UP' && next.y === current.y - 1 && next.x === current.x) isValid = true;
    if (dir === 'DOWN' && next.y === current.y + 1 && next.x === current.x) isValid = true;
    if (dir === 'LEFT' && next.x === current.x - 1 && next.y === current.y) isValid = true;
    if (dir === 'RIGHT' && next.x === current.x + 1 && next.y === current.y) isValid = true;

    if (isValid) {
      setPlayerPosition(prev => prev + 1);
      if (playerPosition + 1 === level.path.length - 1) {
        setMessage('Level Complete! 🎉');
      }
    } else {
      setLives(prev => Math.max(0, prev - 1));
      if (lives <= 1) {
        setMessage('Game Over! Try again.');
      }
    }
  };

  const handleGeneratePath = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setMessage('AI is thinking...');
    
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Create a continuous path of coordinates for a simple maze shaped like: ${prompt}. 
        The grid is ${GRID_SIZE}x${GRID_SIZE} (0 to ${GRID_SIZE - 1}).
        Return ONLY a JSON array of objects like [{"x": 2, "y": 2}, {"x": 3, "y": 2}, ...].
        The points must be adjacent (no diagonals). The path should have between 20 and 100 points as the grid is now larger.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                x: { type: Type.INTEGER },
                y: { type: Type.INTEGER }
              },
              required: ["x", "y"]
            }
          }
        }
      });

      const newPath = JSON.parse(response.text || '[]');
      if (Array.isArray(newPath) && newPath.length > 0) {
        setLevel({ ...level, path: newPath });
        setPlayerPosition(0);
        setLives(5);
        setMessage('AI Path Generated!');
      } else {
        setMessage('AI failed to generate a path. Try another prompt.');
      }
    } catch (error) {
      console.error(error);
      setMessage('Error generating path.');
    } finally {
      setIsGenerating(false);
    }
  };

  const resetGame = () => {
    setPlayerPosition(0);
    setLives(5);
    setMessage(null);
  };

  const handleDrawCell = (x: number, y: number) => {
    if (!isEditor) return;
    const lastPoint = level.path[level.path.length - 1];
    
    // Simple logic: if it's adjacent, add it.
    if (!lastPoint || (Math.abs(lastPoint.x - x) + Math.abs(lastPoint.y - y) === 1)) {
       // Check if cell already exists to prevent duplicates
       if (!level.path.some(p => p.x === x && p.y === y)) {
         setLevel(prev => ({ ...prev, path: [...prev.path, { x, y }] }));
       }
    } else if (level.path.length === 0) {
      setLevel(prev => ({ ...prev, path: [{ x, y }] }));
    }
  };

  const clearEditorPath = () => {
    setLevel(prev => ({ ...prev, path: [] }));
    resetGame();
  };

  const getArrowRotation = (p1: Point, p2: Point) => {
    if (p2.x > p1.x) return 90;
    if (p2.x < p1.x) return 270;
    if (p2.y > p1.y) return 180;
    if (p2.y < p1.y) return 0;
    return 0;
  };

  return (
    <div className="min-h-screen bg-[#F5E6CA] text-[#5D4037] font-sans p-4 md:p-8 flex flex-col items-center">
      {/* Header */}
      <header className="w-full max-w-6xl flex justify-between items-center mb-8 border-b-2 border-[#D2B48C]/30 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#5D4037] rounded-lg flex items-center justify-center text-[#F5E6CA] shadow-md">
            <ArrowRight size={24} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight uppercase">Arrow Puzzle: Pro</h1>
        </div>
        <div className="flex items-center gap-6">
           <div className="flex items-center gap-2 bg-white/40 px-4 py-1.5 rounded-full border border-[#D2B48C]/50">
             <span className="text-xs font-bold uppercase opacity-60">Level</span>
             <span className="text-sm font-bold text-[#E74C3C]">{currentLevelIndex + 1}</span>
           </div>
          <div className="w-10 h-10 rounded-full bg-[#D2B48C] flex items-center justify-center text-xs font-bold text-white shadow-sm border-2 border-white">RS</div>
        </div>
      </header>

      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-10 flex-1">
        {/* Game Preview Area */}
        <section className="flex flex-col gap-4">
          <div className="flex justify-between items-center px-2">
            <button className="flex items-center gap-2 text-sm font-bold hover:opacity-70 transition-opacity uppercase tracking-wider">
              <ChevronLeft size={16} /> Theme: {level.name}
            </button>
            <div className="flex gap-2">
              <button 
                onClick={() => { setViewMode('play'); setIsEditor(false); }}
                className={`p-2.5 rounded-xl border border-[#D2B48C] transition-all ${viewMode === 'play' ? 'bg-[#5D4037] text-white shadow-lg' : 'bg-white/50 hover:bg-white'}`}
              >
                <Play size={18} />
              </button>
              <button 
                onClick={() => { setViewMode('edit'); setIsEditor(true); }}
                className={`p-2.5 rounded-xl border border-[#D2B48C] transition-all ${viewMode === 'edit' ? 'bg-[#5D4037] text-white shadow-lg' : 'bg-white/50 hover:bg-white'}`}
              >
                <Plus size={18} />
              </button>
            </div>
          </div>

          <div className="bg-[#FFFEF0] rounded-2xl p-4 shadow-[0_10px_30px_-10px_rgba(93,64,55,0.2)] border-2 border-[#D2B48C] relative aspect-square w-full max-w-[520px] mx-auto overflow-hidden">
            {/* Lives Indicator */}
            <div className="absolute top-6 left-8 flex gap-1.5 z-10">
              {[...Array(5)].map((_, i) => (
                <Heart 
                  key={i} 
                  size={20} 
                  fill={i < lives ? "#3498DB" : "transparent"} 
                  className={i < lives ? "text-[#3498DB] filter drop-shadow-sm" : "text-[#D2B48C]/30"} 
                />
              ))}
            </div>

            {/* Grid */}
            <div 
              className="grid gap-0 bg-[#D2B48C]/20 w-full h-full rounded-lg relative overflow-hidden"
              style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)` }}
            >
              {[...Array(GRID_SIZE * GRID_SIZE)].map((_, i) => {
                const x = i % GRID_SIZE;
                const y = Math.floor(i / GRID_SIZE);
                const isPath = level.path.some(p => p.x === x && p.y === y);
                const pathIndex = level.path.findIndex(p => p.x === x && p.y === y);
                const isCurrent = playerPosition === pathIndex;
                
                let arrowDir = 0;
                if (pathIndex > -1 && pathIndex < level.path.length - 1) {
                  arrowDir = getArrowRotation(level.path[pathIndex], level.path[pathIndex + 1]);
                } else if (pathIndex === level.path.length - 1 && level.path.length > 1) {
                  arrowDir = getArrowRotation(level.path[pathIndex - 1], level.path[pathIndex]);
                }

                return (
                  <div 
                    key={i}
                    onClick={() => handleDrawCell(x, y)}
                    className={`relative w-full h-full border-[0.5px] border-[#D2B48C]/10 flex items-center justify-center transition-colors
                      ${isEditor ? 'cursor-crosshair hover:bg-[#5D4037]/5' : ''}
                    `}
                  >
                    {isPath && (
                      <motion.div 
                        initial={false}
                        animate={{ 
                          color: pathIndex < playerPosition ? '#3498DB' : '#E74C3C',
                          opacity: pathIndex <= playerPosition ? 1 : 0.2,
                          scale: isCurrent ? 0 : 1
                        }}
                        style={{ rotate: arrowDir }}
                        className="z-0"
                      >
                        <ArrowUp size={14} strokeWidth={4} />
                      </motion.div>
                    )}
                    {isCurrent && !isEditor && (
                      <motion.div 
                        layoutId="player"
                        className="absolute inset-0 z-20 flex items-center justify-center p-1"
                      >
                         <div className="w-full h-full bg-[#3498DB] rounded-sm shadow-[0_0_12px_rgba(52,152,219,0.5)] border-2 border-white" />
                      </motion.div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Completion UI Overlay */}
            <AnimatePresence>
              {message && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="absolute inset-0 z-30 flex items-center justify-center p-8 pointer-events-none"
                >
                  <div className="bg-[#5D4037] text-[#F5E6CA] border-4 border-white/20 px-10 py-8 rounded-3xl shadow-2xl text-center pointer-events-auto">
                    <h3 className="text-2xl font-black mb-6 tracking-tight">{message}</h3>
                    <div className="flex gap-4 justify-center">
                      <button 
                        onClick={resetGame}
                        className="bg-white/10 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-white/20 transition-colors uppercase text-sm border border-white/10"
                      >
                        Retry
                      </button>
                      {message.includes('Complete') && (
                        <button 
                          onClick={nextLevel}
                          className="bg-[#3498DB] text-white px-6 py-2.5 rounded-xl font-bold shadow-lg hover:bg-[#2980B9] transition-all uppercase text-sm"
                        >
                          Next Level
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="bg-white/40 border-2 border-[#D2B48C]/50 rounded-2xl p-6 flex flex-col items-center">
             <div className="grid grid-cols-3 gap-3 mb-6">
                <div />
                <button onClick={() => handleMove('UP')} className="w-14 h-14 bg-white rounded-xl flex items-center justify-center hover:bg-[#5D4037] hover:text-white shadow-[0_4px_0_#D2B48C] active:shadow-none active:translate-y-1 transition-all"><ArrowUp/></button>
                <div />
                <button onClick={() => handleMove('LEFT')} className="w-14 h-14 bg-white rounded-xl flex items-center justify-center hover:bg-[#5D4037] hover:text-white shadow-[0_4px_0_#D2B48C] active:shadow-none active:translate-y-1 transition-all"><ArrowLeft/></button>
                <button onClick={() => handleMove('DOWN')} className="w-14 h-14 bg-white rounded-xl flex items-center justify-center hover:bg-[#5D4037] hover:text-white shadow-[0_4px_0_#D2B48C] active:shadow-none active:translate-y-1 transition-all"><ArrowDown/></button>
                <button onClick={() => handleMove('RIGHT')} className="w-14 h-14 bg-white rounded-xl flex items-center justify-center hover:bg-[#5D4037] hover:text-white shadow-[0_4px_0_#D2B48C] active:shadow-none active:translate-y-1 transition-all"><ArrowRight/></button>
             </div>
             <div className="w-full flex justify-between text-[10px] font-black text-[#5D4037]/60 px-4 uppercase tracking-[0.2em]">
                <span>Health Points</span>
                <span>Attempts: {lives} / 5</span>
             </div>
          </div>
        </section>

        {/* Level Editor Panel */}
        <section className="bg-white border-2 border-[#D2B48C] rounded-3xl p-8 flex flex-col gap-8 shadow-sm overflow-hidden relative">
          <div className="absolute top-0 right-0 p-8 opacity-5">
             <ArrowRight size={200} strokeWidth={8} />
          </div>

          <div className="flex items-center justify-between relative z-10">
            <div>
              <h2 className="text-xl font-black uppercase tracking-tight">Studio Editor</h2>
              <p className="text-xs font-bold text-[#5D4037]/50">Design your own pro paths</p>
            </div>
            <button className="text-[#D2B48C] hover:text-[#5D4037] transition-colors">
              <Settings size={22} strokeWidth={2.5} />
            </button>
          </div>

          <div className="relative z-10">
            <label className="text-[10px] font-black uppercase tracking-widest text-[#5D4037]/50 mb-3 block">Level Blueprint:</label>
            <div className="relative">
              <select 
                value={level.name}
                onChange={(e) => {
                  const val = e.target.value;
                  if (TEMPLATES[val]) {
                     setLevel({ ...level, name: val, path: TEMPLATES[val] });
                     resetGame();
                  }
                }}
                className="w-full appearance-none bg-[#F5F2ED] border-2 border-[#D2B48C]/30 rounded-xl p-4 text-sm font-bold focus:ring-2 focus:ring-[#3498DB] focus:border-[#3498DB] outline-none transition-all"
              >
                {LEVEL_LIST.map(name => (
                  <option key={name} value={name}>{name} Structure</option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-40">
                <ArrowDown size={16} />
              </div>
            </div>
          </div>

          <div className="flex-1 flex flex-col min-h-0 relative z-10">
             <div className="bg-[#F5F2ED] rounded-2xl flex-1 mb-6 flex items-center justify-center relative p-6 border-2 border-dashed border-[#D2B48C]/40 group overflow-hidden">
                <div className="absolute inset-0 flex flex-col items-center justify-center opacity-10">
                    <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 4 }} className="w-48 h-48 text-[#5D4037]"><Info size="100%" /></motion.div>
                </div>
                
                {/* Editor Instructions */}
                <div className="grid grid-cols-2 gap-6 w-full text-center">
                    <div className="space-y-1">
                      <div className="w-10 h-10 bg-white rounded-xl mx-auto flex items-center justify-center shadow-sm text-[#3498DB] border border-[#D2B48C]/20"><Play size={16}/></div>
                      <p className="text-[9px] font-black uppercase opacity-60">Set Start</p>
                    </div>
                    <div className="space-y-1">
                      <div className="w-10 h-10 bg-white rounded-xl mx-auto flex items-center justify-center shadow-sm text-[#E74C3C] border border-[#D2B48C]/20"><ArrowRight size={16}/></div>
                      <p className="text-[9px] font-black uppercase opacity-60">Trace Path</p>
                    </div>
                </div>
             </div>

             <div className="space-y-6">
                <div className="bg-[#F5F2ED] p-5 rounded-2xl border-2 border-[#D2B48C]/20">
                  <label className="text-[10px] font-black uppercase tracking-widest text-[#5D4037]/50 mb-3 block">AI Path Synthesis:</label>
                  <textarea 
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="w-full bg-transparent border-none p-0 text-sm font-medium min-h-[80px] resize-none focus:ring-0 placeholder:text-[#5D4037]/20"
                    placeholder="Describe a geometric shape or object..."
                  />
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <button 
                    onClick={handleGeneratePath}
                    disabled={isGenerating}
                    className="w-full bg-[#3498DB] text-white py-4 rounded-2xl text-sm font-black shadow-[0_6px_0_#2980B9] hover:bg-[#2980B9] transition-all disabled:opacity-50 flex items-center justify-center gap-3 active:shadow-none active:translate-y-1"
                  >
                    {isGenerating ? <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}><RefreshCcw size={18}/></motion.div> : <Wand2 size={20} />}
                    {isGenerating ? 'Synthesizing...' : 'Generate with AI'}
                  </button>
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={clearEditorPath}
                      className="w-full bg-white text-[#E74C3C] py-3.5 rounded-2xl text-xs font-black border-2 border-[#E74C3C]/20 hover:bg-[#E74C3C]/5 transition-all uppercase tracking-wider"
                    >
                      Clear
                    </button>
                    <button 
                      onClick={() => { resetGame(); setViewMode('play'); }}
                      className="w-full bg-[#5D4037] text-[#F5E6CA] py-3.5 rounded-2xl text-xs font-black shadow-[0_6px_0_#3E2723] hover:bg-[#3E2723] transition-all uppercase tracking-wider active:shadow-none active:translate-y-1"
                    >
                      Deploy
                    </button>
                  </div>
                </div>
             </div>
          </div>
        </section>
      </main>
    </div>
  );
}
