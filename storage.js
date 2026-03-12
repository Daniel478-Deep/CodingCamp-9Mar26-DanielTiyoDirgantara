// Storage Module
// Provides unified interface for Local Storage operations

const Storage = (function() {
  // Check if Local Storage is available
  let isAvailable = false;
  
  try {
    const testKey = '__storage_test__';
    localStorage.setItem(testKey, 'test');
    localStorage.removeItem(testKey);
    isAvailable = true;
  } catch (e) {
    console.warn('Local Storage is not available. Data will not persist across sessions.', e);
    isAvailable = false;
  }
  
  /**
   * Save data to Local Storage with JSON serialization
   * @param {string} key - Storage key
   * @param {*} data - Data to save (will be JSON serialized)
   */
  function save(key, data) {
    if (!isAvailable) {
      console.warn('Local Storage unavailable. Cannot save data.');
      return;
    }
    
    try {
      const serialized = JSON.stringify(data);
      localStorage.setItem(key, serialized);
    } catch (e) {
      if (e.name === 'QuotaExceededError' || e.code === 22) {
        console.error('Local Storage quota exceeded. Cannot save data.', e);
      } else {
        console.error('Error saving to Local Storage:', e);
      }
    }
  }
  
  /**
   * Load data from Local Storage with JSON deserialization
   * @param {string} key - Storage key
   * @returns {*} Parsed data or null if key doesn't exist or parsing fails
   */
  function load(key) {
    if (!isAvailable) {
      return null;
    }
    
    try {
      const serialized = localStorage.getItem(key);
      if (serialized === null) {
        return null;
      }
      return JSON.parse(serialized);
    } catch (e) {
      console.error('Error loading from Local Storage or parsing JSON:', e);
      return null;
    }
  }
  
  /**
   * Remove data from Local Storage
   * @param {string} key - Storage key to remove
   */
  function remove(key) {
    if (!isAvailable) {
      return;
    }
    
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.error('Error removing from Local Storage:', e);
    }
  }
  
  /**
   * Check if a key exists in Local Storage
   * @param {string} key - Storage key to check
   * @returns {boolean} True if key exists, false otherwise
   */
  function has(key) {
    if (!isAvailable) {
      return false;
    }
    
    try {
      return localStorage.getItem(key) !== null;
    } catch (e) {
      console.error('Error checking Local Storage:', e);
      return false;
    }
  }
  
  // Public API
  return {
    save,
    load,
    remove,
    has
  };
})();

// Export for testing (ES modules)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Storage;
}
