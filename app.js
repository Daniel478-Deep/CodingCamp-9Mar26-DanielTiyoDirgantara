// Application Module
// Initializes all modules and coordinates application startup

const App = (function() {
  let storageAvailable = true;
  let initializationStatus = {
    storage: false,
    greeting: false,
    timer: false,
    tasks: false,
    links: false
  };

  /**
   * Check if Local Storage is available
   * @returns {boolean} True if Local Storage is available
   */
  function checkStorageAvailability() {
    try {
      const testKey = '__app_storage_test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      console.warn('Local Storage is not available. Data will not persist across sessions.', e);
      return false;
    }
  }

  /**
   * Verify data flow between modules and Local Storage
   * @returns {boolean} True if data flow is working correctly
   */
  function verifyDataFlow() {
    try {
      // Test Storage module
      const testKey = '__data_flow_test__';
      const testData = { test: 'value', timestamp: Date.now() };
      
      if (typeof Storage !== 'undefined') {
        Storage.save(testKey, testData);
        const loaded = Storage.load(testKey);
        const dataFlowWorks = loaded && loaded.test === testData.test;
        Storage.remove(testKey);
        
        if (!dataFlowWorks) {
          console.error('Data flow verification failed: Storage save/load not working correctly');
          return false;
        }
      }
      
      return true;
    } catch (e) {
      console.error('Error verifying data flow:', e);
      return false;
    }
  }

  /**
   * Initialize all modules in correct order
   */
  function initializeModules() {
    const startTime = performance.now();
    
    // Check storage availability first
    storageAvailable = checkStorageAvailability();
    initializationStatus.storage = storageAvailable;
    
    if (!storageAvailable) {
      // Display warning to user
      displayStorageWarning();
    } else {
      // Verify data flow if storage is available
      const dataFlowOk = verifyDataFlow();
      if (!dataFlowOk) {
        console.warn('Data flow verification failed, but continuing initialization');
      }
    }

    // Initialize greeting module
    try {
      const greetingContainer = document.querySelector('#greeting-container');
      if (greetingContainer && typeof Greeting !== 'undefined') {
        Greeting.init(greetingContainer);
        Greeting.start();
        initializationStatus.greeting = true;
        console.log('✓ Greeting module initialized successfully');
      } else {
        console.error('✗ Greeting container not found or Greeting module not loaded');
      }
    } catch (e) {
      console.error('✗ Error initializing greeting module:', e);
    }

    // Initialize timer module
    try {
      const timerContainer = document.querySelector('#timer-container');
      if (timerContainer && typeof Timer !== 'undefined') {
        Timer.init(timerContainer);
        initializationStatus.timer = true;
        console.log('✓ Timer module initialized successfully');
      } else {
        console.error('✗ Timer container not found or Timer module not loaded');
      }
    } catch (e) {
      console.error('✗ Error initializing timer module:', e);
    }

    // Initialize tasks module
    try {
      const tasksContainer = document.querySelector('#tasks-container');
      if (tasksContainer && typeof Tasks !== 'undefined') {
        Tasks.init(tasksContainer);
        initializationStatus.tasks = true;
        console.log('✓ Tasks module initialized successfully');
      } else {
        console.error('✗ Tasks container not found or Tasks module not loaded');
      }
    } catch (e) {
      console.error('✗ Error initializing tasks module:', e);
    }

    // Initialize links module
    try {
      const linksContainer = document.querySelector('#links-container');
      if (linksContainer && typeof Links !== 'undefined') {
        Links.init(linksContainer);
        initializationStatus.links = true;
        console.log('✓ Links module initialized successfully');
      } else {
        console.error('✗ Links container not found or Links module not loaded');
      }
    } catch (e) {
      console.error('✗ Error initializing links module:', e);
    }
    
    const endTime = performance.now();
    const initTime = endTime - startTime;
    
    // Log initialization summary
    console.log('\n=== Application Initialization Summary ===');
    console.log(`Total initialization time: ${initTime.toFixed(2)}ms`);
    console.log('Module Status:');
    console.log(`  Storage: ${initializationStatus.storage ? '✓' : '✗'}`);
    console.log(`  Greeting: ${initializationStatus.greeting ? '✓' : '✗'}`);
    console.log(`  Timer: ${initializationStatus.timer ? '✓' : '✗'}`);
    console.log(`  Tasks: ${initializationStatus.tasks ? '✓' : '✗'}`);
    console.log(`  Links: ${initializationStatus.links ? '✓' : '✗'}`);
    
    const allInitialized = Object.values(initializationStatus).every(status => status);
    if (allInitialized) {
      console.log('\n✓ All modules initialized successfully!');
    } else {
      console.warn('\n⚠ Some modules failed to initialize. Check errors above.');
    }
  }

  /**
   * Display warning message when Local Storage is unavailable
   */
  function displayStorageWarning() {
    const warningDiv = document.createElement('div');
    warningDiv.className = 'storage-warning';
    warningDiv.textContent = 'Warning: Local Storage is unavailable. Your data will not be saved across sessions.';
    warningDiv.style.cssText = 'background-color: #fff3cd; color: #856404; padding: 12px; margin: 10px; border: 1px solid #ffeaa7; border-radius: 4px; text-align: center;';
    
    const container = document.querySelector('.container');
    if (container && container.firstChild) {
      container.insertBefore(warningDiv, container.firstChild);
    } else if (container) {
      container.appendChild(warningDiv);
    }
  }

  /**
   * Set up global error handlers
   */
  function setupErrorHandlers() {
    // Global error handler
    window.addEventListener('error', (event) => {
      console.error('Global error caught:', {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        error: event.error
      });
      // Don't prevent default to allow browser error handling
    });

    // Unhandled promise rejection handler
    window.addEventListener('unhandledrejection', (event) => {
      console.error('Unhandled promise rejection:', {
        reason: event.reason,
        promise: event.promise
      });
      // Prevent default to avoid console spam
      event.preventDefault();
    });
  }

  /**
   * Get initialization status
   * @returns {Object} Status of all modules
   */
  function getStatus() {
    return {
      storageAvailable,
      modules: { ...initializationStatus }
    };
  }

  /**
   * Initialize the entire application
   */
  function init() {
    // Set up global error handlers first
    setupErrorHandlers();

    // Wait for DOM content to be fully loaded
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initializeModules);
    } else {
      // DOM is already loaded
      initializeModules();
    }
  }

  // Public API
  return {
    init,
    getStatus
  };
})();

