// Greeting Module Tests
import { describe, test, expect } from '@jest/globals';
import * as fc from 'fast-check';
import { formatTime, formatDate, getGreeting } from './greeting.js';

describe('Greeting Module', () => {
  // Property 1: Time Formatting Consistency
  // **Validates: Requirements 1.1**
  test('Property 1: Time Formatting Consistency - formatTime produces HH:MM format', () => {
    fc.assert(
      fc.property(
        fc.date(),
        (date) => {
          const result = formatTime(date);
          
          // Should match HH:MM pattern
          const timePattern = /^([0-1][0-9]|2[0-3]):([0-5][0-9])$/;
          expect(result).toMatch(timePattern);
          
          // Extract hours and minutes
          const [hours, minutes] = result.split(':').map(Number);
          
          // Hours should be 0-23
          expect(hours).toBeGreaterThanOrEqual(0);
          expect(hours).toBeLessThanOrEqual(23);
          
          // Minutes should be 0-59
          expect(minutes).toBeGreaterThanOrEqual(0);
          expect(minutes).toBeLessThanOrEqual(59);
          
          // Should match the actual date values
          expect(hours).toBe(date.getHours());
          expect(minutes).toBe(date.getMinutes());
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  // Property 2: Date Formatting Consistency
  // **Validates: Requirements 1.2**
  test('Property 2: Date Formatting Consistency - formatDate produces readable format', () => {
    fc.assert(
      fc.property(
        fc.date(),
        (date) => {
          const result = formatDate(date);
          
          // Should be non-empty
          expect(result.length).toBeGreaterThan(0);
          
          // Should contain day name
          const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
          const dayName = days[date.getDay()];
          expect(result).toContain(dayName);
          
          // Should contain month name
          const months = ['January', 'February', 'March', 'April', 'May', 'June',
                          'July', 'August', 'September', 'October', 'November', 'December'];
          const monthName = months[date.getMonth()];
          expect(result).toContain(monthName);
          
          // Should contain year
          const year = String(date.getFullYear());
          expect(result).toContain(year);
          
          // Should contain date number
          const dateNum = String(date.getDate());
          expect(result).toContain(dateNum);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  // Property 3: Greeting Time Range Mapping
  // **Validates: Requirements 2.1, 2.2, 2.3, 2.4**
  test('Property 3: Greeting Time Range Mapping - correct greeting for all hours', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 23 }),
        (hour) => {
          const result = getGreeting(hour);
          
          // Should return exactly one of four greetings
          const validGreetings = ['Good Morning', 'Good Afternoon', 'Good Evening', 'Good Night'];
          expect(validGreetings).toContain(result);
          
          // Verify correct greeting for time range
          if (hour >= 5 && hour <= 11) {
            expect(result).toBe('Good Morning');
          } else if (hour >= 12 && hour <= 16) {
            expect(result).toBe('Good Afternoon');
          } else if (hour >= 17 && hour <= 20) {
            expect(result).toBe('Good Evening');
          } else {
            expect(result).toBe('Good Night');
          }
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
