// Links Module Tests
import { describe, test, expect, beforeEach } from '@jest/globals';
import * as fc from 'fast-check';
import { addLink, deleteLink, getLinks, validateUrl, validateLinkName, createLinkElement, renderLinks } from './links.js';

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
const validLinkNameArbitrary = () => 
  fc.string({ minLength: 1 }).filter(s => s.trim().length > 0);

const validUrlArbitrary = () =>
  fc.oneof(
    fc.webUrl({ validSchemes: ['http'] }),
    fc.webUrl({ validSchemes: ['https'] })
  );

const whitespaceStringArbitrary = () =>
  fc.oneof(
    fc.constant(''),
    fc.constant('   '),
    fc.constant('\t'),
    fc.constant('\n'),
    fc.constant('  \t\n  ')
  );

const invalidUrlArbitrary = () =>
  fc.oneof(
    fc.constant('ftp://example.com'),
    fc.constant('example.com'),
    fc.constant('www.example.com'),
    fc.constant('//example.com'),
    fc.constant(''),
    fc.string().filter(s => !s.startsWith('http://') && !s.startsWith('https://'))
  );

describe('Links Module', () => {
  // Property 15: Valid Link Addition Increases Collection Length
  // **Validates: Requirements 9.2**
  test('Property 15: Valid Link Addition Increases Collection Length', () => {
    fc.assert(
      fc.property(
        validLinkNameArbitrary(),
        validUrlArbitrary(),
        (linkName, linkUrl) => {
          const initialLength = getLinks().length;
          const result = addLink(linkName, linkUrl);
          const newLength = getLinks().length;
          
          expect(result).not.toBeNull();
          expect(newLength).toBe(initialLength + 1);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  // Property 16: Link Operations Persist to Storage - add operation
  // **Validates: Requirements 9.3, 11.3**
  test('Property 16: Link Operations Persist to Storage - add operation', () => {
    fc.assert(
      fc.property(
        validLinkNameArbitrary(),
        validUrlArbitrary(),
        (linkName, linkUrl) => {
          const link = addLink(linkName, linkUrl);
          const storedLinks = global.Storage.load('links');
          
          expect(storedLinks).not.toBeNull();
          expect(storedLinks.some(l => l.id === link.id && l.name === linkName.trim() && l.url === linkUrl)).toBe(true);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 16: Link Operations Persist to Storage - delete operation', () => {
    fc.assert(
      fc.property(
        validLinkNameArbitrary(),
        validUrlArbitrary(),
        (linkName, linkUrl) => {
          const link = addLink(linkName, linkUrl);
          const success = deleteLink(link.id);
          const storedLinks = global.Storage.load('links');
          
          expect(success).toBe(true);
          expect(storedLinks).not.toBeNull();
          expect(storedLinks.some(l => l.id === link.id)).toBe(false);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  // Property 17: Invalid Link Input Rejected
  // **Validates: Requirements 9.5**
  test('Property 17: Invalid Link Input Rejected - empty name', () => {
    fc.assert(
      fc.property(
        whitespaceStringArbitrary(),
        validUrlArbitrary(),
        (invalidName, validUrl) => {
          const initialLength = getLinks().length;
          const result = addLink(invalidName, validUrl);
          const newLength = getLinks().length;
          
          expect(result).toBeNull();
          expect(newLength).toBe(initialLength);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 17: Invalid Link Input Rejected - invalid URL', () => {
    fc.assert(
      fc.property(
        validLinkNameArbitrary(),
        invalidUrlArbitrary(),
        (validName, invalidUrl) => {
          const initialLength = getLinks().length;
          const result = addLink(validName, invalidUrl);
          const newLength = getLinks().length;
          
          expect(result).toBeNull();
          expect(newLength).toBe(initialLength);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 17: Invalid Link Input Rejected - both invalid', () => {
    fc.assert(
      fc.property(
        whitespaceStringArbitrary(),
        invalidUrlArbitrary(),
        (invalidName, invalidUrl) => {
          const initialLength = getLinks().length;
          const result = addLink(invalidName, invalidUrl);
          const newLength = getLinks().length;
          
          expect(result).toBeNull();
          expect(newLength).toBe(initialLength);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  // Property 19: Link Deletion Decreases Collection Length
  // **Validates: Requirements 11.2**
  test('Property 19: Link Deletion Decreases Collection Length', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.tuple(validLinkNameArbitrary(), validUrlArbitrary()),
          { minLength: 1 }
        ),
        (linkPairs) => {
          // Add multiple links
          const links = linkPairs.map(([name, url]) => addLink(name, url));
          const initialLength = getLinks().length;
          
          // Delete one link
          const linkToDelete = links[0];
          const success = deleteLink(linkToDelete.id);
          const newLength = getLinks().length;
          const remainingLinks = getLinks();
          
          expect(success).toBe(true);
          expect(newLength).toBe(initialLength - 1);
          expect(remainingLinks.some(l => l.id === linkToDelete.id)).toBe(false);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  // Property 18: Link Rendering Reflects State
  // **Validates: Requirements 9.4, 10.1, 10.3**
  test('Property 18: Link Rendering Reflects State', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.tuple(validLinkNameArbitrary(), validUrlArbitrary()),
          { minLength: 1, maxLength: 10 }
        ),
        (linkPairs) => {
          // Clear storage and add links
          global.Storage.data = {};
          const links = linkPairs.map(([name, url]) => addLink(name, url));
          
          // Create DOM elements for each link
          const linkElements = links.map(link => createLinkElement(link));
          
          // Verify each link element
          linkElements.forEach((element, index) => {
            const link = links[index];
            
            // Check that element is a div with correct class
            expect(element.tagName).toBe('DIV');
            expect(element.className).toBe('link-item');
            
            // Check for link button (anchor tag)
            const linkButton = element.querySelector('.link-button');
            expect(linkButton).not.toBeNull();
            expect(linkButton.tagName).toBe('A');
            expect(linkButton.textContent).toBe(link.name);
            expect(linkButton.href).toBe(link.url);
            expect(linkButton.target).toBe('_blank');
            expect(linkButton.rel).toBe('noopener noreferrer');
            
            // Check for delete button
            const deleteButton = element.querySelector('.link-delete-btn');
            expect(deleteButton).not.toBeNull();
            expect(deleteButton.tagName).toBe('BUTTON');
          });
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  // Property 20: Loaded Links Display Correctly
  // **Validates: Requirements 12.2**
  test('Property 20: Loaded Links Display Correctly', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.tuple(validLinkNameArbitrary(), validUrlArbitrary()),
          { minLength: 1, maxLength: 10 }
        ),
        (linkPairs) => {
          // Clear storage and add links
          global.Storage.data = {};
          const addedLinks = linkPairs.map(([name, url]) => addLink(name, url));
          
          // Simulate loading from storage
          const loadedLinks = getLinks();
          
          // Verify loaded links match added links
          expect(loadedLinks.length).toBe(addedLinks.length);
          
          // Create DOM elements for loaded links
          const linkElements = loadedLinks.map(link => createLinkElement(link));
          
          // Verify each loaded link displays correctly
          linkElements.forEach((element, index) => {
            const link = loadedLinks[index];
            const originalLink = addedLinks[index];
            
            // Check link button displays correct name
            const linkButton = element.querySelector('.link-button');
            expect(linkButton).not.toBeNull();
            expect(linkButton.textContent).toBe(originalLink.name);
            expect(linkButton.href).toBe(originalLink.url);
            expect(linkButton.target).toBe('_blank');
            expect(linkButton.rel).toBe('noopener noreferrer');
          });
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
