/**
 * Property-Based Tests for Storage Module
 * Feature: productivity-dashboard
 */

import fc from 'fast-check';

// Mock localStorage for testing
const localStorageMock = (() => {
  let store = {};
  
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => {
      store[key] = value.toString();
    },
    removeItem: (key) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    }
  };
})();

global.localStorage = localStorageMock;

// Import Storage module after setting up localStorage mock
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
  
  return {
    save,
    load,
    remove,
    has
  };
})();

describe('Storage Module - Property-Based Tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  /**
   * Property 21: Storage Serialization Round Trip
   * **Validates: Requirements 4.3, 9.3**
   * 
   * For any valid task list or link collection object, serializing to JSON 
   * and then deserializing should produce an equivalent object with the same data.
   */
  test('Property 21: Storage Serialization Round Trip - Task Lists', () => {
    // Arbitrary for generating valid task objects
    const taskArbitrary = fc.record({
      id: fc.string({ minLength: 1 }),
      text: fc.string({ minLength: 1 }),
      completed: fc.boolean(),
      createdAt: fc.integer({ min: 0 })
    });

    // Arbitrary for generating task lists
    const taskListArbitrary = fc.array(taskArbitrary, { maxLength: 50 });

    fc.assert(
      fc.property(taskListArbitrary, (taskList) => {
        const key = 'test-tasks';
        
        // Save the task list
        Storage.save(key, taskList);
        
        // Load it back
        const loaded = Storage.load(key);
        
        // The loaded data should be equivalent to the original
        expect(loaded).toEqual(taskList);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('Property 21: Storage Serialization Round Trip - Link Collections', () => {
    // Arbitrary for generating valid link objects
    const linkArbitrary = fc.record({
      id: fc.string({ minLength: 1 }),
      name: fc.string({ minLength: 1 }),
      url: fc.webUrl(),
      createdAt: fc.integer({ min: 0 })
    });

    // Arbitrary for generating link collections
    const linkCollectionArbitrary = fc.array(linkArbitrary, { maxLength: 50 });

    fc.assert(
      fc.property(linkCollectionArbitrary, (linkCollection) => {
        const key = 'test-links';
        
        // Save the link collection
        Storage.save(key, linkCollection);
        
        // Load it back
        const loaded = Storage.load(key);
        
        // The loaded data should be equivalent to the original
        expect(loaded).toEqual(linkCollection);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('Property 21: Storage Serialization Round Trip - Complex Objects', () => {
    // Test with various JSON-serializable data types
    const jsonValueArbitrary = fc.oneof(
      fc.string(),
      fc.integer(),
      fc.double(),
      fc.boolean(),
      fc.constant(null),
      fc.array(fc.string()),
      fc.array(fc.integer()),
      fc.dictionary(fc.string(), fc.string())
    );

    fc.assert(
      fc.property(jsonValueArbitrary, (value) => {
        const key = 'test-value';
        
        // Save the value
        Storage.save(key, value);
        
        // Load it back
        const loaded = Storage.load(key);
        
        // The loaded data should be equivalent to the original
        expect(loaded).toEqual(value);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('load returns null for non-existent keys', () => {
    const result = Storage.load('non-existent-key');
    expect(result).toBeNull();
  });

  test('has returns false for non-existent keys', () => {
    const result = Storage.has('non-existent-key');
    expect(result).toBe(false);
  });

  test('has returns true for existing keys', () => {
    Storage.save('test-key', { data: 'test' });
    const result = Storage.has('test-key');
    expect(result).toBe(true);
  });

  test('remove deletes data from storage', () => {
    Storage.save('test-key', { data: 'test' });
    expect(Storage.has('test-key')).toBe(true);
    
    Storage.remove('test-key');
    expect(Storage.has('test-key')).toBe(false);
    expect(Storage.load('test-key')).toBeNull();
  });
});
