// ===== ELECTION DATA MANAGEMENT =====

// Define all variables and functions at the top to avoid undefined errors
let electionData = {
    candidates: [
        { id: 1, name: "Alex Johnson", party: "Student Progressive Party", platform: "Focus on academic reforms and campus facilities", votes: 0, color: "#1a2980" },
        { id: 2, name: "Maria Garcia", party: "Campus Unity Alliance", platform: "Promoting diversity and student welfare", votes: 0, color: "#26d0ce" },
        { id: 3, name: "David Chen", party: "Academic Reform Front", platform: "Technology integration and research funding", votes: 0, color: "#ff8c00" },
        { id: 4, name: "Samantha Williams", party: "Green Campus Initiative", platform: "Sustainability and environmental awareness", votes: 0, color: "#4CAF50" }
    ],
    totalVotes: 0,
    hasVoted: {}, // Track which users have voted { voterId: true/false }
    votes: [], // Store individual vote records
    lastUpdated: null,
    votingStartTime: new Date().toISOString(),
    votingEndTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString() // 2 days from now
};

// User management
let currentUser = {
    id: "",
    name: "",
    role: "guest", // guest, voter, admin
    isLoggedIn: false,
    hasVoted: false,
    selectedCandidate: null,
    loginTime: null
};

// Demo voters data
const demoVoters = {
    "V2023001": { password: "vote123", name: "John Smith" },
    "V2023002": { password: "vote123", name: "Sarah Johnson" },
    "V2023003": { password: "vote123", name: "Michael Chen" },
    "V2023004": { password: "vote123", name: "Emma Williams" }
};

// Admin credentials
const adminCredentials = {
    username: "admin",
    password: "admin123"
};

// DOM Elements (will be initialized when DOM loads)
let currentUserDisplay, totalVotesCount, candidatesCount, votingStatus, securityLevel, footerRole;
let currentVoterName, currentVotingStatus, candidatesContainer, votingContent, alreadyVotedSection, votingTimeRemaining;
let loginMessage, adminLoginMessage, votingSubtitle;
let confirmationVoterId, confirmationVoterName, confirmationCandidateName, confirmationTime, confirmationReference;
let resultsTotalVotes, resultsVotingPercentage, resultsLeadingCandidate, resultsUpdateTime, resultsChart;
let adminNameDisplay, lastUpdatedTime, totalVotesChange, leadingVotes, resultsActiveToday, votersTodayChange;
let resultsTableBody, recentActivity, resetModal;

// Security settings
let securityEnabled = false;

// ===== INITIALIZATION FUNCTIONS =====

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize DOM element references
    initializeDOMElements();
    
    // Load data from localStorage
    loadElectionData();
    
    // Set up event listeners
    setupEventListeners();
    
    // Initialize UI
    initializeUI();
    
    // Apply security measures if needed
    applySecurityMeasures();
    
    // Show home page by default
    showPage('home');
});

// Initialize all DOM element references
function initializeDOMElements() {
    currentUserDisplay = document.getElementById('current-user-display');
    totalVotesCount = document.getElementById('total-votes-count');
    candidatesCount = document.getElementById('candidates-count');
    votingStatus = document.getElementById('voting-status');
    securityLevel = document.getElementById('security-level');
    footerRole = document.getElementById('footer-role');
    
    currentVoterName = document.getElementById('current-voter-name');
    currentVotingStatus = document.getElementById('current-voting-status');
    candidatesContainer = document.getElementById('candidates-container');
    votingContent = document.getElementById('voting-content');
    alreadyVotedSection = document.getElementById('already-voted-section');
    votingTimeRemaining = document.getElementById('voting-time-remaining');
    
    loginMessage = document.getElementById('login-message');
    adminLoginMessage = document.getElementById('admin-login-message');
    votingSubtitle = document.getElementById('voting-subtitle');
    
    confirmationVoterId = document.getElementById('confirmation-voter-id');
    confirmationVoterName = document.getElementById('confirmation-voter-name');
    confirmationCandidateName = document.getElementById('confirmation-candidate-name');
    confirmationTime = document.getElementById('confirmation-time');
    confirmationReference = document.getElementById('confirmation-reference');
    
    adminNameDisplay = document.getElementById('admin-name-display');
    lastUpdatedTime = document.getElementById('last-updated-time');
    resultsTotalVotes = document.getElementById('results-total-votes');
    resultsVotingPercentage = document.getElementById('results-voting-percentage');
    resultsLeadingCandidate = document.getElementById('results-leading-candidate');
    resultsUpdateTime = document.getElementById('results-update-time');
    totalVotesChange = document.getElementById('total-votes-change');
    leadingVotes = document.getElementById('leading-votes');
    resultsActiveToday = document.getElementById('results-active-today');
    votersTodayChange = document.getElementById('voters-today-change');
    
    resultsChart = document.getElementById('results-chart');
    resultsTableBody = document.getElementById('results-table-body');
    recentActivity = document.getElementById('recent-activity');
    
    resetModal = document.getElementById('reset-modal');
}

