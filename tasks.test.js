// Tasks Module Tests
import { describe, test, expect, beforeEach } from '@jest/globals';
import * as fc from 'fast-check';
import { addTask, editTask, toggleTask, deleteTask, getTasks, validateTaskText, createTaskElement } from './tasks.js';

// Mock Storage module
global.Storage = {
  data: {},
  save(key, value) {
    this.data[key] = JSON.parse(JSON.stringify(value));
  },
  load(key) {
    return this.data[key] ? JSON.parse(JSON.stringify(this.data[key])) : null;
  },
  remove(key) {
    delete this.data[key];
  },
  has(key) {
    return key in this.data;
  }
};

// Clear storage before each test
beforeEach(() => {
  global.Storage.data = {};
});

// Arbitraries for property-based testing
const validTaskTextArbitrary = () => 
  fc.string({ minLength: 1 }).filter(s => s.trim().length > 0);

const whitespaceStringArbitrary = () =>
  fc.oneof(
    fc.constant(''),
    fc.constant('   '),
    fc.constant('\t'),
    fc.constant('\n'),
    fc.constant('  \t\n  ')
  );

describe('Tasks Module', () => {
  // Property 7: Valid Task Addition Increases List Length
  // **Validates: Requirements 4.2**
  test('Property 7: Valid Task Addition Increases List Length', () => {
    fc.assert(
      fc.property(
        validTaskTextArbitrary(),
        (taskText) => {
          const initialLength = getTasks().length;
          const result = addTask(taskText);
          const newLength = getTasks().length;
          
          expect(result).not.toBeNull();
          expect(newLength).toBe(initialLength + 1);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  // Property 8: Task Operations Persist to Storage
  // **Validates: Requirements 4.3, 5.4, 6.4, 7.3**
  test('Property 8: Task Operations Persist to Storage - add operation', () => {
    fc.assert(
      fc.property(
        validTaskTextArbitrary(),
        (taskText) => {
          const task = addTask(taskText);
          const storedTasks = global.Storage.load('tasks');
          
          expect(storedTasks).not.toBeNull();
          expect(storedTasks.some(t => t.id === task.id && t.text === taskText.trim())).toBe(true);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 8: Task Operations Persist to Storage - edit operation', () => {
    fc.assert(
      fc.property(
        validTaskTextArbitrary(),
        validTaskTextArbitrary(),
        (initialText, newText) => {
          const task = addTask(initialText);
          const success = editTask(task.id, newText);
          const storedTasks = global.Storage.load('tasks');
          
          expect(success).toBe(true);
          expect(storedTasks).not.toBeNull();
          expect(storedTasks.some(t => t.id === task.id && t.text === newText.trim())).toBe(true);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 8: Task Operations Persist to Storage - toggle operation', () => {
    fc.assert(
      fc.property(
        validTaskTextArbitrary(),
        (taskText) => {
          const task = addTask(taskText);
          const initialCompleted = task.completed;
          const success = toggleTask(task.id);
          const storedTasks = global.Storage.load('tasks');
          
          expect(success).toBe(true);
          expect(storedTasks).not.toBeNull();
          const updatedTask = storedTasks.find(t => t.id === task.id);
          expect(updatedTask.completed).toBe(!initialCompleted);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 8: Task Operations Persist to Storage - delete operation', () => {
    fc.assert(
      fc.property(
        validTaskTextArbitrary(),
        (taskText) => {
          const task = addTask(taskText);
          const success = deleteTask(task.id);
          const storedTasks = global.Storage.load('tasks');
          
          expect(success).toBe(true);
          expect(storedTasks).not.toBeNull();
          expect(storedTasks.some(t => t.id === task.id)).toBe(false);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  // Property 9: Invalid Task Text Rejected
  // **Validates: Requirements 4.5, 5.5**
  test('Property 9: Invalid Task Text Rejected - add operation', () => {
    fc.assert(
      fc.property(
        whitespaceStringArbitrary(),
        (invalidText) => {
          const initialLength = getTasks().length;
          const result = addTask(invalidText);
          const newLength = getTasks().length;
          
          expect(result).toBeNull();
          expect(newLength).toBe(initialLength);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 9: Invalid Task Text Rejected - edit operation', () => {
    fc.assert(
      fc.property(
        validTaskTextArbitrary(),
        whitespaceStringArbitrary(),
        (validText, invalidText) => {
          const task = addTask(validText);
          const originalText = task.text;
          const success = editTask(task.id, invalidText);
          const tasks = getTasks();
          const updatedTask = tasks.find(t => t.id === task.id);
          
          expect(success).toBe(false);
          expect(updatedTask.text).toBe(originalText);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  // Property 10: Task Edit Updates Text
  // **Validates: Requirements 5.3**
  test('Property 10: Task Edit Updates Text', () => {
    fc.assert(
      fc.property(
        validTaskTextArbitrary(),
        validTaskTextArbitrary(),
        (initialText, newText) => {
          const task = addTask(initialText);
          const originalId = task.id;
          const originalCompleted = task.completed;
          
          const success = editTask(task.id, newText);
          const tasks = getTasks();
          const updatedTask = tasks.find(t => t.id === task.id);
          
          expect(success).toBe(true);
          expect(updatedTask.text).toBe(newText.trim());
          expect(updatedTask.id).toBe(originalId);
          expect(updatedTask.completed).toBe(originalCompleted);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  // Property 11: Task Completion Toggle
  // **Validates: Requirements 6.2, 6.3**
  test('Property 11: Task Completion Toggle', () => {
    fc.assert(
      fc.property(
        validTaskTextArbitrary(),
        fc.boolean(),
        (taskText, initialCompleted) => {
          // Add task and manually set completion status
          const task = addTask(taskText);
          const tasks = getTasks();
          const taskIndex = tasks.findIndex(t => t.id === task.id);
          tasks[taskIndex].completed = initialCompleted;
          global.Storage.save('tasks', tasks);
          
          // Toggle the task
          const success = toggleTask(task.id);
          const updatedTasks = getTasks();
          const updatedTask = updatedTasks.find(t => t.id === task.id);
          
          expect(success).toBe(true);
          expect(updatedTask.completed).toBe(!initialCompleted);
          expect(updatedTask.id).toBe(task.id);
          expect(updatedTask.text).toBe(task.text);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  // Property 12: Task Deletion Decreases List Length
  // **Validates: Requirements 7.2**
  test('Property 12: Task Deletion Decreases List Length', () => {
    fc.assert(
      fc.property(
        fc.array(validTaskTextArbitrary(), { minLength: 1 }),
        (taskTexts) => {
          // Add multiple tasks
          const tasks = taskTexts.map(text => addTask(text));
          const initialLength = getTasks().length;
          
          // Delete one task
          const taskToDelete = tasks[0];
          const success = deleteTask(taskToDelete.id);
          const newLength = getTasks().length;
          const remainingTasks = getTasks();
          
          expect(success).toBe(true);
          expect(newLength).toBe(initialLength - 1);
          expect(remainingTasks.some(t => t.id === taskToDelete.id)).toBe(false);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  // Property 13: Task List Rendering Reflects State
  // **Validates: Requirements 4.4, 6.5, 7.4**
  test('Property 13: Task List Rendering Reflects State', () => {
    fc.assert(
      fc.property(
        fc.array(validTaskTextArbitrary(), { minLength: 1, maxLength: 10 }),
        fc.array(fc.boolean()),
        (taskTexts, completionStates) => {
          // Create tasks with various completion states
          const tasks = taskTexts.map((text, index) => {
            const task = addTask(text);
            if (completionStates[index % completionStates.length]) {
              toggleTask(task.id);
            }
            return getTasks().find(t => t.id === task.id);
          });
          
          // Create a mock container
          const container = document.createElement('div');
          container.innerHTML = '<div id="task-list"></div>';
          const taskList = container.querySelector('#task-list');
          
          // Render tasks manually (simulating renderTasks logic)
          tasks.forEach(task => {
            const taskElement = createTaskElement(task);
            taskList.appendChild(taskElement);
          });
          
          // Verify each task is rendered correctly
          const renderedTasks = taskList.querySelectorAll('.task-item');
          expect(renderedTasks.length).toBe(tasks.length);
          
          tasks.forEach((task, index) => {
            const taskElement = renderedTasks[index];
            const textSpan = taskElement.querySelector('.task-text');
            const checkbox = taskElement.querySelector('.task-checkbox');
            const editBtn = taskElement.querySelector('.task-edit-btn');
            const deleteBtn = taskElement.querySelector('.task-delete-btn');
            
            // Verify text content
            expect(textSpan.textContent).toBe(task.text);
            
            // Verify completion status
            expect(checkbox.checked).toBe(task.completed);
            if (task.completed) {
              expect(taskElement.classList.contains('completed')).toBe(true);
            }
            
            // Verify controls exist
            expect(editBtn).not.toBeNull();
            expect(deleteBtn).not.toBeNull();
          });
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  // Property 14: Loaded Tasks Display Correctly
  // **Validates: Requirements 8.2**
  test('Property 14: Loaded Tasks Display Correctly', () => {
    fc.assert(
      fc.property(
        fc.array(validTaskTextArbitrary(), { minLength: 1, maxLength: 10 }),
        fc.array(fc.boolean()),
        (taskTexts, completionStates) => {
          // Create and save tasks to storage
          const tasks = taskTexts.map((text, index) => {
            const task = addTask(text);
            if (completionStates[index % completionStates.length]) {
              toggleTask(task.id);
            }
            return getTasks().find(t => t.id === task.id);
          });
          
          // Simulate loading from storage
          const loadedTasks = getTasks();
          
          // Create a mock container and render
          const container = document.createElement('div');
          container.innerHTML = '<div id="task-list"></div>';
          const taskList = container.querySelector('#task-list');
          
          loadedTasks.forEach(task => {
            const taskElement = createTaskElement(task);
            taskList.appendChild(taskElement);
          });
          
          // Verify all tasks are displayed correctly
          const renderedTasks = taskList.querySelectorAll('.task-item');
          expect(renderedTasks.length).toBe(loadedTasks.length);
          
          loadedTasks.forEach((task, index) => {
            const taskElement = renderedTasks[index];
            const textSpan = taskElement.querySelector('.task-text');
            const checkbox = taskElement.querySelector('.task-checkbox');
            
            // Verify text matches stored task
            expect(textSpan.textContent).toBe(task.text);
            
            // Verify completion status matches stored task
            expect(checkbox.checked).toBe(task.completed);
          });
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
