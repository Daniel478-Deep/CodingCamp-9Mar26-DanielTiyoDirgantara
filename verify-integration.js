/**
 * Integration Verification Script
 * Run this in the browser console to verify all integrations
 */

(function() {
  console.log('=== Starting Integration Verification ===\n');
  
  let passed = 0;
  let failed = 0;
  
  function test(name, condition) {
    if (condition) {
      console.log(`✓ ${name}`);
      passed++;
    } else {
      console.error(`✗ ${name}`);
      failed++;
    }
  }
  
  // Test 1: Module Loading
  console.log('--- Module Loading Tests ---');
  test('Storage module loaded', typeof Storage !== 'undefined');
  test('Greeting module loaded', typeof Greeting !== 'undefined');
  test('Timer module loaded', typeof Timer !== 'undefined');
  test('Tasks module loaded', typeof Tasks !== 'undefined');
  test('Links module loaded', typeof Links !== 'undefined');
  test('App module loaded', typeof App !== 'undefined');
  
  // Test 2: Module Initialization
  console.log('\n--- Module Initialization Tests ---');
  const status = App.getStatus();
  test('Storage available', status.storageAvailable);
  test('Greeting initialized', status.modules.greeting);
  test('Timer initialized', status.modules.timer);
  test('Tasks initialized', status.modules.tasks);
  test('Links initialized', status.modules.links);
  
  // Test 3: DOM Elements
  console.log('\n--- DOM Elements Tests ---');
  test('Greeting container exists', document.querySelector('#greeting-container') !== null);
  test('Timer container exists', document.querySelector('#timer-container') !== null);
  test('Tasks container exists', document.querySelector('#tasks-container') !== null);
  test('Links container exists', document.querySelector('#links-container') !== null);
  test('Time display exists', document.querySelector('.time') !== null);
  test('Timer display exists', document.querySelector('.timer-display') !== null);
  test('Task input exists', document.querySelector('#task-input') !== null);
  test('Link inputs exist', document.querySelector('#link-name-input') !== null);
  
  // Test 4: Data Flow
  console.log('\n--- Data Flow Tests ---');
  const testKey = '__verify_test__';
  const testData = { test: 'value', number: 42 };
  Storage.save(testKey, testData);
  const loaded = Storage.load(testKey);
  test('Storage save/load works', loaded && loaded.test === 'value' && loaded.number === 42);
  Storage.remove(testKey);
  test('Storage remove works', Storage.load(testKey) === null);
  
  // Test 5: Task Operations
  console.log('\n--- Task Operations Tests ---');
  const initialTasks = Tasks.getTasks();
  const tasksBefore = initialTasks.length;
  const newTask = Tasks.addTask('Verification Test Task');
  test('Task can be added', newTask !== null);
  test('Task list length increased', Tasks.getTasks().length === tasksBefore + 1);
  
  const tasksInStorage = Storage.load('tasks');
  test('Task persisted to storage', tasksInStorage && tasksInStorage.length === tasksBefore + 1);
  
  if (newTask) {
    const toggleResult = Tasks.toggleTask(newTask.id);
    test('Task can be toggled', toggleResult === true);
    
    const editResult = Tasks.editTask(newTask.id, 'Updated Task');
    test('Task can be edited', editResult === true);
    
    const deleteResult = Tasks.deleteTask(newTask.id);
    test('Task can be deleted', deleteResult === true);
    test('Task list length decreased', Tasks.getTasks().length === tasksBefore);
  }
  
  // Test 6: Link Operations
  console.log('\n--- Link Operations Tests ---');
  const initialLinks = Links.getLinks();
  const linksBefore = initialLinks.length;
  const newLink = Links.addLink('Test Link', 'https://example.com');
  test('Link can be added', newLink !== null);
  test('Link list length increased', Links.getLinks().length === linksBefore + 1);
  
  const linksInStorage = Storage.load('links');
  test('Link persisted to storage', linksInStorage && linksInStorage.length === linksBefore + 1);
  
  if (newLink) {
    const deleteResult = Links.deleteLink(newLink.id);
    test('Link can be deleted', deleteResult === true);
    test('Link list length decreased', Links.getLinks().length === linksBefore);
  }
  
  // Test 7: Timer Operations
  console.log('\n--- Timer Operations Tests ---');
  Timer.reset();
  let timerState = Timer.getState();
  test('Timer resets to 25:00', timerState.minutes === 25 && timerState.seconds === 0);
  
  Timer.start();
  timerState = Timer.getState();
  test('Timer can start', timerState.isRunning === true);
  
  Timer.stop();
  timerState = Timer.getState();
  test('Timer can stop', timerState.isRunning === false);
  
  // Test 8: Error Handling
  console.log('\n--- Error Handling Tests ---');
  const emptyTask = Tasks.addTask('');
  test('Empty task rejected', emptyTask === null);
  
  const whitespaceTask = Tasks.addTask('   ');
  test('Whitespace task rejected', whitespaceTask === null);
  
  const invalidLink = Links.addLink('Invalid', 'not-a-url');
  test('Invalid URL rejected', invalidLink === null);
  
  const emptyNameLink = Links.addLink('', 'https://example.com');
  test('Empty link name rejected', emptyNameLink === null);
  
  // Summary
  console.log('\n=== Verification Summary ===');
  console.log(`Total Tests: ${passed + failed}`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  
  if (failed === 0) {
    console.log('\n✓ All integration tests passed!');
    console.log('The application is properly integrated and ready for use.');
  } else {
    console.error(`\n✗ ${failed} test(s) failed`);
    console.error('Please review the failures above.');
  }
  
  return {
    passed,
    failed,
    total: passed + failed,
    success: failed === 0
  };
})();