// Set up all event listeners
function setupEventListeners() {
    // Navigation links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const pageId = this.getAttribute('data-page');
            showPage(pageId);
            
            // Update active nav link
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // Login form submission on Enter key
    document.getElementById('voter-password')?.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            loginVoter();
        }
    });
    
    document.getElementById('admin-password')?.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            loginAdmin();
        }
    });
    
    // Modal close on escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeModal();
        }
    });
}

// Initialize UI components
function initializeUI() {
    // Update candidate count
    candidatesCount.textContent = electionData.candidates.length;
    
    // Update user display
    updateUserDisplay();
    
    // Render candidates
    renderCandidates();
    
    // Update home stats
    updateHomeStats();
    
    // Update voting time remaining
    updateVotingTimeRemaining();
    
    // Update navigation based on user role
    updateNavigation();
}

// ===== PAGE NAVIGATION =====

// Show/hide pages (SPA navigation)
function showPage(pageId) {
    // Check access permissions
    if (!checkPageAccess(pageId)) {
        showMessage('Access Denied: You do not have permission to view this page.', 'error');
        return;
    }
    
    // Hide all pages
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => {
        page.classList.remove('active');
    });
    
    // Show the selected page
    const activePage = document.getElementById(pageId);
    if (activePage) {
        activePage.classList.add('active');
        
        // Update page-specific content
        switch(pageId) {
            case 'home':
                updateHomeStats();
                updateVotingTimeRemaining();
                break;
            case 'login':
                resetLoginForm();
                break;
            case 'admin-login':
                resetAdminLoginForm();
                break;
            case 'voting':
                updateVotingPage();
                break;
            case 'confirmation':
                updateConfirmationPage();
                break;
            case 'results':
                updateResultsPage();
                break;
        }
        
        // Update navigation active state
        updateNavActiveState(pageId);
        
        // Apply security measures if needed
        applySecurityMeasures();
    }
}

// Check if user has access to a page
function checkPageAccess(pageId) {
    switch(pageId) {
        case 'results':
            // Only admins can access results
            return currentUser.role === 'admin';
        case 'voting':
        case 'confirmation':
            // Only voters can access voting pages
            return currentUser.role === 'voter';
        case 'admin-login':
            // Everyone can access admin login page
            return true;
        case 'login':
            // Everyone can access voter login page
            return true;
        case 'home':
            // Everyone can access home page
            return true;
        default:
            return false;
    }
}

// Update navigation active state
function updateNavActiveState(pageId) {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        if (link.getAttribute('data-page') === pageId) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// Update navigation based on user role
function updateNavigation() {
    const adminNavItem = document.getElementById('admin-nav-item');
    const resultsNavItem = document.getElementById('results-nav-item');
    const logoutNavItem = document.getElementById('logout-nav-item');
    
    // Show/hide navigation items based on user role
    if (currentUser.role === 'admin') {
        adminNavItem.style.display = 'none'; // Hide admin login when already admin
        resultsNavItem.style.display = 'list-item';
        logoutNavItem.style.display = 'list-item';
    } else if (currentUser.role === 'voter') {
        adminNavItem.style.display = 'list-item';
        resultsNavItem.style.display = 'none';
        logoutNavItem.style.display = 'list-item';
    } else {
        adminNavItem.style.display = 'list-item';
        resultsNavItem.style.display = 'none';
        logoutNavItem.style.display = 'none';
    }
}

// ===== DATA MANAGEMENT =====

// Load election data from localStorage
function loadElectionData() {
    const savedData = localStorage.getItem('electionData');
    if (savedData) {
        electionData = JSON.parse(savedData);
    }
    
    // Load current user data
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
    }
    
    // Initialize lastUpdated if not present
    if (!electionData.lastUpdated) {
        electionData.lastUpdated = new Date().toISOString();
        saveElectionData();
    }
    
    // Initialize voting times if not present
    if (!electionData.votingStartTime) {
        electionData.votingStartTime = new Date().toISOString();
        electionData.votingEndTime = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();
        saveElectionData();
    }
}

// Save election data to localStorage
function saveElectionData() {
    electionData.lastUpdated = new Date().toISOString();
    localStorage.setItem('electionData', JSON.stringify(electionData));
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
}

// ===== USER MANAGEMENT =====

