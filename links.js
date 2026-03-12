// Links Module
// Manages quick link CRUD operations and UI rendering

const STORAGE_KEY = 'links';

/**
 * Load links from Local Storage
 * @returns {Array} Array of link objects
 */
function loadLinks() {
  const links = Storage.load(STORAGE_KEY);
  return links || [];
}

/**
 * Save links to Local Storage
 * @param {Array} links - Array of link objects to save
 */
function saveLinks(links) {
  Storage.save(STORAGE_KEY, links);
}

/**
 * Generate unique ID for a link
 * @returns {string} Unique ID (timestamp + random)
 */
function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Validate URL format
 * @param {string} url - URL to validate
 * @returns {boolean} True if URL starts with http:// or https://
 */
function validateUrl(url) {
  return typeof url === 'string' && (url.startsWith('http://') || url.startsWith('https://'));
}

/**
 * Validate link name
 * @param {string} name - Link name to validate
 * @returns {boolean} True if name is non-empty after trimming
 */
function validateLinkName(name) {
  return typeof name === 'string' && name.trim().length > 0;
}

/**
 * Add a new link
 * @param {string} name - Link name
 * @param {string} url - Link URL
 * @returns {Object|null} The created link object or null if invalid
 */
function addLink(name, url) {
  if (!validateLinkName(name) || !validateUrl(url)) {
    return null;
  }
  
  const links = loadLinks();
  const newLink = {
    id: generateId(),
    name: name.trim(),
    url: url,
    createdAt: Date.now()
  };
  
  links.push(newLink);
  saveLinks(links);
  
  return newLink;
}

/**
 * Delete a link
 * @param {string} id - Link ID
 * @returns {boolean} True if link was deleted successfully
 */
function deleteLink(id) {
  const links = loadLinks();
  const initialLength = links.length;
  const filteredLinks = links.filter(link => link.id !== id);
  
  if (filteredLinks.length === initialLength) {
    return false;
  }
  
  saveLinks(filteredLinks);
  return true;
}

/**
 * Get all links
 * @returns {Array} Array of all link objects
 */
function getLinks() {
  return loadLinks();
}

// UI State
let linkContainer = null;
let linkNameInput = null;
let linkUrlInput = null;
let linkAddButton = null;

/**
 * Initialize the links module with DOM elements
 * @param {HTMLElement} container - The container element for the links module
 */
function init(container) {
  if (!container) {
    console.error('Links module: container element is required');
    return;
  }
  
  linkContainer = container.querySelector('#link-list');
  linkNameInput = container.querySelector('#link-name-input');
  linkUrlInput = container.querySelector('#link-url-input');
  linkAddButton = container.querySelector('#link-add');
  
  if (!linkContainer || !linkNameInput || !linkUrlInput || !linkAddButton) {
    console.error('Links module: required DOM elements not found');
    return;
  }
  
  // Set up event listeners
  linkAddButton.addEventListener('click', handleAddLink);
  linkNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      handleAddLink();
    }
  });
  linkUrlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      handleAddLink();
    }
  });
  
  // Initial render
  renderLinks();
}

/**
 * Handle adding a new link
 */
function handleAddLink() {
  const name = linkNameInput.value;
  const url = linkUrlInput.value;
  const link = addLink(name, url);
  
  if (link) {
    linkNameInput.value = '';
    linkUrlInput.value = '';
    renderLinks();
  }
}

/**
 * Handle deleting a link
 * @param {string} id - Link ID
 */
function handleDeleteLink(id) {
  deleteLink(id);
  renderLinks();
}

/**
 * Create a DOM element for a link
 * @param {Object} link - Link object
 * @returns {HTMLElement} Link element
 */
function createLinkElement(link) {
  const linkElement = document.createElement('div');
  linkElement.className = 'link-item';
  
  // Link button
  const linkButton = document.createElement('a');
  linkButton.href = link.url;
  linkButton.textContent = link.name;
  linkButton.className = 'link-button';
  linkButton.target = '_blank';
  linkButton.rel = 'noopener noreferrer';
  
  // Delete button
  const deleteButton = document.createElement('button');
  deleteButton.textContent = 'Delete';
  deleteButton.className = 'link-delete-btn';
  deleteButton.addEventListener('click', () => handleDeleteLink(link.id));
  
  // Assemble link element
  linkElement.appendChild(linkButton);
  linkElement.appendChild(deleteButton);
  
  return linkElement;
}

/**
 * Render all links to the DOM
 */
function renderLinks() {
  if (!linkContainer) {
    return;
  }
  
  // Clear existing links
  linkContainer.innerHTML = '';
  
  // Get and render all links
  const links = getLinks();
  links.forEach(link => {
    const linkElement = createLinkElement(link);
    linkContainer.appendChild(linkElement);
  });
}

// Export for browser (global namespace)
if (typeof window !== 'undefined') {
  window.Links = {
    init,
    addLink,
    deleteLink,
    getLinks,
    renderLinks
  };
}

// Export for testing (ES modules)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    addLink,
    deleteLink,
    getLinks,
    validateUrl,
    validateLinkName,
    generateId,
    loadLinks,
    saveLinks,
    init,
    renderLinks,
    createLinkElement
  };
}
