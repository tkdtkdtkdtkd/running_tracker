import { useState, useEffect } from 'react';

const INITIAL_STATE = {
  currentWorkoutNumber: 0,
  speed: 8.0,
  duration: 180,
  incline: 0,
  lastWorkoutDate: null,
  history: []
};

export function useWorkoutState() {
  const [workoutState, setWorkoutState] = useState(() => {
    const saved = localStorage.getItem('workout_state');
    if (saved) {
      return JSON.parse(saved);
    }
    return INITIAL_STATE;
  });

  // Calculate next workout preview without applying it yet
  const getNextWorkout = (currentState) => {
    let { currentWorkoutNumber, speed, duration, incline } = currentState;
    currentWorkoutNumber += 1;
    const cycleDay = ((currentWorkoutNumber - 1) % 5) + 1;
    
    // JS floats can be weird, so we do Math.round(x * 10) / 10
    if (cycleDay === 1 || cycleDay === 4) {
      speed = Math.round((speed + 0.1) * 10) / 10;
    } else if (cycleDay === 2 || cycleDay === 5) {
      duration += 10;
    } else if (cycleDay === 3) {
      incline += 1;
    }
    
    return { currentWorkoutNumber, speed, duration, incline };
  };

  const advanceWorkout = () => {
    const today = new Date().toISOString().split('T')[0];
    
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
    localStorage.setItem('workout_state', JSON.stringify(newState));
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
    localStorage.setItem('workout_state', JSON.stringify(newState));
  };
  
  const isWorkoutDoneToday = () => {
      const today = new Date().toISOString().split('T')[0];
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