// Update user display in header and footer
function updateUserDisplay() {
    if (currentUser.isLoggedIn) {
        if (currentUser.role === 'admin') {
            currentUserDisplay.textContent = `Admin: ${currentUser.name}`;
            currentUserDisplay.style.color = '#ff416c';
            footerRole.textContent = `Current Role: Administrator`;
        } else if (currentUser.role === 'voter') {
            currentUserDisplay.textContent = `Voter: ${currentUser.name}`;
            currentUserDisplay.style.color = '#4CAF50';
            footerRole.textContent = `Current Role: Voter`;
        }
    } else {
        currentUserDisplay.textContent = 'Guest';
        currentUserDisplay.style.color = '#fff';
        footerRole.textContent = 'Current Role: Guest';
    }
    
    // Update navigation
    updateNavigation();
}

// Voter login function
function loginVoter() {
    const voterId = document.getElementById('voter-id').value.trim();
    const password = document.getElementById('voter-password').value.trim();
    const voterName = document.getElementById('voter-name').value.trim();
    
    // Validate inputs
    if (!voterId || !password || !voterName) {
        showLoginMessage('Please fill in all fields.', 'error');
        return;
    }
    
    // Check if voting is still open
    const now = new Date();
    const votingEnd = new Date(electionData.votingEndTime);
    if (now > votingEnd) {
        showLoginMessage('Voting has ended. No more votes can be cast.', 'error');
        return;
    }
    
    // Check demo credentials
    if (demoVoters[voterId]) {
        if (demoVoters[voterId].password !== password) {
            showLoginMessage('Invalid password. Please try again.', 'error');
            return;
        }
        
        // Name validation for demo (in real app, would check against database)
        if (voterName.toLowerCase() !== demoVoters[voterId].name.toLowerCase()) {
            showLoginMessage('Name does not match voter ID. Please check and try again.', 'error');
            return;
        }
    } else {
        // For demo purposes, allow any voter ID starting with V2023
        if (!voterId.startsWith('V2023')) {
            showLoginMessage('Invalid voter ID format. Demo IDs start with V2023.', 'error');
            return;
        }
        
        if (password !== 'vote123') {
            showLoginMessage('Invalid password. Demo password is "vote123".', 'error');
            return;
        }
    }
    
    // Set current user as voter
    currentUser.id = voterId;
    currentUser.name = voterName;
    currentUser.role = 'voter';
    currentUser.isLoggedIn = true;
    currentUser.loginTime = new Date().toISOString();
    
    // Check if this user has already voted
    currentUser.hasVoted = electionData.hasVoted[voterId] || false;
    
    // Update UI
    updateUserDisplay();
    showLoginMessage('Login successful! Redirecting to voting page...', 'success');
    
    // Save user data
    saveElectionData();
    
    // Redirect to voting page after delay
    setTimeout(() => {
        showPage('voting');
    }, 1500);
}

// Admin login function
function loginAdmin() {
    const username = document.getElementById('admin-username').value.trim();
    const password = document.getElementById('admin-password').value.trim();
    
    // Validate inputs
    if (!username || !password) {
        showAdminLoginMessage('Please fill in all fields.', 'error');
        return;
    }
    
    // Check admin credentials
    if (username === adminCredentials.username && password === adminCredentials.password) {
        // Set current user as admin
        currentUser.id = 'admin';
        currentUser.name = 'Administrator';
        currentUser.role = 'admin';
        currentUser.isLoggedIn = true;
        currentUser.loginTime = new Date().toISOString();
        currentUser.hasVoted = false;
        
        // Update UI
        updateUserDisplay();
        showAdminLoginMessage('Admin login successful! Redirecting to results dashboard...', 'success');
        
        // Save user data
        saveElectionData();
        
        // Redirect to results page after delay
        setTimeout(() => {
            showPage('results');
        }, 1500);
    } else {
        showAdminLoginMessage('Invalid admin credentials. Please try again.', 'error');
    }
}

// Logout user
function logoutUser() {
    // Clear current user
    currentUser = {
        id: "",
        name: "",
        role: "guest",
        isLoggedIn: false,
        hasVoted: false,
        selectedCandidate: null,
        loginTime: null
    };
    
    // Remove security measures
    securityEnabled = false;
    removeSecurityMeasures();
    
    // Update UI
    updateUserDisplay();
    
    // Save user data
    saveElectionData();
    
    // Show home page
    showPage('home');
    
    // Show logout message
    showMessage('You have been logged out successfully.', 'info');
}

// Show login message
function showLoginMessage(message, type) {
    if (!loginMessage) return;
    
    loginMessage.textContent = message;
    loginMessage.className = 'message ' + type;
    
    // Clear message after 5 seconds
    setTimeout(() => {
        if (loginMessage) {
            loginMessage.textContent = '';
            loginMessage.className = 'message';
        }
    }, 5000);
}

