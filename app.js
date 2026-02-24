/**
 * Job Notification Tracker
 * Real preference logic and deterministic match scoring
 */

// ========================================
// Sample Job Data
// ========================================
const sampleJobs = [
    {
        id: 1,
        title: "Senior Frontend Developer",
        company: "TechCorp Inc.",
        location: "San Francisco",
        mode: "Hybrid",
        experience: "Senior",
        description: "We are looking for an experienced Frontend Developer with strong React skills to join our team. You will work on cutting-edge web applications.",
        skills: ["React", "JavaScript", "TypeScript", "CSS", "HTML"],
        source: "LinkedIn",
        postedDaysAgo: 1,
        salary: "$140k - $180k"
    },
    {
        id: 2,
        title: "Full Stack Engineer",
        company: "StartupXYZ",
        location: "Remote",
        mode: "Remote",
        experience: "Mid",
        description: "Join our fast-growing startup as a Full Stack Engineer. Work with React, Node.js, and modern cloud technologies.",
        skills: ["React", "Node.js", "JavaScript", "MongoDB", "AWS"],
        source: "Indeed",
        postedDaysAgo: 3,
        salary: "$100k - $140k"
    },
    {
        id: 3,
        title: "UI/UX Developer",
        company: "DesignHub",
        location: "New York",
        mode: "Onsite",
        experience: "Mid",
        description: "Creative UI/UX Developer needed to build beautiful interfaces. Experience with design systems and component libraries required.",
        skills: ["Figma", "React", "CSS", "JavaScript", "Design Systems"],
        source: "LinkedIn",
        postedDaysAgo: 0,
        salary: "$90k - $120k"
    },
    {
        id: 4,
        title: "Junior Web Developer",
        company: "WebSolutions",
        location: "Austin",
        mode: "Hybrid",
        experience: "Entry",
        description: "Great opportunity for entry-level developers. Learn and grow with our mentorship program while working on real projects.",
        skills: ["HTML", "CSS", "JavaScript", "jQuery"],
        source: "Glassdoor",
        postedDaysAgo: 5,
        salary: "$60k - $80k"
    },
    {
        id: 5,
        title: "Lead Frontend Architect",
        company: "EnterpriseCo",
        location: "Seattle",
        mode: "Hybrid",
        experience: "Lead",
        description: "Looking for a Lead Frontend Architect to drive technical decisions and mentor the engineering team.",
        skills: ["React", "TypeScript", "Architecture", "Leadership", "GraphQL"],
        source: "LinkedIn",
        postedDaysAgo: 2,
        salary: "$180k - $220k"
    },
    {
        id: 6,
        title: "React Native Developer",
        company: "MobileFirst",
        location: "Los Angeles",
        mode: "Onsite",
        experience: "Mid",
        description: "Build cross-platform mobile applications using React Native. Work on apps used by millions of users.",
        skills: ["React Native", "JavaScript", "iOS", "Android", "Redux"],
        source: "Company",
        postedDaysAgo: 4,
        salary: "$110k - $150k"
    },
    {
        id: 7,
        title: "Frontend Engineer - Design Systems",
        company: "BigTech",
        location: "Remote",
        mode: "Remote",
        experience: "Senior",
        description: "Join our design systems team to build and maintain component libraries used across the organization.",
        skills: ["React", "TypeScript", "Storybook", "CSS-in-JS", "Accessibility"],
        source: "LinkedIn",
        postedDaysAgo: 0,
        salary: "$150k - $190k"
    },
    {
        id: 8,
        title: "JavaScript Developer",
        company: "AgencyPro",
        location: "Chicago",
        mode: "Hybrid",
        experience: "Mid",
        description: "Work on diverse client projects using modern JavaScript frameworks. Fast-paced agency environment.",
        skills: ["JavaScript", "Vue.js", "React", "Node.js", "CSS"],
        source: "Indeed",
        postedDaysAgo: 6,
        salary: "$85k - $115k"
    }
];

