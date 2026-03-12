# Design Document: Productivity Dashboard

## Overview

The Productivity Dashboard is a client-side web application built with vanilla HTML, CSS, and JavaScript. The application provides four main features: a greeting display with current time/date, a 25-minute focus timer, a to-do list manager, and a quick links manager. All data persistence is handled through the browser's Local Storage API, making the application completely self-contained with no backend dependencies.

The design emphasizes simplicity, performance, and maintainability. By avoiding frameworks and build tools, the application can be deployed as static files and opened directly in any modern browser. The architecture separates concerns into distinct modules for each feature, with a shared storage layer for data persistence.

## Architecture

### System Architecture

The application follows a modular architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────┐
│                     index.html                          │
│                   (Main Entry Point)                    │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│                      app.js                             │
│              (Application Initialization)               │
└─────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│  greeting.js │   │   timer.js   │   │   tasks.js   │
│              │   │              │   │              │
└──────────────┘   └──────────────┘   └──────────────┘
                            │                   │
                            ▼                   ▼
                   ┌──────────────┐   ┌──────────────┐
                   │   links.js   │   │  storage.js  │
                   │              │   │              │
                   └──────────────┘   └──────────────┘
                            │                   │
                            └─────────┬─────────┘
                                      ▼
                            ┌──────────────────┐
                            │  Local Storage   │
                            └──────────────────┘
```

### Module Responsibilities

1. **storage.js**: Provides a unified interface for Local Storage operations with JSON serialization/deserialization
2. **greeting.js**: Manages time/date display and time-based greeting logic
3. **timer.js**: Implements the 25-minute countdown timer with start/stop/reset controls
4. **tasks.js**: Handles task CRUD operations and UI rendering for the to-do list
5. **links.js**: Manages quick link CRUD operations and UI rendering
6. **app.js**: Initializes all modules and coordinates application startup
7. **index.html**: Provides the DOM structure and loads all scripts
8. **styles.css**: Defines all visual styling and layout

### Design Principles

- **No Framework Dependencies**: Pure vanilla JavaScript for maximum simplicity and minimal load time
- **Separation of Concerns**: Each module has a single, well-defined responsibility
- **Immediate Persistence**: All data changes are saved to Local Storage immediately
- **Progressive Enhancement**: Core functionality works without JavaScript, though interactivity requires it
- **Responsive Design**: Layout adapts to different screen sizes using CSS flexbox/grid

## Components and Interfaces

### Storage Module (storage.js)

The storage module provides a centralized interface for all Local Storage operations.

```javascript
// Public API
const Storage = {
  // Save data to Local Storage
  save(key, data) -> void
  
  // Load data from Local Storage
  load(key) -> Object | null
  
  // Remove data from Local Storage
  remove(key) -> void
  
  // Check if key exists
  has(key) -> boolean
}
```

**Implementation Details:**
- Automatically serializes objects to JSON before saving
- Automatically deserializes JSON when loading
- Returns null if key doesn't exist or JSON parsing fails
- Handles Local Storage quota exceeded errors gracefully

### Greeting Module (greeting.js)

Manages the time, date, and greeting display.

```javascript
// Public API
const Greeting = {
  // Initialize the greeting display
  init(containerElement) -> void
  
  // Start the clock update interval
  start() -> void
  
  // Stop the clock update interval
  stop() -> void
}

// Internal functions
function updateTime() -> void
function updateDate() -> void
function getGreeting(hour) -> string
function formatTime(date) -> string
function formatDate(date) -> string
```

**Implementation Details:**
- Uses `setInterval` with 1000ms interval to update time display
- Greeting logic based on 24-hour time ranges:
  - Morning: 05:00-11:59
  - Afternoon: 12:00-16:59
  - Evening: 17:00-20:59
  - Night: 21:00-04:59
- Date format: "Day, Month Date, Year" (e.g., "Monday, January 15, 2024")
- Time format: HH:MM (24-hour format)

### Timer Module (timer.js)

Implements a 25-minute countdown timer.

```javascript
// Public API
const Timer = {
  // Initialize the timer
  init(containerElement) -> void
  
  // Start the countdown
  start() -> void
  
  // Stop/pause the countdown
  stop() -> void
  
  // Reset to 25 minutes
  reset() -> void
  
  // Get current state
  getState() -> { minutes: number, seconds: number, isRunning: boolean }
}

