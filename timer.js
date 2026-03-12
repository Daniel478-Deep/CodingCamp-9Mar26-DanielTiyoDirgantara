// Timer Module
// Implements 25-minute countdown timer

const INITIAL_MINUTES = 25;
const INITIAL_SECONDS = 0;
const TOTAL_INITIAL_SECONDS = INITIAL_MINUTES * 60;

let state = {
  minutes: INITIAL_MINUTES,
  seconds: INITIAL_SECONDS,
  isRunning: false,
  totalSeconds: TOTAL_INITIAL_SECONDS
};

let intervalId = null;
let containerElement = null;
let lastClickTime = 0;
const DEBOUNCE_MS = 300;

// Format time display as MM:SS
function formatTimeDisplay(minutes, seconds) {
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return `${mm}:${ss}`;
}

// Update the display element
function updateDisplay() {
  if (!containerElement) return;
  
  const displayElement = containerElement.querySelector('.timer-display');
  if (displayElement) {
    displayElement.textContent = formatTimeDisplay(state.minutes, state.seconds);
  }
}

// Countdown tick logic
function tick() {
  if (state.totalSeconds <= 0) {
    stop();
    return;
  }
  
  state.totalSeconds--;
  state.minutes = Math.floor(state.totalSeconds / 60);
  state.seconds = state.totalSeconds % 60;
  
  updateDisplay();
  
  // Stop automatically at 00:00
  if (state.totalSeconds === 0) {
    stop();
  }
}

// Debounce helper
function debounce(callback) {
  const now = Date.now();
  if (now - lastClickTime < DEBOUNCE_MS) {
    return false;
  }
  lastClickTime = now;
  callback();
  return true;
}

// Initialize the timer
function init(container) {
  containerElement = container;
  state = {
    minutes: INITIAL_MINUTES,
    seconds: INITIAL_SECONDS,
    isRunning: false,
    totalSeconds: TOTAL_INITIAL_SECONDS
  };
  
  updateDisplay();
  
  // Set up event listeners
  const startButton = containerElement.querySelector('.timer-start');
  const stopButton = containerElement.querySelector('.timer-stop');
  const resetButton = containerElement.querySelector('.timer-reset');
  
  if (startButton) {
    startButton.addEventListener('click', () => debounce(start));
  }
  
  if (stopButton) {
    stopButton.addEventListener('click', () => debounce(stop));
  }
  
  if (resetButton) {
    resetButton.addEventListener('click', () => debounce(reset));
  }
}

// Start the countdown
function start() {
  if (state.isRunning) return;
  
  state.isRunning = true;
  
  // Clear any existing interval
  if (intervalId !== null) {
    clearInterval(intervalId);
  }
  
  // Set up 1-second interval
  intervalId = setInterval(tick, 1000);
}

// Stop/pause the countdown
function stop() {
  if (!state.isRunning) return;
  
  state.isRunning = false;
  
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

// Reset to 25 minutes
function reset() {
  // Stop if running
  if (state.isRunning) {
    stop();
  }
  
  // Reset state
  state.minutes = INITIAL_MINUTES;
  state.seconds = INITIAL_SECONDS;
  state.totalSeconds = TOTAL_INITIAL_SECONDS;
  state.isRunning = false;
  
  updateDisplay();
}

// Get current state
function getState() {
  return {
    minutes: state.minutes,
    seconds: state.seconds,
    isRunning: state.isRunning
  };
}

const Timer = {
  init,
  start,
  stop,
  reset,
  getState
};

// Export for browser (global namespace)
if (typeof window !== 'undefined') {
  window.Timer = Timer;
}

// Export for testing (ES modules)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    Timer,
    init,
    start,
    stop,
    reset,
    getState,
    formatTimeDisplay
  };
}
