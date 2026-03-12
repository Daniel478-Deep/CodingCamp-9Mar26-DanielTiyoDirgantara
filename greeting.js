// Greeting Module
// Manages time/date display and time-based greeting

const Greeting = {
  intervalId: null,
  timeElement: null,
  dateElement: null,
  greetingElement: null,

  // Initialize the greeting display
  init(containerElement) {
    if (!containerElement) {
      console.error('Greeting: Container element is required');
      return;
    }

    // Find or create elements for time, date, and greeting
    this.timeElement = containerElement.querySelector('.time');
    this.dateElement = containerElement.querySelector('.date');
    this.greetingElement = containerElement.querySelector('.greeting');

    if (!this.timeElement || !this.dateElement || !this.greetingElement) {
      console.error('Greeting: Required elements (.time, .date, .greeting) not found');
      return;
    }

    // Initial update
    this.updateTime();
    this.updateDate();
  },

  // Start the clock update interval
  start() {
    // Clear any existing interval
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }

    // Update every second
    this.intervalId = setInterval(() => {
      this.updateTime();
      this.updateDate();
    }, 1000);
  },

  // Stop the clock update interval
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  },

  // Update time display
  updateTime() {
    const now = new Date();
    const timeString = formatTime(now);
    const greeting = getGreeting(now.getHours());
    
    if (this.timeElement) {
      this.timeElement.textContent = timeString;
    }
    if (this.greetingElement) {
      this.greetingElement.textContent = greeting;
    }
  },

  // Update date display
  updateDate() {
    const now = new Date();
    const dateString = formatDate(now);
    
    if (this.dateElement) {
      this.dateElement.textContent = dateString;
    }
  }
};

// Format time as HH:MM (24-hour format)
function formatTime(date) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

// Format date as "Day, Month Date, Year"
function formatDate(date) {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                  'July', 'August', 'September', 'October', 'November', 'December'];
  
  const dayName = days[date.getDay()];
  const monthName = months[date.getMonth()];
  const dateNum = date.getDate();
  const year = date.getFullYear();
  
  return `${dayName}, ${monthName} ${dateNum}, ${year}`;
}

// Get greeting based on hour (0-23)
function getGreeting(hour) {
  if (hour >= 5 && hour <= 11) {
    return 'Good Morning';
  } else if (hour >= 12 && hour <= 16) {
    return 'Good Afternoon';
  } else if (hour >= 17 && hour <= 20) {
    return 'Good Evening';
  } else {
    return 'Good Night';
  }
}

// Export for browser (global namespace)
if (typeof window !== 'undefined') {
  window.Greeting = Greeting;
  window.formatTime = formatTime;
  window.formatDate = formatDate;
  window.getGreeting = getGreeting;
}

// Export for testing (ES modules)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    Greeting,
    formatTime,
    formatDate,
    getGreeting
  };
}