// Internal functions
function tick() -> void
function updateDisplay() -> void
function formatTimeDisplay(minutes, seconds) -> string
```

**Implementation Details:**
- Initial duration: 25 minutes (1500 seconds)
- Uses `setInterval` with 1000ms interval when running
- Display format: MM:SS
- State includes: remaining time (minutes, seconds), running status
- Automatically stops when reaching 00:00
- Does not persist state to Local Storage (resets on page reload)

### Tasks Module (tasks.js)

Manages the to-do list functionality.

```javascript
// Public API
const Tasks = {
  // Initialize the tasks module
  init(containerElement) -> void
  
  // Add a new task
  addTask(text) -> Task | null
  
  // Edit an existing task
  editTask(id, newText) -> boolean
  
  // Toggle task completion status
  toggleTask(id) -> boolean
  
  // Delete a task
  deleteTask(id) -> boolean
  
  // Get all tasks
  getTasks() -> Task[]
}

// Internal functions
function loadTasks() -> Task[]
function saveTasks(tasks) -> void
function renderTasks() -> void
function createTaskElement(task) -> HTMLElement
function generateId() -> string
function validateTaskText(text) -> boolean
```

**Implementation Details:**
- Tasks stored in Local Storage under key "tasks"
- Each task has: id (unique string), text (string), completed (boolean), createdAt (timestamp)
- Task IDs generated using timestamp + random number
- Empty or whitespace-only text is rejected
- UI updates immediately after any operation
- All operations trigger immediate save to Local Storage

### Links Module (links.js)

Manages quick links functionality.

```javascript
// Public API
const Links = {
  // Initialize the links module
  init(containerElement) -> void
  
  // Add a new link
  addLink(name, url) -> Link | null
  
  // Delete a link
  deleteLink(id) -> boolean
  
  // Get all links
  getLinks() -> Link[]
}

// Internal functions
function loadLinks() -> Link[]
function saveLinks(links) -> void
function renderLinks() -> void
function createLinkElement(link) -> HTMLElement
function generateId() -> string
function validateUrl(url) -> boolean
function validateLinkName(name) -> boolean
```

**Implementation Details:**
- Links stored in Local Storage under key "links"
- Each link has: id (unique string), name (string), url (string), createdAt (timestamp)
- URL validation ensures proper format (http:// or https://)
- Empty names or invalid URLs are rejected
- Links open in new tab using `target="_blank"` with `rel="noopener noreferrer"` for security
- UI updates immediately after any operation
- All operations trigger immediate save to Local Storage

### Application Module (app.js)

Coordinates application initialization.

```javascript
// Public API
const App = {
  // Initialize the entire application
  init() -> void
}

// Internal functions
function initializeModules() -> void
function setupEventListeners() -> void
```

**Implementation Details:**
- Waits for DOM content loaded event
- Initializes all modules in correct order
- Sets up global error handlers
- Provides graceful degradation if Local Storage is unavailable

## Data Models

### Task Model

```javascript
{
  id: string,           // Unique identifier (timestamp + random)
  text: string,         // Task description (non-empty)
  completed: boolean,   // Completion status
  createdAt: number     // Unix timestamp
}
```

**Constraints:**
- `id` must be unique within the task list
- `text` must be non-empty after trimming whitespace
- `completed` defaults to false for new tasks
- `createdAt` is set once at creation time

### Link Model

```javascript
{
  id: string,           // Unique identifier (timestamp + random)
  name: string,         // Display name (non-empty)
  url: string,          // Valid URL (http:// or https://)
  createdAt: number     // Unix timestamp
}
```

**Constraints:**
- `id` must be unique within the link collection
- `name` must be non-empty after trimming whitespace
- `url` must be a valid URL starting with http:// or https://
- `createdAt` is set once at creation time

### Local Storage Schema

```javascript
// Key: "tasks"
// Value: JSON array of Task objects
[
  { id: "1234567890-abc", text: "Complete project", completed: false, createdAt: 1234567890 },
  { id: "1234567891-def", text: "Review code", completed: true, createdAt: 1234567891 }
]

// Key: "links"
// Value: JSON array of Link objects
[
  { id: "1234567892-ghi", name: "GitHub", url: "https://github.com", createdAt: 1234567892 },
  { id: "1234567893-jkl", name: "Gmail", url: "https://gmail.com", createdAt: 1234567893 }
]
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Time Formatting Consistency

*For any* Date object, the time formatting function should produce a string matching the HH:MM pattern where HH is 00-23 and MM is 00-59.

**Validates: Requirements 1.1**

### Property 2: Date Formatting Consistency

*For any* Date object, the date formatting function should produce a non-empty string containing the day name, month name, date, and year.

**Validates: Requirements 1.2**

### Property 3: Greeting Time Range Mapping

*For any* hour value from 0 to 23, the greeting function should return exactly one of four greetings: morning (hours 5-11), afternoon (hours 12-16), evening (hours 17-20), or night (hours 21-23, 0-4).

