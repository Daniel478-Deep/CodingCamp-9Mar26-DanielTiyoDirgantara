// Tasks Module
// Handles task CRUD operations and UI rendering

const STORAGE_KEY = 'tasks';

/**
 * Load tasks from Local Storage
 * @returns {Array} Array of task objects
 */
function loadTasks() {
  const tasks = Storage.load(STORAGE_KEY);
  return tasks || [];
}

/**
 * Save tasks to Local Storage
 * @param {Array} tasks - Array of task objects to save
 */
function saveTasks(tasks) {
  Storage.save(STORAGE_KEY, tasks);
}

/**
 * Generate unique ID for a task
 * @returns {string} Unique ID (timestamp + random)
 */
function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Validate task text
 * @param {string} text - Task text to validate
 * @returns {boolean} True if text is valid (non-empty after trimming)
 */
function validateTaskText(text) {
  return typeof text === 'string' && text.trim().length > 0;
}

/**
 * Add a new task
 * @param {string} text - Task text
 * @returns {Object|null} The created task object or null if invalid
 */
function addTask(text) {
  if (!validateTaskText(text)) {
    return null;
  }
  
  const tasks = loadTasks();
  const newTask = {
    id: generateId(),
    text: text.trim(),
    completed: false,
    createdAt: Date.now()
  };
  
  tasks.push(newTask);
  saveTasks(tasks);
  
  return newTask;
}

/**
 * Edit an existing task
 * @param {string} id - Task ID
 * @param {string} newText - New task text
 * @returns {boolean} True if task was edited successfully
 */
function editTask(id, newText) {
  if (!validateTaskText(newText)) {
    return false;
  }
  
  const tasks = loadTasks();
  const taskIndex = tasks.findIndex(task => task.id === id);
  
  if (taskIndex === -1) {
    return false;
  }
  
  tasks[taskIndex].text = newText.trim();
  saveTasks(tasks);
  
  return true;
}

/**
 * Toggle task completion status
 * @param {string} id - Task ID
 * @returns {boolean} True if task was toggled successfully
 */
function toggleTask(id) {
  const tasks = loadTasks();
  const taskIndex = tasks.findIndex(task => task.id === id);
  
  if (taskIndex === -1) {
    return false;
  }
  
  tasks[taskIndex].completed = !tasks[taskIndex].completed;
  saveTasks(tasks);
  
  return true;
}

/**
 * Delete a task
 * @param {string} id - Task ID
 * @returns {boolean} True if task was deleted successfully
 */
function deleteTask(id) {
  const tasks = loadTasks();
  const initialLength = tasks.length;
  const filteredTasks = tasks.filter(task => task.id !== id);
  
  if (filteredTasks.length === initialLength) {
    return false;
  }
  
  saveTasks(filteredTasks);
  return true;
}

/**
 * Get all tasks
 * @returns {Array} Array of all task objects
 */
function getTasks() {
  return loadTasks();
}

// UI State
let taskContainer = null;
let taskInput = null;
let taskAddButton = null;

/**
 * Initialize the tasks module with DOM elements
 * @param {HTMLElement} container - The container element for the tasks module
 */
function init(container) {
  if (!container) {
    console.error('Tasks module: container element is required');
    return;
  }
  
  taskContainer = container.querySelector('#task-list');
  taskInput = container.querySelector('#task-input');
  taskAddButton = container.querySelector('#task-add');
  
  if (!taskContainer || !taskInput || !taskAddButton) {
    console.error('Tasks module: required DOM elements not found');
    return;
  }
  
  // Set up event listeners
  taskAddButton.addEventListener('click', handleAddTask);
  taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      handleAddTask();
    }
  });
  
  // Initial render
  renderTasks();
}

/**
 * Handle adding a new task
 */
function handleAddTask() {
  const text = taskInput.value;
  const task = addTask(text);
  
  if (task) {
    taskInput.value = '';
    renderTasks();
  }
}

/**
 * Handle editing a task
 * @param {string} id - Task ID
 * @param {HTMLElement} taskElement - The task element being edited
 */
function handleEditTask(id, taskElement) {
  const textSpan = taskElement.querySelector('.task-text');
  const currentText = textSpan.textContent;
  
  // Create input field
  const input = document.createElement('input');
  input.type = 'text';
  input.value = currentText;
  input.className = 'task-edit-input';
  
  // Replace text with input
  textSpan.replaceWith(input);
  input.focus();
  
  // Save on blur or enter
  const saveEdit = () => {
    const newText = input.value;
    const success = editTask(id, newText);
    
    if (success) {
      renderTasks();
    } else {
      // Restore original text if edit failed
      input.replaceWith(textSpan);
    }
  };
  
  input.addEventListener('blur', saveEdit);
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      saveEdit();
    }
  });
}

/**
 * Handle toggling task completion
 * @param {string} id - Task ID
 */
function handleToggleTask(id) {
  toggleTask(id);
  renderTasks();
}

/**
 * Handle deleting a task
 * @param {string} id - Task ID
 */
function handleDeleteTask(id) {
  deleteTask(id);
  renderTasks();
}

/**
 * Create a DOM element for a task
 * @param {Object} task - Task object
 * @returns {HTMLElement} Task element
 */
function createTaskElement(task) {
  const taskElement = document.createElement('div');
  taskElement.className = 'task-item';
  if (task.completed) {
    taskElement.classList.add('completed');
  }
  
  // Checkbox for completion
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = task.completed;
  checkbox.className = 'task-checkbox';
  checkbox.addEventListener('click', () => handleToggleTask(task.id));
  
  // Task text
  const textSpan = document.createElement('span');
  textSpan.className = 'task-text';
  textSpan.textContent = task.text;
  
  // Edit button
  const editButton = document.createElement('button');
  editButton.textContent = 'Edit';
  editButton.className = 'task-edit-btn';
  editButton.addEventListener('click', () => handleEditTask(task.id, taskElement));
  
  // Delete button
  const deleteButton = document.createElement('button');
  deleteButton.textContent = 'Delete';
  deleteButton.className = 'task-delete-btn';
  deleteButton.addEventListener('click', () => handleDeleteTask(task.id));
  
  // Assemble task element
  taskElement.appendChild(checkbox);
  taskElement.appendChild(textSpan);
  taskElement.appendChild(editButton);
  taskElement.appendChild(deleteButton);
  
  return taskElement;
}

/**
 * Render all tasks to the DOM
 */
function renderTasks() {
  if (!taskContainer) {
    return;
  }
  
  // Clear existing tasks
  taskContainer.innerHTML = '';
  
  // Get and render all tasks
  const tasks = getTasks();
  tasks.forEach(task => {
    const taskElement = createTaskElement(task);
    taskContainer.appendChild(taskElement);
  });
}

// Export for browser (global namespace)
if (typeof window !== 'undefined') {
  window.Tasks = {
    init,
    addTask,
    editTask,
    toggleTask,
    deleteTask,
    getTasks,
    renderTasks
  };
}

// Export for testing (ES modules)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    addTask,
    editTask,
    toggleTask,
    deleteTask,
    getTasks,
    validateTaskText,
    generateId,
    loadTasks,
    saveTasks,
    init,
    renderTasks,
    createTaskElement
  };
}