// Show admin login message
function showAdminLoginMessage(message, type) {
    if (!adminLoginMessage) return;
    
    adminLoginMessage.textContent = message;
    adminLoginMessage.className = 'message ' + type;
    
    // Clear message after 5 seconds
    setTimeout(() => {
        if (adminLoginMessage) {
            adminLoginMessage.textContent = '';
            adminLoginMessage.className = 'message';
        }
    }, 5000);
}

// Show general message
function showMessage(message, type) {
    // Create temporary message element
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    messageDiv.style.position = 'fixed';
    messageDiv.style.top = '20px';
    messageDiv.style.right = '20px';
    messageDiv.style.zIndex = '1002';
    messageDiv.style.maxWidth = '300px';
    messageDiv.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
    messageDiv.style.animation = 'fadeIn 0.3s ease';
    
    document.body.appendChild(messageDiv);
    
    // Remove message after 5 seconds
    setTimeout(() => {
        messageDiv.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
            if (messageDiv.parentElement) {
                messageDiv.remove();
            }
        }, 300);
    }, 5000);
}

// Reset login form
function resetLoginForm() {
    if (document.getElementById('voter-id')) {
        document.getElementById('voter-id').value = '';
        document.getElementById('voter-password').value = '';
        document.getElementById('voter-name').value = '';
    }
    if (loginMessage) {
        loginMessage.textContent = '';
        loginMessage.className = 'message';
    }
}

// Reset admin login form
function resetAdminLoginForm() {
    if (document.getElementById('admin-username')) {
        document.getElementById('admin-username').value = '';
        document.getElementById('admin-password').value = '';
    }
    if (adminLoginMessage) {
        adminLoginMessage.textContent = '';
        adminLoginMessage.className = 'message';
    }
}

// ===== VOTING FUNCTIONS =====

// Update voting page based on user status
function updateVotingPage() {
    if (currentUser.role === 'voter' && currentUser.isLoggedIn) {
        currentVoterName.textContent = currentUser.name;
        
        if (currentUser.hasVoted) {
            currentVotingStatus.textContent = 'Already Voted';
            currentVotingStatus.style.color = '#4CAF50';
            votingContent.style.display = 'none';
            alreadyVotedSection.style.display = 'block';
            votingSubtitle.textContent = 'You have already cast your vote';
        } else {
            currentVotingStatus.textContent = 'Eligible to Vote';
            currentVotingStatus.style.color = '#26d0ce';
            votingContent.style.display = 'block';
            alreadyVotedSection.style.display = 'none';
            votingSubtitle.textContent = 'Select your preferred candidate';
        }
    } else {
        currentVoterName.textContent = 'Not logged in';
        currentVotingStatus.textContent = 'Please login first';
        currentVotingStatus.style.color = '#ff416c';
        votingContent.style.display = 'block';
        alreadyVotedSection.style.display = 'none';
        votingSubtitle.textContent = 'Please login as voter to vote';
        
        // If not logged in as voter, redirect to login
        if (currentUser.role !== 'voter') {
            setTimeout(() => {
                showPage('login');
            }, 1000);
        }
    }
    
    // Update voting time remaining
    updateVotingTimeRemaining();
    
    // Render candidates
    renderCandidates();
}

// Update voting time remaining
function updateVotingTimeRemaining() {
    if (!votingTimeRemaining) return;
    
    const now = new Date();
    const votingEnd = new Date(electionData.votingEndTime);
    const timeDiff = votingEnd - now;
    
    if (timeDiff <= 0) {
        votingTimeRemaining.textContent = 'Voting has ended';
        votingTimeRemaining.style.color = '#ff416c';
        votingStatus.textContent = 'Closed';
        votingStatus.style.color = '#ff416c';
    } else {
        const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        
        if (days > 0) {
            votingTimeRemaining.textContent = `Election ends in ${days} day${days > 1 ? 's' : ''}`;
        } else if (hours > 0) {
            votingTimeRemaining.textContent = `Election ends in ${hours} hour${hours > 1 ? 's' : ''}`;
        } else {
            const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
            votingTimeRemaining.textContent = `Election ends in ${minutes} minute${minutes > 1 ? 's' : ''}`;
        }
        
        votingTimeRemaining.style.color = '#26d0ce';
        votingStatus.textContent = 'Open';
        votingStatus.style.color = '#4CAF50';
    }
}