// ========================================
// State Management
// ========================================
const state = {
    jobs: [...sampleJobs],
    preferences: null,
    filters: {
        keyword: '',
        location: '',
        mode: '',
        experience: '',
        source: ''
    },
    sortBy: 'latest',
    showMatchesOnly: false
};

// ========================================
// LocalStorage Keys
// ========================================
const STORAGE_KEY = 'jobTrackerPreferences';

// ========================================
// DOM Elements
// ========================================
const elements = {};

// ========================================
// Initialization
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    initializeElements();
    loadPreferences();
    setupEventListeners();
    setupNavigation();
    renderJobs();
    updatePreferencesBanner();
});

function initializeElements() {
    // Navigation
    elements.navLinks = document.querySelectorAll('.nav-link');
    elements.pages = document.querySelectorAll('.page');
    
    // Dashboard
    elements.jobsContainer = document.getElementById('jobs-container');
    elements.emptyState = document.getElementById('empty-state');
    elements.jobCountText = document.getElementById('job-count-text');
    elements.preferencesBanner = document.getElementById('preferences-banner');
    
    // Filters
    elements.keywordSearch = document.getElementById('keyword-search');
    elements.locationFilter = document.getElementById('location-filter');
    elements.modeFilter = document.getElementById('mode-filter');
    elements.experienceFilter = document.getElementById('experience-filter');
    elements.sourceFilter = document.getElementById('source-filter');
    elements.sortBy = document.getElementById('sort-by');
    
    // Match Toggle
    elements.showMatchesOnly = document.getElementById('show-matches-only');
    elements.thresholdDisplay = document.getElementById('threshold-display');
    
    // Settings Form
    elements.preferencesForm = document.getElementById('preferences-form');
    elements.roleKeywords = document.getElementById('role-keywords');
    elements.preferredLocations = document.getElementById('preferred-locations');
    elements.preferredModeCheckboxes = document.querySelectorAll('input[name="preferred-mode"]');
    elements.experienceLevel = document.getElementById('experience-level');
    elements.skills = document.getElementById('skills');
    elements.minMatchScore = document.getElementById('min-match-score');
    elements.scoreValue = document.getElementById('score-value');
    elements.clearPreferencesBtn = document.getElementById('clear-preferences');
    elements.saveConfirmation = document.getElementById('save-confirmation');
}

// ========================================
// Navigation
// ========================================
function setupNavigation() {
    elements.navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const pageId = link.dataset.page;
            navigateToPage(pageId);
        });
    });
    
    // Handle hash-based navigation
    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();
}

function handleHashChange() {
    const hash = window.location.hash.slice(1) || 'dashboard';
    navigateToPage(hash);
}

function navigateToPage(pageId) {
    // Update nav links
    elements.navLinks.forEach(link => {
        link.classList.toggle('active', link.dataset.page === pageId);
    });
    
    // Update pages
    elements.pages.forEach(page => {
        page.classList.toggle('active', page.id === `${pageId}-page`);
    });
    
    // Update URL hash
    window.location.hash = pageId;
}

// ========================================
// Preferences Management
// ========================================
function loadPreferences() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            state.preferences = JSON.parse(stored);
            populatePreferencesForm();
        }
    } catch (error) {
        console.error('Error loading preferences:', error);
    }
}

function savePreferences(preferences) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
        state.preferences = preferences;
        return true;
    } catch (error) {
        console.error('Error saving preferences:', error);
        return false;
    }
}

function clearPreferences() {
    try {
        localStorage.removeItem(STORAGE_KEY);
        state.preferences = null;
        elements.preferencesForm.reset();
        elements.scoreValue.textContent = '40';
        return true;
    } catch (error) {
        console.error('Error clearing preferences:', error);
        return false;
    }
}

