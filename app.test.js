/**
 * Tests for app.js - Application Initialization Module
 */

// Mock the modules
global.Storage = {
  save: jest.fn(),
  load: jest.fn(),
  remove: jest.fn(),
  has: jest.fn()
};

global.Greeting = {
  init: jest.fn(),
  start: jest.fn(),
  stop: jest.fn()
};

global.Timer = {
  init: jest.fn(),
  start: jest.fn(),
  stop: jest.fn(),
  reset: jest.fn(),
  getState: jest.fn()
};

global.Tasks = {
  init: jest.fn()
};

global.Links = {
  init: jest.fn()
};

describe('App Module', () => {
  beforeEach(() => {
    // Reset DOM
    document.body.innerHTML = `
      <div class="container">
        <div id="greeting-container">
          <div class="time"></div>
          <div class="date"></div>
          <div class="greeting"></div>
        </div>
        <div id="timer-container">
          <div class="timer-display">25:00</div>
          <button class="timer-start">Start</button>
          <button class="timer-stop">Stop</button>
          <button class="timer-reset">Reset</button>
        </div>
        <div id="tasks-container">
          <input id="task-input" />
          <button id="task-add">Add</button>
          <div id="task-list"></div>
        </div>
        <div id="links-container">
          <input id="link-name-input" />
          <input id="link-url-input" />
          <button id="link-add">Add</button>
          <div id="link-list"></div>
        </div>
      </div>
    `;

    // Reset mocks
    jest.clearAllMocks();

    // Mock localStorage
    const localStorageMock = {
      getItem: jest.fn(),
      setItem: jest.fn(),
      removeItem: jest.fn(),
      clear: jest.fn()
    };
    global.localStorage = localStorageMock;
  });

  test('App module initializes all modules in correct order', () => {
    // Load app.js
    require('./app.js');

    // Verify all modules were initialized
    expect(Greeting.init).toHaveBeenCalledWith(document.querySelector('#greeting-container'));
    expect(Greeting.start).toHaveBeenCalled();
    expect(Timer.init).toHaveBeenCalledWith(document.querySelector('#timer-container'));
    expect(Tasks.init).toHaveBeenCalledWith(document.querySelector('#tasks-container'));
    expect(Links.init).toHaveBeenCalledWith(document.querySelector('#links-container'));
  });

  test('App displays warning when Local Storage is unavailable', () => {
    // Make localStorage throw an error
    global.localStorage.setItem = jest.fn(() => {
      throw new Error('QuotaExceededError');
    });

    // Load app.js
    require('./app.js');

    // Check if warning was displayed
    const warning = document.querySelector('.storage-warning');
    expect(warning).toBeTruthy();
    expect(warning.textContent).toContain('Local Storage is unavailable');
  });

  test('App sets up global error handlers', () => {
    const addEventListenerSpy = jest.spyOn(window, 'addEventListener');

    // Load app.js
    require('./app.js');

    // Verify error handlers were set up
    expect(addEventListenerSpy).toHaveBeenCalledWith('error', expect.any(Function));
    expect(addEventListenerSpy).toHaveBeenCalledWith('unhandledrejection', expect.any(Function));

    addEventListenerSpy.mockRestore();
  });
});