// Render candidates on voting page
function renderCandidates() {
    if (!candidatesContainer) return;
    
    candidatesContainer.innerHTML = '';
    
    electionData.candidates.forEach(candidate => {
        const candidateCard = document.createElement('div');
        candidateCard.className = 'candidate-card';
        candidateCard.dataset.id = candidate.id;
        
        candidateCard.innerHTML = `
            <div class="candidate-header">
                <div class="candidate-name">${candidate.name}</div>
                <div class="candidate-party">${candidate.party}</div>
            </div>
            <div class="candidate-body">
                <p class="candidate-platform">${candidate.platform}</p>
                <div class="candidate-stats">
                    <p><i class="fas fa-chart-line"></i> Vote count hidden during voting</p>
                </div>
                <button class="vote-btn" onclick="selectCandidate(${candidate.id})" 
                        ${currentUser.hasVoted || !currentUser.isLoggedIn || currentUser.role !== 'voter' ? 'disabled' : ''}>
                    <i class="fas fa-vote-yea"></i> 
                    ${currentUser.hasVoted ? 'Already Voted' : (currentUser.role === 'voter' ? 'Vote Now' : 'Login to Vote')}
                </button>
            </div>
        `;
        
        candidatesContainer.appendChild(candidateCard);
    });
}

// Select a candidate for voting
function selectCandidate(candidateId) {
    // Check if user is logged in as voter
    if (currentUser.role !== 'voter' || !currentUser.isLoggedIn) {
        showMessage('Please login as voter first to vote.', 'error');
        showPage('login');
        return;
    }
    
    // Check if voting is still open
    const now = new Date();
    const votingEnd = new Date(electionData.votingEndTime);
    if (now > votingEnd) {
        showMessage('Voting has ended. No more votes can be cast.', 'error');
        return;
    }
    
    // Check if user has already voted
    if (currentUser.hasVoted) {
        showMessage('You have already voted. You cannot vote again.', 'error');
        showPage('confirmation');
        return;
    }
    
    // Store selected candidate
    currentUser.selectedCandidate = candidateId;
    
    // Highlight selected candidate
    const candidateCards = document.querySelectorAll('.candidate-card');
    candidateCards.forEach(card => {
        card.classList.remove('selected');
    });
    
    const selectedCard = document.querySelector(`.candidate-card[data-id="${candidateId}"]`);
    if (selectedCard) {
        selectedCard.classList.add('selected');
    }
    
    // Ask for confirmation
    const candidate = electionData.candidates.find(c => c.id === candidateId);
    const confirmVote = confirm(`CONFIRM YOUR VOTE\n\nAre you sure you want to vote for:\n\n${candidate.name}\n${candidate.party}\n\nThis action cannot be undone.`);
    
    if (confirmVote) {
        castVote(candidateId);
    } else {
        // Deselect if user cancels
        if (selectedCard) {
            selectedCard.classList.remove('selected');
        }
        currentUser.selectedCandidate = null;
    }
}

// Cast vote for selected candidate
function castVote(candidateId) {
    // Find the candidate
    const candidateIndex = electionData.candidates.findIndex(c => c.id === candidateId);
    
    if (candidateIndex !== -1) {
        // Update vote count
        electionData.candidates[candidateIndex].votes++;
        electionData.totalVotes++;
        
        // Mark user as voted
        electionData.hasVoted[currentUser.id] = true;
        currentUser.hasVoted = true;
        
        // Record the vote
        const voteRecord = {
            voterId: currentUser.id,
            voterName: currentUser.name,
            candidateId: candidateId,
            candidateName: electionData.candidates[candidateIndex].name,
            timestamp: new Date().toISOString(),
            voteId: 'VOTE-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9)
        };
        
        electionData.votes.push(voteRecord);
        
        // Save to localStorage
        saveElectionData();
        
        // Enable security measures for voters
        if (currentUser.role === 'voter') {
            securityEnabled = true;
            applySecurityMeasures();
        }
        
        // Show confirmation page
        showPage('confirmation');
    }
}

// Update confirmation page with vote details
function updateConfirmationPage() {
    if (currentUser.selectedCandidate) {
        const candidate = electionData.candidates.find(c => c.id === currentUser.selectedCandidate);
        const voteRecord = electionData.votes.find(v => v.voterId === currentUser.id);
        
        confirmationVoterId.textContent = currentUser.id;
        confirmationVoterName.textContent = currentUser.name;
        confirmationCandidateName.textContent = `${candidate.name} (${candidate.party})`;
        confirmationTime.textContent = new Date().toLocaleString();
        confirmationReference.textContent = voteRecord ? voteRecord.voteId : 'N/A';
    }
}

// ===== RESULTS PAGE FUNCTIONS (ADMIN ONLY) =====

