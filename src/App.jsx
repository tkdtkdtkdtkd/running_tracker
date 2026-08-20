import { useState, useEffect } from 'react';
import { Play, RotateCcw, CheckCircle2, Clock, Activity, Zap, Pause, Square } from 'lucide-react';
import { useWorkoutState } from './hooks/useWorkoutState';

const playBeep = () => {
  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
  oscillator.frequency.setValueAtTime(1108.73, audioCtx.currentTime + 0.2); // C#6
  
  gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
  gainNode.gain.linearRampToValueAtTime(1, audioCtx.currentTime + 0.05);
  gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.5);
  
  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  
  oscillator.start();
  oscillator.stop(audioCtx.currentTime + 0.5);
};

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function App() {
  const { workoutState, advanceWorkout, undoWorkout, getNextWorkout, isWorkoutDoneToday } = useWorkoutState();
  const [timerState, setTimerState] = useState('IDLE'); // 'IDLE', 'RUNNING', 'PAUSED'
  const [timeLeft, setTimeLeft] = useState(0);

  const doneToday = isWorkoutDoneToday();
  const nextWorkout = getNextWorkout(workoutState);
  
  const displayState = doneToday || timerState !== 'IDLE' ? workoutState : nextWorkout;
  const isStarted = workoutState.currentWorkoutNumber > 0;

  useEffect(() => {
    let interval = null;
    if (timerState === 'RUNNING' && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timerState === 'RUNNING' && timeLeft === 0) {
      setTimerState('IDLE');
      // Play 3 beeps
      playBeep();
      setTimeout(playBeep, 600);
      setTimeout(playBeep, 1200);
    }
    return () => clearInterval(interval);
  }, [timerState, timeLeft]);

  const handleStartWorkout = () => {
    if (!doneToday) {
      const success = advanceWorkout();
      if (success) {
        setTimeLeft(nextWorkout.duration);
        setTimerState('RUNNING');
      }
    } else {
        // Just start the timer if already advanced but they want to restart the timer
        setTimeLeft(workoutState.duration);
        setTimerState('RUNNING');
    }
  };

  const handlePauseResume = () => {
    if (timerState === 'RUNNING') {
      setTimerState('PAUSED');
    } else if (timerState === 'PAUSED') {
      setTimerState('RUNNING');
    }
  };

  const handleStopTimer = () => {
    setTimerState('IDLE');
    setTimeLeft(0);
  };

  const cycleDay = workoutState.currentWorkoutNumber > 0 
    ? ((displayState.currentWorkoutNumber - 1) % 5) + 1 
    : 1;

  const cycleName = ["Speed", "Duration", "Incline", "Speed", "Duration"][cycleDay - 1];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-teal-500/30 p-6 overflow-hidden relative">
        {/* Background glow effects */}
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-teal-500/20 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-indigo-500/20 rounded-full blur-[100px] pointer-events-none"></div>

      <header className="flex justify-between items-center py-4 mb-8 relative z-10">
        <div>
            <h1 className="text-2xl font-black tracking-tighter bg-gradient-to-br from-teal-400 to-indigo-400 text-transparent bg-clip-text">Tracker</h1>
            {isStarted && (
                <p className="text-slate-400 text-sm font-medium tracking-wide uppercase mt-1">
                    Day {displayState.currentWorkoutNumber} &bull; {cycleName} Focus
                </p>
            )}
        </div>
        
        {workoutState.history.length > 0 && timerState === 'IDLE' && (
          <button 
            onClick={undoWorkout}
            className="p-3 bg-slate-900 border border-slate-800 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 hover:border-slate-700 transition-all active:scale-95 shadow-xl"
            aria-label="Undo last workout"
          >
            <RotateCcw size={20} />
          </button>
        )}
      </header>

      <main className="flex-1 flex flex-col justify-center relative z-10 w-full max-w-md mx-auto">
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 p-8 rounded-[2rem] shadow-2xl mb-8 relative overflow-hidden">
            
          {/* subtle inner glow */}
          <div className="absolute inset-0 bg-gradient-to-b from-teal-500/5 to-transparent pointer-events-none"></div>

          <div className="grid grid-cols-2 gap-6 relative z-10">
            <div className="flex flex-col items-center justify-center p-4 bg-slate-950/50 rounded-2xl border border-slate-800/50">
              <Zap className="text-teal-400 mb-2" size={24} />
              <div className="text-4xl font-black text-white tracking-tight">{displayState.speed.toFixed(1)}</div>
              <div className="text-xs text-slate-400 font-medium tracking-widest uppercase mt-1">km/h</div>
            </div>
            
            <div className="flex flex-col items-center justify-center p-4 bg-slate-950/50 rounded-2xl border border-slate-800/50">
              <Activity className="text-indigo-400 mb-2" size={24} />
              <div className="text-4xl font-black text-white tracking-tight">{displayState.incline}%</div>
              <div className="text-xs text-slate-400 font-medium tracking-widest uppercase mt-1">Incline</div>
            </div>

            <div className="col-span-2 flex flex-col items-center justify-center p-6 bg-slate-950/50 rounded-2xl border border-slate-800/50">
              <Clock className={`mb-3 ${timerState === 'PAUSED' ? 'text-amber-500 animate-pulse' : 'text-blue-400'}`} size={28} />
              <div className={`text-6xl font-black tracking-tighter tabular-nums drop-shadow-lg ${timerState === 'PAUSED' ? 'text-amber-500/80' : 'text-white'}`}>
                {timerState !== 'IDLE' ? formatTime(timeLeft) : formatTime(displayState.duration)}
              </div>
              <div className="text-xs text-slate-400 font-medium tracking-widest uppercase mt-2">Duration</div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {timerState === 'IDLE' ? (
            <button 
              onClick={handleStartWorkout}
              disabled={doneToday}
              className={`w-full py-5 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all active:scale-95 shadow-xl ${
                doneToday 
                ? 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                : 'bg-gradient-to-r from-teal-500 to-indigo-600 text-white hover:from-teal-400 hover:to-indigo-500'
              }`}
            >
              {doneToday ? (
                <>
                  <CheckCircle2 size={24} className="text-teal-500" />
                  Workout Complete Today
                </>
              ) : (
                <>
                  <Play size={24} fill="currentColor" />
                  {isStarted ? "Start Today's Workout" : "Start Day 1"}
                </>
              )}
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={handlePauseResume}
                className={`py-5 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all active:scale-95 shadow-xl ${
                  timerState === 'PAUSED' 
                    ? 'bg-teal-500 text-white hover:bg-teal-400' 
                    : 'bg-amber-500/20 text-amber-500 border border-amber-500/30 hover:bg-amber-500/30'
                }`}
              >
                 {timerState === 'PAUSED' ? (
                   <><Play size={20} fill="currentColor" /> Resume</>
                 ) : (
                   <><Pause size={20} fill="currentColor" /> Pause</>
                 )}
              </button>
              <button 
                onClick={handleStopTimer}
                className="py-5 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500/20 transition-all active:scale-95 shadow-xl"
              >
                 <Square size={20} fill="currentColor" /> Stop
              </button>
            </div>
          )}

          {doneToday && timerState === 'IDLE' && (
              <button 
                onClick={handleStartWorkout}
                className="w-full py-4 rounded-2xl font-semibold text-slate-300 flex items-center justify-center gap-2 bg-slate-800/50 border border-slate-700 hover:bg-slate-800 transition-all active:scale-95"
              >
                  Restart Timer
              </button>
          )}
        </div>
      </main>
    </div>
  );
}
