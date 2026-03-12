// Timer Module Tests
import { describe, test, expect, beforeEach, afterEach } from '@jest/globals';
import * as fc from 'fast-check';
import { init, start, stop, reset, getState, formatTimeDisplay } from './timer.js';

describe('Timer Module', () => {
  let container;
  
  beforeEach(() => {
    // Create a mock container with required elements
    container = document.createElement('div');
    container.innerHTML = `
      <div class="timer-display">25:00</div>
      <button class="timer-start">Start</button>
      <button class="timer-stop">Stop</button>
      <button class="timer-reset">Reset</button>
    `;
    document.body.appendChild(container);
    
    // Initialize the timer
    init(container);
  });
  
  afterEach(() => {
    // Clean up
    stop();
    document.body.removeChild(container);
  });
  
  // Property 4: Timer Start State Transition
  // **Validates: Requirements 3.2**
  test('Property 4: Timer Start State Transition - start sets running status to true', () => {
    fc.assert(
      fc.property(
        fc.record({
          minutes: fc.integer({ min: 0, max: 25 }),
          seconds: fc.integer({ min: 0, max: 59 })
        }),
        (initialState) => {
          // Reset to a known state first
          reset();
          
          // Get state before start
          const stateBefore = getState();
          expect(stateBefore.isRunning).toBe(false);
          
          // Start the timer
          start();
          
          // Get state after start
          const stateAfter = getState();
          
          // Running status should be true
          expect(stateAfter.isRunning).toBe(true);
          
          // Clean up
          stop();
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
  
  // Property 5: Timer Stop State Transition
  // **Validates: Requirements 3.5**
  test('Property 5: Timer Stop State Transition - stop sets running status to false', () => {
    fc.assert(
      fc.property(
        fc.record({
          minutes: fc.integer({ min: 0, max: 25 }),
          seconds: fc.integer({ min: 0, max: 59 })
        }),
        (initialState) => {
          // Reset and start the timer
          reset();
          start();
          
          // Verify it's running
          const stateBefore = getState();
          expect(stateBefore.isRunning).toBe(true);
          
          // Stop the timer
          stop();
          
          // Get state after stop
          const stateAfter = getState();
          
          // Running status should be false
          expect(stateAfter.isRunning).toBe(false);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
  
  // Property 6: Timer Reset Restores Initial State
  // **Validates: Requirements 3.6**
  test('Property 6: Timer Reset Restores Initial State - reset returns to 25:00 and not running', () => {
    fc.assert(
      fc.property(
        fc.record({
          shouldStart: fc.boolean(),
          waitTicks: fc.integer({ min: 0, max: 5 })
        }),
        async (testCase) => {
          // Reset to initial state
          reset();
          
          // Optionally start and let some time pass
          if (testCase.shouldStart) {
            start();
            // Let it run briefly (simulate some ticks)
            await new Promise(resolve => setTimeout(resolve, 100));
          }
          
          // Now reset
          reset();
          
          // Get state after reset
          const stateAfter = getState();
          
          // Should be back to 25 minutes (1500 seconds)
          expect(stateAfter.minutes).toBe(25);
          expect(stateAfter.seconds).toBe(0);
          
          // Should not be running
          expect(stateAfter.isRunning).toBe(false);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
  
  // Unit test: formatTimeDisplay produces MM:SS format
  test('formatTimeDisplay produces correct MM:SS format', () => {
    expect(formatTimeDisplay(25, 0)).toBe('25:00');
    expect(formatTimeDisplay(0, 0)).toBe('00:00');
    expect(formatTimeDisplay(5, 30)).toBe('05:30');
    expect(formatTimeDisplay(10, 5)).toBe('10:05');
  });
  
  // Unit test: Timer initializes with 25 minutes
  test('Timer initializes with 25 minutes', () => {
    const state = getState();
    expect(state.minutes).toBe(25);
    expect(state.seconds).toBe(0);
    expect(state.isRunning).toBe(false);
  });
});