// Update results page
function updateResultsPage() {
    // Only admins can access this page
    if (currentUser.role !== 'admin') {
        showMessage('Access Denied: Admin privileges required.', 'error');
        showPage('home');
        return;
    }
    
    if (!resultsTotalVotes) return;
    
    // Update admin info
    adminNameDisplay.textContent = currentUser.name;
    lastUpdatedTime.textContent = new Date(electionData.lastUpdated).toLocaleTimeString();
    
    // Update summary
    resultsTotalVotes.textContent = electionData.totalVotes;
    
    // Calculate voting percentage (assuming 1000 eligible voters for demo)
    const eligibleVoters = 1000;
    const percentage = Math.round((electionData.totalVotes / eligibleVoters) * 100);
    resultsVotingPercentage.textContent = `${percentage}%`;
    
    // Find leading candidate
    let leadingCandidate = { name: 'None', votes: 0 };
    electionData.candidates.forEach(candidate => {
        if (candidate.votes > leadingCandidate.votes) {
            leadingCandidate = { name: candidate.name, votes: candidate.votes };
        }
    });
    
    resultsLeadingCandidate.textContent = leadingCandidate.name;
    leadingVotes.textContent = `${leadingCandidate.votes} votes`;
    
    // Calculate votes today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const votesToday = electionData.votes.filter(vote => {
        const voteDate = new Date(vote.timestamp);
        return voteDate >= today;
    }).length;
    
    resultsActiveToday.textContent = votesToday;
    
    // Calculate change from yesterday (simulated)
    const votesYesterday = Math.floor(electionData.totalVotes * 0.7); // Simulated
    const changeToday = votesToday - votesYesterday;
    votersTodayChange.textContent = changeToday >= 0 ? `+${changeToday} today` : `${changeToday} today`;
    
    // Total votes change (simulated)
    const totalChange = Math.floor(electionData.totalVotes * 0.1); // Simulated
    totalVotesChange.textContent = totalChange >= 0 ? `+${totalChange} today` : `${totalChange} today`;
    
    // Update results chart
    updateResultsChart();
    
    // Update results table
    updateResultsTable();
    
    // Update recent activity
    updateRecentActivity();
}

// Update results chart
function updateResultsChart() {
    if (!resultsChart) return;
    
    resultsChart.innerHTML = '';
    
    // Sort candidates by votes (descending)
    const sortedCandidates = [...electionData.candidates].sort((a, b) => b.votes - a.votes);
    
    // Find maximum votes for percentage calculation
    const maxVotes = Math.max(...sortedCandidates.map(c => c.votes), 1);
    
    sortedCandidates.forEach(candidate => {
        const percentage = electionData.totalVotes > 0 ? 
            Math.round((candidate.votes / electionData.totalVotes) * 100) : 0;
        
        const barWidth = maxVotes > 0 ? (candidate.votes / maxVotes) * 100 : 0;
        
        const resultItem = document.createElement('div');
        resultItem.className = 'result-item';
        
        resultItem.innerHTML = `
            <div class="result-info">
                <span class="candidate-result-name">${candidate.name} (${candidate.party})</span>
                <span class="candidate-result-votes">${candidate.votes} votes (${percentage}%)</span>
            </div>
            <div class="result-bar">
                <div class="bar-fill" style="width: ${barWidth}%; background: linear-gradient(90deg, ${candidate.color}, ${candidate.color}aa);">
                    ${percentage > 5 ? `${percentage}%` : ''}
                </div>
            </div>
        `;
        
        resultsChart.appendChild(resultItem);
    });
}