**Validates: Requirements 2.1, 2.2, 2.3, 2.4**

### Property 4: Timer Start State Transition

*For any* timer state, calling start should set the timer's running status to true.

**Validates: Requirements 3.2**

### Property 5: Timer Stop State Transition

*For any* running timer state, calling stop should set the timer's running status to false.

**Validates: Requirements 3.5**

### Property 6: Timer Reset Restores Initial State

*For any* timer state, calling reset should restore the timer to 25 minutes (1500 seconds) with running status false.

**Validates: Requirements 3.6**

### Property 7: Valid Task Addition Increases List Length

*For any* task list and any non-empty, non-whitespace task text, adding the task should increase the task list length by exactly one.

**Validates: Requirements 4.2**

### Property 8: Task Operations Persist to Storage

*For any* task operation (add, edit, toggle, delete), the operation should result in Local Storage containing the updated task list that reflects the operation.

**Validates: Requirements 4.3, 5.4, 6.4, 7.3**

### Property 9: Invalid Task Text Rejected

*For any* string composed entirely of whitespace or empty string, attempting to add or edit a task with that text should not modify the task list.

**Validates: Requirements 4.5, 5.5**

### Property 10: Task Edit Updates Text

*For any* existing task and any non-empty, non-whitespace new text, editing the task should update that task's text property to the new value while preserving its id and completion status.

**Validates: Requirements 5.3**

### Property 11: Task Completion Toggle

*For any* task, toggling its completion status should flip the completed property from true to false or false to true while preserving all other task properties.

**Validates: Requirements 6.2, 6.3**

### Property 12: Task Deletion Decreases List Length

*For any* task list with at least one task, deleting a task should decrease the task list length by exactly one and the deleted task should no longer be present in the list.

**Validates: Requirements 7.2**

### Property 13: Task List Rendering Reflects State

*For any* task list, rendering the task list should produce DOM elements where each task's text, completion status, and controls are correctly displayed.

**Validates: Requirements 4.4, 6.5, 7.4**

### Property 14: Loaded Tasks Display Correctly

*For any* task list stored in Local Storage, loading and rendering should display all tasks with their correct text and completion status.

**Validates: Requirements 8.2**

### Property 15: Valid Link Addition Increases Collection Length