function populatePreferencesForm() {
    if (!state.preferences) return;
    
    const prefs = state.preferences;
    
    // Role Keywords
    if (prefs.roleKeywords) {
        elements.roleKeywords.value = prefs.roleKeywords.join(', ');
    }
    
    // Preferred Locations
    if (prefs.preferredLocations) {
        Array.from(elements.preferredLocations.options).forEach(option => {
            option.selected = prefs.preferredLocations.includes(option.value);
        });
    }
    
    // Preferred Mode
    if (prefs.preferredMode) {
        elements.preferredModeCheckboxes.forEach(checkbox => {
            checkbox.checked = prefs.preferredMode.includes(checkbox.value);
        });
    }
    
    // Experience Level
    if (prefs.experienceLevel) {
        elements.experienceLevel.value = prefs.experienceLevel;
    }
    
    // Skills
    if (prefs.skills) {
        elements.skills.value = prefs.skills.join(', ');
    }
    
    // Min Match Score
    if (prefs.minMatchScore !== undefined) {
        elements.minMatchScore.value = prefs.minMatchScore;
        elements.scoreValue.textContent = prefs.minMatchScore;
    }
}

function getPreferencesFromForm() {
    const roleKeywordsValue = elements.roleKeywords.value.trim();
    const roleKeywords = roleKeywordsValue 
        ? roleKeywordsValue.split(',').map(k => k.trim()).filter(k => k)
        : [];
    
    const preferredLocations = Array.from(elements.preferredLocations.selectedOptions)
        .map(option => option.value);
    
    const preferredMode = Array.from(elements.preferredModeCheckboxes)
        .filter(checkbox => checkbox.checked)
        .map(checkbox => checkbox.value);
    
    const experienceLevel = elements.experienceLevel.value;
    
    const skillsValue = elements.skills.value.trim();
    const skills = skillsValue
        ? skillsValue.split(',').map(s => s.trim().toLowerCase()).filter(s => s)
        : [];
    
    const minMatchScore = parseInt(elements.minMatchScore.value, 10);
    
    return {
        roleKeywords,
        preferredLocations,
        preferredMode,
        experienceLevel,
        skills,
        minMatchScore
    };
}

// ========================================
// Match Score Engine
// ========================================
/**
 * Calculates match score for a job based on user preferences
 * 
 * Scoring Rules:
 * +25 if any roleKeyword appears in job.title (case-insensitive)
 * +15 if any roleKeyword appears in job.description
 * +15 if job.location matches preferredLocations
 * +10 if job.mode matches preferredMode
 * +10 if job.experience matches experienceLevel
 * +15 if overlap between job.skills and user.skills (any match)
 * +5 if postedDaysAgo <= 2
 * +5 if source is LinkedIn
 * 
 * Cap score at 100
 */
function calculateMatchScore(job) {
    if (!state.preferences) return 0;
    
    const prefs = state.preferences;
    let score = 0;
    
    // +25 if any roleKeyword appears in job.title (case-insensitive)
    if (prefs.roleKeywords && prefs.roleKeywords.length > 0) {
        const titleLower = job.title.toLowerCase();
        const hasKeywordInTitle = prefs.roleKeywords.some(keyword => 
            titleLower.includes(keyword.toLowerCase())
        );
        if (hasKeywordInTitle) score += 25;
        
        // +15 if any roleKeyword appears in job.description
        const descLower = job.description.toLowerCase();
        const hasKeywordInDesc = prefs.roleKeywords.some(keyword => 
            descLower.includes(keyword.toLowerCase())
        );
        if (hasKeywordInDesc) score += 15;
    }
    
    // +15 if job.location matches preferredLocations
    if (prefs.preferredLocations && prefs.preferredLocations.length > 0) {
        if (prefs.preferredLocations.includes(job.location)) score += 15;
    }
    
    // +10 if job.mode matches preferredMode
    if (prefs.preferredMode && prefs.preferredMode.length > 0) {
        if (prefs.preferredMode.includes(job.mode)) score += 10;
    }
    
    // +10 if job.experience matches experienceLevel
    if (prefs.experienceLevel && prefs.experienceLevel === job.experience) {
        score += 10;
    }
    
    // +15 if overlap between job.skills and user.skills (any match)
    if (prefs.skills && prefs.skills.length > 0 && job.skills && job.skills.length > 0) {
        const jobSkillsLower = job.skills.map(s => s.toLowerCase());
        const hasSkillMatch = prefs.skills.some(skill => 
            jobSkillsLower.includes(skill)
        );
        if (hasSkillMatch) score += 15;
    }
    
    // +5 if postedDaysAgo <= 2
    if (job.postedDaysAgo <= 2) score += 5;
    
    // +5 if source is LinkedIn
    if (job.source === 'LinkedIn') score += 5;
    
    // Cap score at 100
    return Math.min(score, 100);
}