// Update results table
function updateResultsTable() {
    if (!resultsTableBody) return;
    
    resultsTableBody.innerHTML = '';
    
    // Sort candidates by votes (descending)
    const sortedCandidates = [...electionData.candidates].sort((a, b) => b.votes - a.votes);
    
    sortedCandidates.forEach((candidate, index) => {
        const percentage = electionData.totalVotes > 0 ? 
            Math.round((candidate.votes / electionData.totalVotes) * 100) : 0;
        
        let status = '';
        if (index === 0 && candidate.votes > 0) {
            status = '<span style="color: #4CAF50; font-weight: bold;">Leading</span>';
        } else if (candidate.votes > 0) {
            status = '<span style="color: #26d0ce;">Active</span>';
        } else {
            status = '<span style="color: #6c757d;">No Votes</span>';
        }
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${candidate.name}</td>
            <td>${candidate.party}</td>
            <td><strong>${candidate.votes}</strong></td>
            <td>${percentage}%</td>
            <td>${status}</td>
        `;
        
        resultsTableBody.appendChild(row);
    });
}

// Update recent activity
function updateRecentActivity() {
    if (!recentActivity) return;
    
    recentActivity.innerHTML = '';
    
    // Get recent votes (last 10)
    const recentVotes = [...electionData.votes]
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 10);
    
    if (recentVotes.length === 0) {
        const noActivity = document.createElement('div');
        noActivity.className = 'activity-item';
        noActivity.innerHTML = `
            <i class="fas fa-info-circle"></i>
            <div>
                <p><strong>No voting activity yet</strong></p>
                <p>Votes will appear here as they are cast</p>
            </div>
        `;
        recentActivity.appendChild(noActivity);
        return;
    }
    
    recentVotes.forEach(vote => {
        const voteTime = new Date(vote.timestamp);
        const timeAgo = getTimeAgo(voteTime);
        
        const activityItem = document.createElement('div');
        activityItem.className = 'activity-item';
        activityItem.innerHTML = `
            <i class="fas fa-user-check"></i>
            <div>
                <p><strong>${vote.voterName}</strong> voted for ${vote.candidateName}</p>
                <p style="color: #6c757d; font-size: 0.9rem;">${timeAgo} • ID: ${vote.voterId}</p>
            </div>
        `;
        
        recentActivity.appendChild(activityItem);
    });
}

// Get time ago string
function getTimeAgo(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) {
        return 'Just now';
    } else if (diffMins < 60) {
        return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    } else if (diffHours < 24) {
        return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else {
        return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    }
}

// Refresh results
function refreshResults() {
    updateResultsPage();
    
    // Show refresh notification
    const refreshBtn = document.querySelector('.btn-refresh');
    if (refreshBtn) {
        const originalHTML = refreshBtn.innerHTML;
        refreshBtn.innerHTML = '<i class="fas fa-check"></i> Refreshed';
        refreshBtn.style.background = '#4CAF50';
        
        setTimeout(() => {
            refreshBtn.innerHTML = originalHTML;
            refreshBtn.style.background = '';
        }, 1500);
    }
    
    showMessage('Results refreshed successfully.', 'success');
}

// Export results as text file
function exportResults() {
    let exportText = 'ELECTION RESULTS REPORT\n';
    exportText += '=======================\n\n';
    exportText += `Report Generated: ${new Date().toLocaleString()}\n`;
    exportText += `Generated By: ${currentUser.name} (${currentUser.role})\n`;
    exportText += `Total Votes: ${electionData.totalVotes}\n\n`;
    exportText += 'CANDIDATE RESULTS:\n';
    exportText += '------------------\n';
    
    // Sort candidates by votes
    const sortedCandidates = [...electionData.candidates].sort((a, b) => b.votes - a.votes);
    
    sortedCandidates.forEach(candidate => {
        const percentage = electionData.totalVotes > 0 ? 
            Math.round((candidate.votes / electionData.totalVotes) * 100) : 0;
        exportText += `${candidate.name} (${candidate.party}): ${candidate.votes} votes (${percentage}%)\n`;
    });
    
    exportText += '\nVOTE RECORDS (LAST 100):\n';
    exportText += '------------------------\n';
    const recentVotes = [...electionData.votes]
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 100);
    
    recentVotes.forEach((vote, index) => {
        exportText += `${index + 1}. ${vote.voterName} (${vote.voterId}) voted for ${vote.candidateName} at ${new Date(vote.timestamp).toLocaleString()}\n`;
    });
    
    // Create download link
    const blob = new Blob([exportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `election-results-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showMessage('Results exported successfully.', 'success');
}

// Show reset confirmation modal
function showResetConfirmation() {
    if (resetModal) {
        resetModal.classList.add('active');
        document.getElementById('admin-password-confirm').value = '';
    }
}

// Close modal
function closeModal() {
    if (resetModal) {
        resetModal.classList.remove('active');
    }
}

// Reset all votes (admin function)
function resetAllVotes() {
    const password = document.getElementById('admin-password-confirm').value.trim();
    
    // Verify admin password
    if (password !== adminCredentials.password) {
        showMessage('Invalid admin password. Reset failed.', 'error');
        return;
    }
    
    // Reset all votes
    electionData.candidates.forEach(candidate => {
        candidate.votes = 0;
    });
    
    electionData.totalVotes = 0;
    electionData.hasVoted = {};
    electionData.votes = [];
    
    // Reset voting times
    electionData.votingStartTime = new Date().toISOString();
    electionData.votingEndTime = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();
    
    // Save to localStorage
    saveElectionData();
    
    // Close modal
    closeModal();
    
    // Update UI
    updateResultsPage();
    updateHomeStats();
    
    showMessage('Election data reset successfully. Voting is now open.', 'success');
}

// ===== HOME PAGE FUNCTIONS =====

// Update home page statistics
function updateHomeStats() {
    if (!totalVotesCount) return;
    
    totalVotesCount.textContent = electionData.totalVotes;
    
    // Update security level based on votes
    if (electionData.totalVotes > 50) {
        securityLevel.textContent = 'Very High';
        securityLevel.style.color = '#4CAF50';
    } else if (electionData.totalVotes > 20) {
        securityLevel.textContent = 'High';
        securityLevel.style.color = '#4CAF50';
    } else {
        securityLevel.textContent = 'Medium';
        securityLevel.style.color = '#ff8c00';
    }
}

// ===== SECURITY FUNCTIONS =====

// Apply security measures if user has voted
function applySecurityMeasures() {
    // Apply security only to voters who have voted
    if (currentUser.role === 'voter' && currentUser.hasVoted) {
        securityEnabled = true;
    }
    
    if (securityEnabled) {
        // Disable right-click context menu
        document.addEventListener('contextmenu', disableRightClick);
        
        // Disable developer tools shortcuts
        document.addEventListener('keydown', disableDevToolsShortcuts);
        
        // Disable text selection
        document.body.style.userSelect = 'none';
        document.body.style.webkitUserSelect = 'none';
        
        // Add security overlay warning
        addSecurityWarning();
    } else {
        removeSecurityMeasures();
    }
}

// Remove security measures
function removeSecurityMeasures() {
    // Re-enable right-click
    document.removeEventListener('contextmenu', disableRightClick);
    
    // Re-enable keyboard shortcuts
    document.removeEventListener('keydown', disableDevToolsShortcuts);
    
    // Re-enable text selection
    document.body.style.userSelect = 'auto';
    document.body.style.webkitUserSelect = 'auto';
    
    // Remove security warning
    removeSecurityWarning();
}

// Function to disable right-click
function disableRightClick(e) {
    e.preventDefault();
    showSecurityAlert('Right-click is disabled for security reasons.');
    return false;
}

// Function to disable developer tools shortcuts
function disableDevToolsShortcuts(e) {
    // Disable F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U, Ctrl+Shift+C
    const disabledKeys = [
        123, // F12
        73,  // I (with Ctrl+Shift)
        74,  // J (with Ctrl+Shift)
        85,  // U (with Ctrl)
        67   // C (with Ctrl+Shift)
    ];
    
    if (
        disabledKeys.includes(e.keyCode) ||
        (e.ctrlKey && e.shiftKey && [73, 74, 67].includes(e.keyCode)) ||
        (e.ctrlKey && [85].includes(e.keyCode))
    ) {
        e.preventDefault();
        showSecurityAlert('Developer tools are disabled for security.');
        return false;
    }
}

// Show security alert
function showSecurityAlert(message) {
    // Create alert overlay
    const alertOverlay = document.createElement('div');
    alertOverlay.className = 'security-alert';
    alertOverlay.innerHTML = `
        <div class="security-alert-content">
            <i class="fas fa-shield-alt"></i>
            <h3>Security Restriction</h3>
            <p>${message}</p>
            <button onclick="this.parentElement.parentElement.remove()">OK</button>
        </div>
    `;
    
    // Add styles if not already added
    if (!document.querySelector('#security-alert-styles')) {
        const styles = document.createElement('style');
        styles.id = 'security-alert-styles';
        styles.textContent = `
            .security-alert {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.7);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 9999;
            }
            .security-alert-content {
                background: white;
                padding: 2rem;
                border-radius: 10px;
                text-align: center;
                max-width: 400px;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            }
            .security-alert-content i {
                font-size: 3rem;
                color: #ff416c;
                margin-bottom: 1rem;
            }
            .security-alert-content h3 {
                color: #333;
                margin-bottom: 1rem;
            }
            .security-alert-content button {
                background: #1a2980;
                color: white;
                border: none;
                padding: 0.8rem 2rem;
                border-radius: 6px;
                margin-top: 1rem;
                cursor: pointer;
                font-weight: bold;
            }
        `;
        document.head.appendChild(styles);
    }
    
    document.body.appendChild(alertOverlay);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        if (alertOverlay.parentElement) {
            alertOverlay.remove();
        }
    }, 3000);
}