*For any* link collection and any non-empty name with a valid URL (starting with http:// or https://), adding the link should increase the link collection length by exactly one.

**Validates: Requirements 9.2**

### Property 16: Link Operations Persist to Storage

*For any* link operation (add, delete), the operation should result in Local Storage containing the updated link collection that reflects the operation.

**Validates: Requirements 9.3, 11.3**

### Property 17: Invalid Link Input Rejected

*For any* link input where the name is empty/whitespace or the URL does not start with http:// or https://, attempting to add the link should not modify the link collection.

**Validates: Requirements 9.5**

### Property 18: Link Rendering Reflects State

*For any* link collection, rendering the links should produce DOM button elements where each link's name is displayed and the button has the correct URL associated with it.

**Validates: Requirements 9.4, 10.1, 10.3**

### Property 19: Link Deletion Decreases Collection Length

*For any* link collection with at least one link, deleting a link should decrease the link collection length by exactly one and the deleted link should no longer be present in the collection.

**Validates: Requirements 11.2**

### Property 20: Loaded Links Display Correctly

*For any* link collection stored in Local Storage, loading and rendering should display all links as clickable buttons with their correct names.

**Validates: Requirements 12.2**

### Property 21: Storage Serialization Round Trip

*For any* valid task list or link collection object, serializing to JSON and then deserializing should produce an equivalent object with the same data.

**Validates: Requirements 4.3, 9.3** (implicit requirement for correct storage)

## Error Handling

### Local Storage Errors

**Quota Exceeded:**
- When Local Storage quota is exceeded, the storage module should catch the error and log a warning
- The application should continue functioning with in-memory state
- User should be notified that data cannot be persisted

**Local Storage Unavailable:**
- When Local Storage is not available (private browsing, disabled), detect on initialization
- Gracefully degrade to in-memory only mode
- Display a warning message to the user about lack of persistence

**JSON Parse Errors:**
- When loading data from Local Storage, if JSON parsing fails, return null
- Initialize with empty data structures rather than crashing
- Log the error for debugging purposes

### Input Validation Errors

**Invalid Task Text:**
- Empty or whitespace-only text should be silently rejected
- No error message needed (form validation prevents submission)
- Task list remains unchanged

**Invalid Link URL:**
- URLs not starting with http:// or https:// should be rejected
- Display inline validation error message
- Link collection remains unchanged

**Invalid Link Name:**
- Empty or whitespace-only names should be rejected
- Display inline validation error message
- Link collection remains unchanged

### Timer Edge Cases

**Timer at Zero:**
- When timer reaches 00:00, automatically stop the countdown
- Prevent negative time values
- Reset button remains functional

**Rapid Button Clicks:**
- Debounce timer control buttons to prevent race conditions
- Ensure only one interval is active at a time
- Clear previous interval before starting new one

### DOM Manipulation Errors

**Missing Container Elements:**
- Each module should verify its container element exists before initialization
- Log error and skip initialization if container is missing
- Other modules should continue functioning

**Event Listener Failures:**
- Wrap event listeners in try-catch blocks
- Log errors but don't crash the application
- Provide fallback behavior where possible

## Testing Strategy

### Overview

The testing strategy employs a dual approach combining unit tests for specific examples and edge cases with property-based tests for universal correctness guarantees. This ensures both concrete behavior verification and comprehensive input coverage.

### Unit Testing

**Framework:** Jest (or similar JavaScript testing framework)

**Focus Areas:**
- Specific examples demonstrating correct behavior
- Edge cases and boundary conditions
- Error handling scenarios
- Integration between modules

**Key Unit Tests:**

1. **Greeting Module:**
   - Timer initializes with 25 minutes
   - Timer stops at 00:00
   - Empty Local Storage initializes empty collections
   - Minimum font size is 14 pixels in CSS

2. **Timer Module:**
   - Timer initializes to 25:00
   - Timer stops when reaching 00:00
   - Reset button restores 25:00

3. **Storage Module:**
   - Returns null for non-existent keys
   - Handles JSON parse errors gracefully
   - Handles quota exceeded errors

4. **Tasks Module:**
   - Empty task list initializes correctly
   - Task IDs are unique
   - Deleted task is not in list

5. **Links Module:**
   - Empty link collection initializes correctly
   - Link IDs are unique
   - Deleted link is not in collection

6. **UI Structure:**
   - Required input fields exist in DOM
   - Each task has edit, complete, and delete controls
   - Each link has a delete control

### Property-Based Testing

**Framework:** fast-check (JavaScript property-based testing library)

**Configuration:**
- Minimum 100 iterations per property test
- Each test tagged with feature name and property number
- Tag format: `Feature: productivity-dashboard, Property N: [property text]`

**Property Test Implementation:**

Each correctness property from the design document must be implemented as a property-based test. The tests should:

1. Generate random valid inputs using fast-check arbitraries
2. Execute the operation under test
3. Assert the property holds for all generated inputs
4. Reference the design document property in a comment

**Example Property Test Structure:**

```javascript
// Feature: productivity-dashboard, Property 7: Valid Task Addition Increases List Length
test('adding valid task increases list length', () => {
  fc.assert(
    fc.property(
      fc.array(taskArbitrary()),
      fc.string().filter(s => s.trim().length > 0),
      (taskList, taskText) => {
        const initialLength = taskList.length;
        const result = addTask(taskList, taskText);
        return result.length === initialLength + 1;
      }
    ),
    { numRuns: 100 }
  );
});
```

**Arbitraries to Implement:**

- `taskArbitrary()`: Generates random valid task objects
- `linkArbitrary()`: Generates random valid link objects
- `hourArbitrary()`: Generates random hour values (0-23)
- `validUrlArbitrary()`: Generates random valid URLs
- `whitespaceStringArbitrary()`: Generates whitespace-only strings

### Integration Testing

**Focus:** Test interactions between modules

**Key Integration Tests:**
1. Task added through UI appears in Local Storage
2. Link added through UI appears in Local Storage
3. Page reload restores tasks and links from Local Storage
4. Multiple modules can initialize without conflicts

### Manual Testing

**Browser Compatibility:**
- Test in Chrome 90+, Firefox 88+, Edge 90+, Safari 14+
- Verify all features work in each browser
- Test Local Storage behavior in private browsing mode

**Performance Testing:**
- Load application with 100 tasks and 50 links
- Verify UI remains responsive
- Measure load time on standard connection

**Visual Design:**
- Verify visual hierarchy and spacing
- Check color contrast for accessibility
- Confirm font sizes meet minimum requirements
- Test responsive layout on different screen sizes

### Test Coverage Goals

- Unit test coverage: 80%+ of functions
- Property test coverage: All 21 correctness properties implemented
- Integration test coverage: All module interactions
- Manual test coverage: All browsers and visual requirements

### Continuous Testing

- Run unit tests on every code change
- Run property tests before commits
- Perform manual browser testing before releases
- Monitor for Local Storage errors in production (if analytics available)