function getMatchScoreClass(score) {
    if (score >= 80) return 'match-score-high';      // green
    if (score >= 60) return 'match-score-medium';    // amber
    if (score >= 40) return 'match-score-low';       // neutral
    return 'match-score-subtle';                      // subtle grey
}

// ========================================
// Job Filtering and Sorting
// ========================================
function filterAndSortJobs() {
    let filtered = state.jobs.map(job => ({
        ...job,
        matchScore: calculateMatchScore(job)
    }));
    
    // Apply AND logic for filters
    filtered = filtered.filter(job => {
        // Keyword search (title or description)
        if (state.filters.keyword) {
            const keywordLower = state.filters.keyword.toLowerCase();
            const matchesTitle = job.title.toLowerCase().includes(keywordLower);
            const matchesDesc = job.description.toLowerCase().includes(keywordLower);
            const matchesCompany = job.company.toLowerCase().includes(keywordLower);
            if (!matchesTitle && !matchesDesc && !matchesCompany) return false;
        }
        
        // Location filter
        if (state.filters.location && job.location !== state.filters.location) {
            return false;
        }
        
        // Mode filter
        if (state.filters.mode && job.mode !== state.filters.mode) {
            return false;
        }
        
        // Experience filter
        if (state.filters.experience && job.experience !== state.filters.experience) {
            return false;
        }
        
        // Source filter
        if (state.filters.source && job.source !== state.filters.source) {
            return false;
        }
        
        // Show matches only toggle
        if (state.showMatchesOnly && state.preferences) {
            if (job.matchScore < state.preferences.minMatchScore) {
                return false;
            }
        }
        
        return true;
    });
    
    // Sorting
    switch (state.sortBy) {
        case 'latest':
            filtered.sort((a, b) => a.postedDaysAgo - b.postedDaysAgo);
            break;
        case 'match':
            filtered.sort((a, b) => b.matchScore - a.matchScore);
            break;
        case 'salary':
            filtered.sort((a, b) => extractSalaryValue(b.salary) - extractSalaryValue(a.salary));
            break;
    }
    
    return filtered;
}

function extractSalaryValue(salaryStr) {
    if (!salaryStr) return 0;
    const match = salaryStr.match(/\$(\d+)k/);
    return match ? parseInt(match[1], 10) : 0;
}

// ========================================
// Rendering
// ========================================
function renderJobs() {
    const filteredJobs = filterAndSortJobs();
    
    // Update job count
    elements.jobCountText.textContent = `${filteredJobs.length} job${filteredJobs.length !== 1 ? 's' : ''} found`;
    
    // Show/hide empty state
    if (filteredJobs.length === 0) {
        elements.jobsContainer.classList.add('hidden');
        elements.emptyState.classList.remove('hidden');
    } else {
        elements.jobsContainer.classList.remove('hidden');
        elements.emptyState.classList.add('hidden');
        
        // Render job cards
        elements.jobsContainer.innerHTML = filteredJobs.map(job => createJobCard(job)).join('');
    }
}