// Add security warning to pages
function addSecurityWarning() {
    // Check if warning already exists
    if (document.querySelector('.security-warning-banner')) return;
    
    const warningBanner = document.createElement('div');
    warningBanner.className = 'security-warning-banner';
    warningBanner.innerHTML = `
        <i class="fas fa-shield-alt"></i>
        <span>SECURITY MODE ACTIVE: UI locked to prevent screenshot-based fraud</span>
    `;
    
    // Add styles if not already added
    if (!document.querySelector('#security-warning-styles')) {
        const styles = document.createElement('style');
        styles.id = 'security-warning-styles';
        styles.textContent = `
            .security-warning-banner {
                position: fixed;
                bottom: 0;
                left: 0;
                width: 100%;
                background: linear-gradient(90deg, #ff416c, #ff4b2b);
                color: white;
                padding: 10px 20px;
                text-align: center;
                font-weight: bold;
                z-index: 9998;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 10px;
                box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.2);
            }
            .security-warning-banner i {
                animation: pulse 2s infinite;
            }
            @keyframes pulse {
                0% { opacity: 1; }
                50% { opacity: 0.5; }
                100% { opacity: 1; }
            }
        `;
        document.head.appendChild(styles);
    }
    
    document.body.appendChild(warningBanner);
}

// Remove security warning
function removeSecurityWarning() {
    const warningBanner = document.querySelector('.security-warning-banner');
    if (warningBanner) {
        warningBanner.remove();
    }
}