// Start the application
App.init();

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = App;
}

/* =========================================================================
   FITUR BARU MULAI DI SINI (Ditambahkan tanpa mengganggu App utama di atas)
   ========================================================================= */
document.addEventListener('DOMContentLoaded', () => {
    // 1. LIGHT/DARK MODE
    const themeBtn = document.getElementById('theme-toggle');
    const isDarkMode = localStorage.getItem('appDarkMode') === 'true';
    
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        themeBtn.textContent = '☀️ Light Mode';
    }

    themeBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const darkActive = document.body.classList.contains('dark-mode');
        localStorage.setItem('appDarkMode', darkActive);
        themeBtn.textContent = darkActive ? '☀️ Light Mode' : '🌙 Dark Mode';
    });

    // 2. CUSTOM NAME DI GREETING
    const nameInput = document.getElementById('user-name-input');
    const saveNameBtn = document.getElementById('save-name-btn');
    const greetingMessage = document.getElementById('greeting-message');
    const savedName = localStorage.getItem('appUserName');

    if (savedName) {
        nameInput.value = savedName;
        // Jeda sebentar untuk memastikan file greeting.js aslimu sudah selesai me-*render* teks bawaannya
        setTimeout(() => {
            if (greetingMessage) greetingMessage.innerHTML += ` <span style="color:#3498db;">${savedName}</span>!`;
        }, 300);
    }

    saveNameBtn.addEventListener('click', () => {
        const newName = nameInput.value.trim();
        if (newName) {
            localStorage.setItem('appUserName', newName);
            alert(`Nama disimpan sebagai: ${newName}. Refresh halaman untuk melihat perubahan!`);
            location.reload(); // Refresh halaman agar greeting.js menangkap perubahan secara konsisten
        }
    });

    // 3. UBAH WAKTU POMODORO
    const pomoTimeInput = document.getElementById('pomo-time-input');
    const saveTimeBtn = document.getElementById('save-time-btn');
    const timerDisplay = document.getElementById('timer-display');
    const savedTime = localStorage.getItem('appPomoTime');

    if (savedTime) {
        pomoTimeInput.value = savedTime;
        // Hanya manipulasi jika modul timer belum berjalan / tampilan masih default 25:00
        setTimeout(() => {
            if(timerDisplay && timerDisplay.textContent === '25:00') {
               timerDisplay.textContent = `${String(savedTime).padStart(2, '0')}:00`;
            }
        }, 300);
    }

    saveTimeBtn.addEventListener('click', () => {
        const newTime = pomoTimeInput.value;
        if (newTime > 0) {
            localStorage.setItem('appPomoTime', newTime);
            // Paksa mengubah display
            if(timerDisplay) timerDisplay.textContent = `${String(newTime).padStart(2, '0')}:00`;
            alert('Waktu baru disetel! Jika ini tidak memperbarui logika di file timer.js aslimu, pastikan timer.js dibuat untuk membaca localStorage "appPomoTime".');
        }
    });
});