function createJobCard(job) {
    const matchScoreClass = getMatchScoreClass(job.matchScore);
    const showScore = state.preferences !== null;
    
    return `
        <article class="job-card" data-job-id="${job.id}">
            <div class="job-header">
                <div>
                    <h3 class="job-title">${escapeHtml(job.title)}</h3>
                    <p class="job-company">${escapeHtml(job.company)}</p>
                </div>
                ${showScore ? `<div class="match-score ${matchScoreClass}">${job.matchScore}</div>` : ''}
            </div>
            
            <div class="job-details">
                <span class="job-tag">
                    <span class="job-tag-icon">📍</span>
                    ${escapeHtml(job.location)}
                </span>
                <span class="job-tag">
                    <span class="job-tag-icon">💼</span>
                    ${escapeHtml(job.mode)}
                </span>
                <span class="job-tag">
                    <span class="job-tag-icon">📊</span>
                    ${escapeHtml(job.experience)}
                </span>
                ${job.salary ? `
                <span class="job-tag">
                    <span class="job-tag-icon">💰</span>
                    ${escapeHtml(job.salary)}
                </span>
                ` : ''}
            </div>
            
            <p class="job-description">${escapeHtml(job.description)}</p>
            
            <div class="job-skills">
                ${job.skills.map(skill => `<span class="skill-tag">${escapeHtml(skill)}</span>`).join('')}
            </div>
            
            <div class="job-footer">
                <span class="job-source">Source: ${escapeHtml(job.source)}</span>
                <span class="job-posted">${job.postedDaysAgo === 0 ? 'Today' : `${job.postedDaysAgo} day${job.postedDaysAgo !== 1 ? 's' : ''} ago`}</span>
            </div>
        </article>
    `;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function updatePreferencesBanner() {
    if (!state.preferences) {
        elements.preferencesBanner.classList.remove('hidden');
    } else {
        elements.preferencesBanner.classList.add('hidden');
    }
}

function updateThresholdDisplay() {
    if (state.preferences) {
        elements.thresholdDisplay.textContent = `(threshold: ${state.preferences.minMatchScore})`;
    } else {
        elements.thresholdDisplay.textContent = '';
    }
}

// ========================================
// Event Listeners
// ========================================
function setupEventListeners() {
    // Filter inputs
    elements.keywordSearch.addEventListener('input', debounce((e) => {
        state.filters.keyword = e.target.value;
        renderJobs();
    }, 300));
    
    elements.locationFilter.addEventListener('change', (e) => {
        state.filters.location = e.target.value;
        renderJobs();
    });
    
    elements.modeFilter.addEventListener('change', (e) => {
        state.filters.mode = e.target.value;
        renderJobs();
    });
    
    elements.experienceFilter.addEventListener('change', (e) => {
        state.filters.experience = e.target.value;
        renderJobs();
    });
    
    elements.sourceFilter.addEventListener('change', (e) => {
        state.filters.source = e.target.value;
        renderJobs();
    });
    
    // Sort
    elements.sortBy.addEventListener('change', (e) => {
        state.sortBy = e.target.value;
        renderJobs();
    });
    
    // Match toggle
    elements.showMatchesOnly.addEventListener('change', (e) => {
        state.showMatchesOnly = e.target.checked;
        renderJobs();
    });
    
    // Settings form
    elements.preferencesForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const preferences = getPreferencesFromForm();
        if (savePreferences(preferences)) {
            showSaveConfirmation();
            updateThresholdDisplay();
            updatePreferencesBanner();
            renderJobs();
        }
    });
    
    // Slider value update
    elements.minMatchScore.addEventListener('input', (e) => {
        elements.scoreValue.textContent = e.target.value;
    });
    
    // Clear preferences
    elements.clearPreferencesBtn.addEventListener('click', () => {
        if (clearPreferences()) {
            updateThresholdDisplay();
            updatePreferencesBanner();
            renderJobs();
        }
    });
}

function showSaveConfirmation() {
    elements.saveConfirmation.classList.remove('hidden');
    setTimeout(() => {
        elements.saveConfirmation.classList.add('hidden');
    }, 3000);
}

// ========================================
// Utilities
// ========================================
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ========================================
// Expose for testing
// ========================================
window.jobTracker = {
    state,
    calculateMatchScore,
    getPreferencesFromForm,
    savePreferences,
    loadPreferences
};
