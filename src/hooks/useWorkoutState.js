import { useState, useEffect } from 'react';

const INITIAL_STATE = {
  currentWorkoutNumber: 0,
  speed: 8.0,
  duration: 180,
  incline: 0,
  lastWorkoutDate: null,
  history: []
};

const getTodayStr = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export function useWorkoutState() {
  const [workoutState, setWorkoutState] = useState(() => {
    try {
      const saved = localStorage.getItem('workout_state');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error("Failed to load state", e);
    }
    return INITIAL_STATE;
  });

  // Calculate next workout preview without applying it yet
  const getNextWorkout = (currentState) => {
    let { currentWorkoutNumber, speed, duration, incline } = currentState;
    currentWorkoutNumber += 1;
    
    // Day 1 is the baseline (8.0, 180, 0), increments start on Day 2.
    if (currentWorkoutNumber > 1) {
      const cycleDay = ((currentWorkoutNumber - 2) % 5) + 1;
      
      // JS floats can be weird, so we do Math.round(x * 10) / 10
      if (cycleDay === 1 || cycleDay === 4) {
        speed = Math.round((speed + 0.1) * 10) / 10;
      } else if (cycleDay === 2 || cycleDay === 5) {
        duration += 10;
      } else if (cycleDay === 3) {
        incline += 1;
      }
    }
    
    return { currentWorkoutNumber, speed, duration, incline };
  };

  const advanceWorkout = () => {
    const today = getTodayStr();
    
    if (workoutState.lastWorkoutDate === today) {
       alert("You already logged a workout for today! Rest up, or undo if it was a mistake.");
       return false;
    }

    const nextState = getNextWorkout(workoutState);
    const newState = {
      ...nextState,
      lastWorkoutDate: today,
      // Keep a history for undo
      history: [...(workoutState.history || []), workoutState]
    };
    
    setWorkoutState(newState);
    try {
      localStorage.setItem('workout_state', JSON.stringify(newState));
    } catch (e) {
      console.error("Failed to save state", e);
    }
    return true;
  };

  const undoWorkout = () => {
    if (!workoutState.history || workoutState.history.length === 0) {
      alert("No previous workout to undo.");
      return;
    }
    const history = [...workoutState.history];
    const previousState = history.pop(); // get the last state
    
    const newState = {
      ...previousState,
      history
    };
    
    setWorkoutState(newState);
    try {
      localStorage.setItem('workout_state', JSON.stringify(newState));
    } catch (e) {
      console.error("Failed to save state", e);
    }
  };
  
  const isWorkoutDoneToday = () => {
      const today = getTodayStr();
      return workoutState.lastWorkoutDate === today;
  };

  return { 
      workoutState, 
      advanceWorkout, 
      undoWorkout, 
      getNextWorkout,
      isWorkoutDoneToday
  };
}
