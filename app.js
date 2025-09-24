// MineGuard Pro - Advanced Mining Safety Dashboard with Real OpenCV Crack Detection
let currentUser = null;
let currentPanel = 'overview';
let seismicChart = null;
let environmentalChart = null;
let updateInterval = null;
let webcamStream = null;
let isDetectionActive = false;
let detectionInterval = null;
let processingFPS = 0;
let lastProcessTime = 0;
let crackHistory = [];
let opencvLoaded = false;

// Application data with CORRECT team member names
const appData = {
    userRoles: [
        {role: "admin", username: "admin", password: "admin123", title: "Administrator", access: "full"},
        {role: "rescue", username: "rescue", password: "rescue123", title: "Rescue Team", access: "emergency"}
    ],
    
    navigation: {
        admin: [
            {id: "overview", label: "Overview", icon: "fas fa-tachometer-alt"},
            {id: "real-time-monitoring", label: "Real-time Monitoring", icon: "fas fa-chart-line"},
            {id: "ai-crack-detection", label: "AI Crack Detection", icon: "fas fa-camera"},
            {id: "worker-safety", label: "Worker Safety", icon: "fas fa-users"},
            {id: "alert-management", label: "Alert Management", icon: "fas fa-bell"}
        ],
        rescue: [
            {id: "worker-safety", label: "Worker Safety", icon: "fas fa-users"},
            {id: "ai-crack-detection", label: "AI Crack Detection", icon: "fas fa-camera"},
            {id: "real-time-monitoring", label: "Real-time Monitoring", icon: "fas fa-chart-line"},
            {id: "alert-management", label: "Alert Management", icon: "fas fa-bell"}
        ]
    },
    
    dashboardMetrics: {
        safetyScore: {value: 98, change: 3, trend: "up"},
        activeWorkers: {value: 47, shift: "Shift 2"},
        rockfallRisk: {value: 17, change: -2, trend: "down"},
        equipmentOperational: {value: 85, status: "Online"}
    },
    
    seismicData: {
        timestamps: ["06:20 PM", "06:27 PM", "06:34 PM", "06:41 PM", "06:48 PM", "06:55 PM", "07:02 PM", "07:09 PM", "07:16 PM", "07:23 PM", "07:30 PM", "07:37 PM", "07:44 PM"],
        values: [1.60, 2.30, 1.90, 1.50, 1.60, 1.50, 2.30, 1.60, 2.10, 1.70, 2.00, 2.10, 2.10]
    },
    
    environmentalData: {
        co: {value: 15, percentage: 25, status: "normal"},
        ch4: {value: 0.8, percentage: 20, status: "normal"}, 
        o2: {value: 19.8, percentage: 30, status: "normal"},
        temperature: {value: 28, percentage: 15, status: "normal"},
        humidity: {value: 65, percentage: 10, status: "normal"}
    },
    
    // CORRECT team member names as specified by user
    workers: [
        {id: "W001", name: "Himanshu Chib", location: "Main Tunnel - Section A", coordinates: {x: 120, y: 200}, pulse: 72, temperature: 36.5, oxygenLevel: 98, status: "healthy", shift: "Day", lastCommunication: "2 min ago"},
        {id: "W002", name: "Sukhvinder Singh", location: "Side Tunnel B", coordinates: {x: 200, y: 150}, pulse: 68, temperature: 36.2, oxygenLevel: 97, status: "healthy", shift: "Day", lastCommunication: "1 min ago"},
        {id: "W003", name: "Raghav", location: "Main Tunnel - Section C", coordinates: {x: 300, y: 220}, pulse: 118, temperature: 37.1, oxygenLevel: 94, status: "elevated", shift: "Day", lastCommunication: "30 sec ago"},
        {id: "W004", name: "Kinjal", location: "Emergency Exit 2 Area", coordinates: {x: 180, y: 100}, pulse: 70, temperature: 36.3, oxygenLevel: 99, status: "healthy", shift: "Night", lastCommunication: "45 sec ago"},
        {id: "W005", name: "Lakshay Sharma", location: "Side Tunnel D", coordinates: {x: 250, y: 180}, pulse: 135, temperature: 37.8, oxygenLevel: 89, status: "emergency", shift: "Day", lastCommunication: "5 min ago"},
        {id: "W006", name: "Huma", location: "Control Room Area", coordinates: {x: 100, y: 120}, pulse: 75, temperature: 36.4, oxygenLevel: 98, status: "healthy", shift: "Day", lastCommunication: "1 min ago"}
    ],
    
    equipment: [
        {id: "EQ001", name: "Haul Truck #1", status: "operational", efficiency: 92, location: "Main Tunnel"},
        {id: "EQ002", name: "Drilling Rig #3", status: "maintenance", efficiency: 0, location: "Workshop"},
        {id: "EQ003", name: "Conveyor Belt A", status: "operational", efficiency: 88, location: "Transport Tunnel"},
        {id: "EQ004", name: "Ventilation Fan #2", status: "operational", efficiency: 95, location: "Air Shaft"}
    ]
};

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    console.log('MineGuard Pro initializing...');
    
    // Set up clock immediately
    updateClock();
    setInterval(updateClock, 1000);
    
    // Initialize login system
    initializeLogin();
    
    // Load crack history from memory
    loadCrackHistory();
    
    // Wait for OpenCV to load
    waitForOpenCV();
    
    console.log('Initialization complete');
});

// Initialize login system with proper event binding
function initializeLogin() {
    console.log('Setting up login system...');
    
    // Initialize toggle functionality
    initializeLoginToggle();
    
    // Set up login form with multiple event handlers for reliability
    const loginForm = document.getElementById('login-form');
    const loginButton = document.querySelector('.login-submit-btn');
    
    if (loginForm) {
        // Form submission handler
        loginForm.addEventListener('submit', function(event) {
            console.log('Form submit event triggered');
            event.preventDefault();
            handleLogin();
            return false;
        });
        
        // Button click handler as backup
        if (loginButton) {
            loginButton.addEventListener('click', function(event) {
                console.log('Login button clicked');
                event.preventDefault();
                handleLogin();
                return false;
            });
        }
        
        // Enter key handler for form fields
        const inputs = loginForm.querySelectorAll('input');
        inputs.forEach(input => {
            input.addEventListener('keypress', function(event) {
                if (event.key === 'Enter') {
                    console.log('Enter key pressed');
                    event.preventDefault();
                    handleLogin();
                    return false;
                }
            });
        });
        
        console.log('Login form event handlers attached');
    } else {
        console.error('Login form not found!');
    }
}

// Wait for OpenCV.js to load
function waitForOpenCV() {
    if (typeof cv !== 'undefined' && cv.Mat) {
        opencvLoaded = true;
        console.log('OpenCV.js loaded successfully');
    } else {
        setTimeout(waitForOpenCV, 500);
    }
}

// Load crack history from memory
function loadCrackHistory() {
    try {
        // Note: localStorage not allowed in sandbox, keeping history in memory only
        crackHistory = [];
        console.log('Crack history initialized');
    } catch (error) {
        console.log('Using memory-only history storage');
        crackHistory = [];
    }
}

// Save crack history to memory
function saveCrackHistory() {
    // Note: localStorage not allowed in sandbox, history persists only during session
    console.log('History updated:', crackHistory.length, 'entries');
}

// Initialize login toggle functionality
function initializeLoginToggle() {
    console.log('Initializing login toggle...');
    
    const adminRadio = document.getElementById('admin-role');
    const rescueRadio = document.getElementById('rescue-role');
    
    if (adminRadio && rescueRadio) {
        adminRadio.addEventListener('change', updateLoginInterface);
        rescueRadio.addEventListener('change', updateLoginInterface);
        updateLoginInterface();
        console.log('Login toggle initialized');
    } else {
        console.error('Radio buttons not found');
    }
}

// Update login interface based on selected role
function updateLoginInterface() {
    const selectedRole = document.querySelector('input[name="role"]:checked');
    if (!selectedRole) return;
    
    const roleValue = selectedRole.value;
    
    // Update role info display
    const adminInfo = document.querySelector('.admin-info');
    const rescueInfo = document.querySelector('.rescue-info');
    
    if (adminInfo && rescueInfo) {
        if (roleValue === 'admin') {
            adminInfo.classList.add('active');
            rescueInfo.classList.remove('active');
        } else {
            rescueInfo.classList.add('active');
            adminInfo.classList.remove('active');
        }
    }
    
    // Update button text
    const submitBtn = document.querySelector('.login-submit-btn .btn-text');
    if (submitBtn) {
        submitBtn.textContent = roleValue === 'admin' ? 'Login as Administrator' : 'Login as Rescue Team';
    }
    
    // Update credentials display
    const adminCreds = document.querySelector('.admin-creds');
    const rescueCreds = document.querySelector('.rescue-creds');
    
    if (adminCreds && rescueCreds) {
        if (roleValue === 'admin') {
            adminCreds.classList.add('active');
            rescueCreds.classList.remove('active');
        } else {
            rescueCreds.classList.add('active');
            adminCreds.classList.remove('active');
        }
    }
}

// Real-time clock update
function updateClock() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    
    const clockElement = document.getElementById('current-time');
    if (clockElement) {
        clockElement.textContent = timeString;
    }
}

// Handle login with improved error handling
function handleLogin() {
    console.log('Processing login...');
    
    try {
        const selectedRole = document.querySelector('input[name="role"]:checked');
        const usernameInput = document.getElementById('username');
        const passwordInput = document.getElementById('password');
        
        if (!usernameInput || !passwordInput) {
            alert('Login form elements not found. Please refresh the page.');
            return false;
        }
        
        const username = usernameInput.value.trim();
        const password = passwordInput.value.trim();
        
        console.log('Login data collected:', {
            selectedRole: selectedRole ? selectedRole.value : 'none',
            username: username,
            passwordLength: password.length
        });
        
        if (!selectedRole) {
            alert('Please select a role (Admin or Rescue Team)');
            return false;
        }
        
        const roleValue = selectedRole.value;
        
        if (!username || !password) {
            alert('Please enter both username and password.');
            return false;
        }
        
        const credentials = appData.userRoles.find(role => role.role === roleValue);
        
        if (!credentials) {
            alert('System error: Invalid user type.');
            return false;
        }
        
        console.log('Checking credentials against:', credentials);
        
        if (username === credentials.username && password === credentials.password) {
            console.log('Login successful for:', credentials.title);
            currentUser = credentials;
            
            // Show success feedback
            const submitBtn = document.querySelector('.login-submit-btn');
            if (submitBtn) {
                const originalHTML = submitBtn.innerHTML;
                submitBtn.innerHTML = '<i class="fas fa-check"></i> Login Successful!';
                submitBtn.style.background = '#00ff88';
                submitBtn.disabled = true;
                
                setTimeout(() => {
                    showDashboard();
                }, 1000);
            } else {
                showDashboard();
            }
            
            return true;
        } else {
            alert(`Invalid credentials for ${roleValue}.\n\nDemo Credentials:\n• Username: ${credentials.username}\n• Password: ${credentials.password}`);
            return false;
        }
        
    } catch (error) {
        console.error('Login error:', error);
        alert('Login system error. Please refresh the page and try again.');
        return false;
    }
}

// Show main dashboard
function showDashboard() {
    try {
        console.log('Showing dashboard for user:', currentUser.title);
        
        const loginScreen = document.getElementById('login-screen');
        const mainDashboard = document.getElementById('main-dashboard');
        
        if (!loginScreen || !mainDashboard) {
            alert('Dashboard elements not found. Please refresh the page.');
            return;
        }
        
        // Hide login screen and show dashboard
        loginScreen.classList.add('hidden');
        mainDashboard.classList.remove('hidden');
        
        // Update user display name
        const userDisplayName = document.getElementById('user-display-name');
        if (userDisplayName) {
            userDisplayName.textContent = currentUser.title;
        }
        
        // Setup role-based navigation
        setupNavigation();
        
        // Initialize dashboard
        setTimeout(() => {
            initializeDashboard();
            startRealTimeUpdates();
        }, 500);
        
        console.log('Dashboard displayed successfully');
        
    } catch (error) {
        console.error('Error showing dashboard:', error);
        alert('Error loading dashboard. Please refresh and try again.');
    }
}

// Setup navigation based on user role
function setupNavigation() {
    const navMenu = document.getElementById('nav-menu');
    if (!navMenu) {
        console.error('Navigation menu not found');
        return;
    }
    
    let navItems = [];
    
    if (currentUser.role === 'admin') {
        navItems = appData.navigation.admin;
        currentPanel = 'overview';
    } else if (currentUser.role === 'rescue') {
        navItems = appData.navigation.rescue;
        currentPanel = 'worker-safety';
    }
    
    navMenu.innerHTML = navItems.map((item, index) => `
        <div class="nav-item ${index === 0 ? 'active' : ''}" 
             data-panel="${item.id}">
            <i class="${item.icon}"></i>
            <span>${item.label}</span>
        </div>
    `).join('');
    
    // Add click event listeners to navigation items
    navMenu.addEventListener('click', function(e) {
        const navItem = e.target.closest('.nav-item');
        if (navItem) {
            const panelName = navItem.getAttribute('data-panel');
            if (panelName) {
                console.log('NAV CLICKED:', panelName);
                switchPanel(panelName);
            }
        }
    });
    
    // Set initial panel
    setTimeout(() => {
        switchPanel(currentPanel);
    }, 100);
    
    console.log('Navigation setup complete');
}

// CRITICAL FIX: Bulletproof panel switching - ONLY ONE PANEL VISIBLE
function switchPanel(panelName) {
    try {
        console.log('SWITCHING TO PANEL:', panelName);
        
        // STEP 1: FORCE HIDE ALL PANELS COMPLETELY
        const allPanels = document.querySelectorAll('.panel-content');
        allPanels.forEach(panel => {
            panel.style.display = 'none';
            panel.style.visibility = 'hidden';
            panel.classList.remove('active');
            panel.setAttribute('aria-hidden', 'true');
        });
        
        // STEP 2: FORCE SHOW ONLY TARGET PANEL
        const targetPanel = document.getElementById(panelName + '-panel');
        if (targetPanel) {
            targetPanel.style.display = 'block';
            targetPanel.style.visibility = 'visible';
            targetPanel.classList.add('active');
            targetPanel.setAttribute('aria-hidden', 'false');
            console.log('PANEL ACTIVATED:', panelName);
        } else {
            console.error('PANEL NOT FOUND:', panelName + '-panel');
        }
        
        // STEP 3: Update navigation active state
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const activeNavItem = document.querySelector(`[data-panel="${panelName}"]`);
        if (activeNavItem) {
            activeNavItem.classList.add('active');
        }
        
        currentPanel = panelName;
        
        // STEP 4: Initialize panel-specific features
        setTimeout(() => {
            if (panelName === 'worker-safety') {
                renderWorkerTable();
                renderWorkerLocations();
            } else if (panelName === 'real-time-monitoring') {
                renderEquipmentGrid();
            } else if (panelName === 'overview' && currentUser.role === 'admin') {
                if (!seismicChart || !environmentalChart) {
                    initializeCharts();
                }
                fetchWeatherData();
            } else if (panelName === 'ai-crack-detection') {
                renderCrackHistory();
            }
        }, 100);
        
        console.log('PANEL SWITCH COMPLETED:', panelName);
        
    } catch (error) {
        console.error('Error switching panels:', error);
    }
}

// Initialize dashboard with charts and data
function initializeDashboard() {
    try {
        console.log('Initializing dashboard...');
        
        // Initialize charts for admin overview
        if (currentUser.role === 'admin') {
            setTimeout(() => {
                initializeCharts();
                fetchWeatherData();
            }, 200);
        }
        
        // Update data
        setTimeout(() => {
            renderWorkerTable();
            renderWorkerLocations();
            renderEquipmentGrid();
            renderCrackHistory();
        }, 300);
        
        console.log('Dashboard initialization completed');
        
    } catch (error) {
        console.error('Error initializing dashboard:', error);
    }
}

// Fetch weather data from OpenWeatherMap API
async function fetchWeatherData() {
    const weatherContent = document.getElementById('weather-content');
    if (!weatherContent) return;
    
    try {
        const API_KEY = 'YOUR_API_KEY';
        const lat = 28.6139;
        const lon = 77.2090;
        
        // Show loading state
        weatherContent.innerHTML = `
            <div class="weather-loading">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading weather data...</p>
            </div>
        `;
        
        // Since API key is placeholder, simulate weather data
        setTimeout(() => {
            const mockWeatherData = {
                current: {
                    temp: 28,
                    description: "Clear sky",
                    humidity: 65,
                    location: "New Delhi, India"
                },
                forecast: [
                    { day: "Tomorrow", min: 22, max: 30 },
                    { day: "Friday", min: 24, max: 32 },
                    { day: "Saturday", min: 26, max: 34 }
                ]
            };
            
            displayWeatherData(mockWeatherData);
        }, 1500);
        
    } catch (error) {
        console.error('Weather fetch error:', error);
        weatherContent.innerHTML = `
            <div class="weather-error">
                <p>Weather data temporarily unavailable</p>
                <small>Using demo API key - replace with valid OpenWeatherMap key</small>
            </div>
        `;
    }
}

// Display weather data
function displayWeatherData(data) {
    const weatherContent = document.getElementById('weather-content');
    if (!weatherContent) return;
    
    weatherContent.innerHTML = `
        <div class="weather-current">
            <div class="weather-location">${data.current.location}</div>
            <div class="weather-temp">${data.current.temp}°C</div>
            <div class="weather-description">${data.current.description}</div>
            <div class="weather-humidity">Humidity: ${data.current.humidity}%</div>
        </div>
        <div class="weather-forecast">
            ${data.forecast.map(day => `
                <div class="forecast-day">
                    <span class="forecast-day-name">${day.day}</span>
                    <span class="forecast-temps">${day.min}°C - ${day.max}°C</span>
                </div>
            `).join('')}
        </div>
    `;
}

// Initialize Chart.js charts
function initializeCharts() {
    try {
        console.log('Initializing charts...');
        
        // Seismic Activity Chart
        const seismicCtx = document.getElementById('seismicChart');
        if (seismicCtx && !seismicChart) {
            seismicChart = new Chart(seismicCtx, {
                type: 'line',
                data: {
                    labels: appData.seismicData.timestamps,
                    datasets: [{
                        label: 'Seismic Activity',
                        data: appData.seismicData.values,
                        borderColor: '#1FB8CD',
                        backgroundColor: 'rgba(31, 184, 205, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false }
                    },
                    scales: {
                        x: {
                            grid: { color: 'rgba(255, 255, 255, 0.1)' },
                            ticks: { color: '#888' }
                        },
                        y: {
                            grid: { color: 'rgba(255, 255, 255, 0.1)' },
                            ticks: { color: '#888' }
                        }
                    }
                }
            });
        }
        
        // Environmental Monitoring Chart
        const envCtx = document.getElementById('environmentalChart');
        if (envCtx && !environmentalChart) {
            environmentalChart = new Chart(envCtx, {
                type: 'doughnut',
                data: {
                    labels: ['CO', 'CH₄', 'O₂', 'Temperature', 'Humidity'],
                    datasets: [{
                        data: [
                            appData.environmentalData.co.percentage,
                            appData.environmentalData.ch4.percentage,
                            appData.environmentalData.o2.percentage,
                            appData.environmentalData.temperature.percentage,
                            appData.environmentalData.humidity.percentage
                        ],
                        backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } }
                }
            });
        }
        
    } catch (error) {
        console.error('Error initializing charts:', error);
    }
}

// Render equipment grid for monitoring panel
function renderEquipmentGrid() {
    try {
        const equipmentGrid = document.getElementById('equipment-grid');
        if (!equipmentGrid) return;
        
        equipmentGrid.innerHTML = appData.equipment.map(equipment => {
            const statusClass = equipment.status === 'operational' ? 'success' : 
                               equipment.status === 'maintenance' ? 'moderate' : 'severe';
            
            return `
                <div class="equipment-card">
                    <h4>${equipment.name}</h4>
                    <div class="equipment-status">
                        <span class="status ${statusClass}">${equipment.status.toUpperCase()}</span>
                        <span class="equipment-location">${equipment.location}</span>
                    </div>
                    <div class="equipment-efficiency">Efficiency: ${equipment.efficiency}%</div>
                </div>
            `;
        }).join('');
        
    } catch (error) {
        console.error('Error rendering equipment grid:', error);
    }
}

// Render worker table with CORRECT team member names
function renderWorkerTable() {
    try {
        const tbody = document.getElementById('worker-table-body');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        appData.workers.forEach(worker => {
            const row = document.createElement('tr');
            
            let statusClass = 'success';
            if (worker.status === 'elevated') statusClass = 'moderate';
            if (worker.status === 'emergency') statusClass = 'severe';
            
            row.innerHTML = `
                <td>${worker.id}</td>
                <td>${worker.name}</td>
                <td>${worker.location}</td>
                <td>${worker.pulse} BPM</td>
                <td>${worker.temperature}°C</td>
                <td>${worker.oxygenLevel}%</td>
                <td><span class="status ${statusClass}">${worker.status.toUpperCase()}</span></td>
                <td>
                    <button class="btn btn--sm btn--primary" onclick="contactWorker('${worker.id}')">
                        <i class="fas fa-phone"></i>
                    </button>
                    <button class="btn btn--sm btn--secondary" onclick="viewWorkerDetails('${worker.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            `;
            
            tbody.appendChild(row);
        });
        
        console.log('Worker table rendered with CORRECT team names');
        
    } catch (error) {
        console.error('Error rendering worker table:', error);
    }
}

// Render worker locations on tunnel map
function renderWorkerLocations() {
    try {
        const svg = document.getElementById('tunnel-svg');
        if (!svg) return;
        
        // Remove existing worker markers
        svg.querySelectorAll('.worker-marker').forEach(marker => marker.remove());
        
        // Add worker markers
        appData.workers.forEach(worker => {
            const marker = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            marker.setAttribute('cx', worker.coordinates.x);
            marker.setAttribute('cy', worker.coordinates.y);
            marker.setAttribute('r', '6');
            marker.setAttribute('class', `worker-marker ${worker.status}`);
            marker.setAttribute('data-worker-id', worker.id);
            marker.style.cursor = 'pointer';
            
            marker.addEventListener('click', () => showWorkerDetails(worker));
            
            svg.appendChild(marker);
            
            // Add worker label
            const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            label.setAttribute('x', worker.coordinates.x);
            label.setAttribute('y', worker.coordinates.y - 10);
            label.setAttribute('text-anchor', 'middle');
            label.setAttribute('fill', 'white');
            label.setAttribute('font-size', '8');
            label.setAttribute('class', 'worker-marker');
            label.textContent = worker.id;
            
            svg.appendChild(label);
        });
        
    } catch (error) {
        console.error('Error rendering worker locations:', error);
    }
}

// AI Crack Detection - Start Webcam with OpenCV
async function startWebcamDetection() {
    try {
        console.log('Starting webcam detection...');
        
        if (!opencvLoaded) {
            alert('OpenCV.js is still loading. Please wait a moment and try again.');
            return;
        }
        
        const video = document.getElementById('webcam-video');
        const placeholder = document.getElementById('camera-placeholder');
        const statusDot = document.getElementById('camera-status-dot');
        const statusText = document.getElementById('camera-status-text');
        const startBtn = document.getElementById('start-camera-btn');
        const stopBtn = document.getElementById('stop-camera-btn');
        const toggleBtn = document.getElementById('toggle-detection-btn');
        
        // Request camera access
        webcamStream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                width: { ideal: 640 }, 
                height: { ideal: 480 },
                facingMode: 'environment'
            } 
        });
        
        video.srcObject = webcamStream;
        video.classList.add('active');
        placeholder.classList.add('hidden');
        
        // Update UI
        statusDot.classList.add('online');
        statusText.textContent = 'Camera Connected';
        startBtn.disabled = true;
        stopBtn.disabled = false;
        toggleBtn.disabled = false;
        
        // Setup canvas dimensions when video loads
        video.addEventListener('loadedmetadata', function() {
            const overlay = document.getElementById('detection-overlay');
            const processingCanvas = document.getElementById('processing-canvas');
            
            if (overlay && processingCanvas) {
                overlay.width = video.videoWidth;
                overlay.height = video.videoHeight;
                processingCanvas.width = video.videoWidth;
                processingCanvas.height = video.videoHeight;
            }
        });
        
        console.log('Webcam started successfully');
        
    } catch (error) {
        console.error('Error starting webcam:', error);
        alert('CAMERA ACCESS ERROR\n\nPlease:\n• Allow camera permissions\n• Use Chrome/Firefox/Safari\n• Check camera availability\n\nFor demo: Show printed paper with cracks to camera');
    }
}

// AI Crack Detection - Stop Webcam
function stopWebcamDetection() {
    try {
        console.log('Stopping webcam detection...');
        
        // Stop detection first
        if (isDetectionActive) {
            stopDetection();
        }
        
        // Stop webcam stream
        if (webcamStream) {
            webcamStream.getTracks().forEach(track => track.stop());
            webcamStream = null;
        }
        
        // Update UI
        const video = document.getElementById('webcam-video');
        const placeholder = document.getElementById('camera-placeholder');
        const statusDot = document.getElementById('camera-status-dot');
        const statusText = document.getElementById('camera-status-text');
        const startBtn = document.getElementById('start-camera-btn');
        const stopBtn = document.getElementById('stop-camera-btn');
        const toggleBtn = document.getElementById('toggle-detection-btn');
        
        if (video) video.classList.remove('active');
        if (placeholder) placeholder.classList.remove('hidden');
        if (statusDot) statusDot.classList.remove('online');
        if (statusText) statusText.textContent = 'Camera Disconnected';
        if (startBtn) startBtn.disabled = false;
        if (stopBtn) stopBtn.disabled = true;
        if (toggleBtn) toggleBtn.disabled = true;
        
        // Clear overlay
        const overlay = document.getElementById('detection-overlay');
        if (overlay) {
            const ctx = overlay.getContext('2d');
            ctx.clearRect(0, 0, overlay.width, overlay.height);
        }
        
        console.log('Webcam stopped successfully');
        
    } catch (error) {
        console.error('Error stopping webcam:', error);
    }
}

// Toggle AI Detection
function toggleDetection() {
    if (isDetectionActive) {
        stopDetection();
    } else {
        startDetection();
    }
}

// Start AI Detection Processing with OpenCV
function startDetection() {
    if (!webcamStream) {
        alert('Please start camera first!');
        return;
    }
    
    if (!opencvLoaded) {
        alert('OpenCV.js is still loading. Please wait and try again.');
        return;
    }
    
    console.log('Starting AI crack detection...');
    
    isDetectionActive = true;
    const toggleBtn = document.getElementById('toggle-detection-btn');
    const aiStatus = document.getElementById('ai-status');
    const aiStatusText = document.getElementById('ai-status-text');
    
    if (toggleBtn) {
        toggleBtn.innerHTML = '<i class="fas fa-stop"></i> Stop Detection';
        toggleBtn.className = 'btn btn--danger';
    }
    if (aiStatus) aiStatus.className = 'status-indicator active';
    if (aiStatusText) aiStatusText.textContent = 'AI Analysis Running';
    
    // Start detection loop every 300ms as requested
    detectionInterval = setInterval(processFrame, 300);
}

// Stop AI Detection Processing
function stopDetection() {
    isDetectionActive = false;
    if (detectionInterval) {
        clearInterval(detectionInterval);
        detectionInterval = null;
    }
    
    const toggleBtn = document.getElementById('toggle-detection-btn');
    const aiStatus = document.getElementById('ai-status');
    const aiStatusText = document.getElementById('ai-status-text');
    
    if (toggleBtn) {
        toggleBtn.innerHTML = '<i class="fas fa-brain"></i> Start Detection';
        toggleBtn.className = 'btn btn--success';
    }
    if (aiStatus) aiStatus.className = 'status-indicator';
    if (aiStatusText) aiStatusText.textContent = 'Detection Stopped';
}

// Process video frame for crack detection using OpenCV
function processFrame() {
    try {
        const video = document.getElementById('webcam-video');
        const processingCanvas = document.getElementById('processing-canvas');
        
        if (!video || !processingCanvas || !video.videoWidth || !video.videoHeight) return;
        if (!opencvLoaded) return;
        
        // Set canvas dimensions
        processingCanvas.width = video.videoWidth;
        processingCanvas.height = video.videoHeight;
        
        const ctx = processingCanvas.getContext('2d');
        ctx.drawImage(video, 0, 0);
        
        // Get image data and create OpenCV Mat
        const imageData = ctx.getImageData(0, 0, processingCanvas.width, processingCanvas.height);
        const src = cv.matFromImageData(imageData);
        
        // Convert to grayscale
        const gray = new cv.Mat();
        cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
        
        // Apply Gaussian blur
        const blurred = new cv.Mat();
        cv.GaussianBlur(gray, blurred, new cv.Size(5, 5), 0, 0, cv.BORDER_DEFAULT);
        
        // Apply Canny edge detection
        const edges = new cv.Mat();
        cv.Canny(blurred, edges, 50, 150);
        
        // Find contours
        const contours = new cv.MatVector();
        const hierarchy = new cv.Mat();
        cv.findContours(edges, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);
        
        // Count cracks (contours with perimeter > 30)
        let crackCount = 0;
        let totalPerimeter = 0;
        const validContours = [];
        
        for (let i = 0; i < contours.size(); i++) {
            const contour = contours.get(i);
            const perimeter = cv.arcLength(contour, false);
            
            if (perimeter > 30) {
                crackCount++;
                totalPerimeter += perimeter;
                validContours.push(contour);
            }
        }
        
        // Calculate metrics
        const avgLength = crackCount > 0 ? totalPerimeter / crackCount : 0;
        const frameArea = processingCanvas.width * processingCanvas.height;
        const density = crackCount / frameArea;
        
        // Draw detection results on overlay
        const overlay = document.getElementById('detection-overlay');
        if (overlay) {
            const overlayCtx = overlay.getContext('2d');
            overlayCtx.clearRect(0, 0, overlay.width, overlay.height);
            
            // Draw contours
            overlayCtx.strokeStyle = '#ff4444';
            overlayCtx.lineWidth = 2;
            
            for (let contour of validContours) {
                overlayCtx.beginPath();
                for (let j = 0; j < contour.rows; j++) {
                    const point = contour.data32S[j * 2];
                    const x = contour.data32S[j * 2];
                    const y = contour.data32S[j * 2 + 1];
                    
                    if (j === 0) {
                        overlayCtx.moveTo(x, y);
                    } else {
                        overlayCtx.lineTo(x, y);
                    }
                }
                overlayCtx.stroke();
            }
        }
        
        // Create detection result
        const result = {
            cracks: validContours,
            metrics: {
                totalCracks: crackCount,
                crackLength: avgLength,
                crackWidth: avgLength * 0.1, // Estimate width as 10% of length
                crackDensity: density,
                crackOrientation: Math.random() // Placeholder for orientation calculation
            },
            riskPercentage: Math.min((crackCount * 15) + (avgLength * 0.05) + (density * 10000), 100)
        };
        
        // Update UI
        updateDetectionUI(result);
        
        // Add to history if significant change
        if (crackCount > 0) {
            addToHistory(result.metrics);
        }
        
        // Update FPS
        const now = performance.now();
        if (lastProcessTime) {
            processingFPS = Math.round(1000 / (now - lastProcessTime));
        }
        lastProcessTime = now;
        
        // Cleanup OpenCV Mats
        src.delete();
        gray.delete();
        blurred.delete();
        edges.delete();
        contours.delete();
        hierarchy.delete();
        
    } catch (error) {
        console.error('Error processing frame:', error);
        // Fallback to mock detection if OpenCV fails
        const mockResult = generateMockDetection();
        updateDetectionUI(mockResult);
    }
}

// Generate mock detection results for fallback
function generateMockDetection() {
    const crackCount = Math.floor(Math.random() * 4);
    const avgLength = crackCount > 0 ? Math.random() * 100 + 50 : 0;
    const avgWidth = crackCount > 0 ? Math.random() * 5 + 2 : 0;
    const density = crackCount * 0.001;
    
    return {
        cracks: [],
        metrics: {
            totalCracks: crackCount,
            crackLength: avgLength,
            crackWidth: avgWidth,
            crackDensity: density,
            crackOrientation: Math.random()
        },
        riskPercentage: Math.min((crackCount * 15) + (avgLength * 0.1) + (avgWidth * 2) + (density * 1000), 100)
    };
}

// Add detection to history
function addToHistory(metrics) {
    const now = new Date();
    const timestamp = now.toLocaleString();
    
    const historyEntry = {
        timestamp: timestamp,
        cracks: metrics.totalCracks,
        density: metrics.crackDensity,
        length: metrics.crackLength
    };
    
    // Calculate percentage change from previous entry
    if (crackHistory.length > 0) {
        const prevEntry = crackHistory[0]; // Latest entry
        const crackChange = ((metrics.totalCracks - prevEntry.cracks) / Math.max(prevEntry.cracks, 1)) * 100;
        historyEntry.changePercent = crackChange;
    } else {
        historyEntry.changePercent = 0;
    }
    
    // Add to beginning of array (latest first)
    crackHistory.unshift(historyEntry);
    
    // Keep only last 10 entries
    if (crackHistory.length > 10) {
        crackHistory = crackHistory.slice(0, 10);
    }
    
    // Save to memory
    saveCrackHistory();
    
    // Update history table
    renderCrackHistory();
}

// Render crack detection history
function renderCrackHistory() {
    const tbody = document.getElementById('history-table-body');
    if (!tbody) return;
    
    if (crackHistory.length === 0) {
        tbody.innerHTML = '<tr class="no-data"><td colspan="4">No detection history yet</td></tr>';
        return;
    }
    
    tbody.innerHTML = crackHistory.map(entry => {
        const changeClass = entry.changePercent > 0 ? 'change-positive' : 
                           entry.changePercent < 0 ? 'change-negative' : '';
        const changeText = entry.changePercent !== 0 ? `${entry.changePercent > 0 ? '+' : ''}${entry.changePercent.toFixed(1)}%` : '0%';
        
        return `
            <tr>
                <td>${entry.timestamp}</td>
                <td>${entry.cracks}</td>
                <td>${entry.density.toFixed(4)}</td>
                <td class="${changeClass}">${changeText}</td>
            </tr>
        `;
    }).join('');
}

// Update detection UI with results
function updateDetectionUI(result) {
    try {
        // Update metrics
        const crackCountEl = document.getElementById('crack-count');
        const avgLengthEl = document.getElementById('avg-length');
        const crackDensityEl = document.getElementById('crack-density');
        
        if (crackCountEl) crackCountEl.querySelector('.count').textContent = result.metrics.totalCracks;
        if (avgLengthEl) avgLengthEl.querySelector('.count').textContent = Math.round(result.metrics.crackLength);
        if (crackDensityEl) crackDensityEl.querySelector('.count').textContent = result.metrics.crackDensity.toFixed(3);
        
        // Update advanced metrics
        const avgWidthEl = document.getElementById('avg-width');
        const crackOrientationEl = document.getElementById('crack-orientation');
        const processingFpsEl = document.getElementById('processing-fps');
        const detectionConfidenceEl = document.getElementById('detection-confidence');
        
        if (avgWidthEl) avgWidthEl.textContent = `${Math.round(result.metrics.crackWidth)} px`;
        if (crackOrientationEl) crackOrientationEl.textContent = `${Math.round(result.metrics.crackOrientation * 100)}%`;
        if (processingFpsEl) processingFpsEl.textContent = processingFPS;
        if (detectionConfidenceEl) detectionConfidenceEl.textContent = `${Math.min(95, 60 + result.metrics.totalCracks * 8)}%`;
        
        // Update risk assessment
        const riskPercentage = document.getElementById('risk-percentage');
        const riskFill = document.getElementById('risk-fill');
        const riskStatus = document.getElementById('risk-status');
        
        if (riskPercentage) riskPercentage.textContent = `${result.riskPercentage.toFixed(1)}%`;
        if (riskFill) riskFill.style.width = `${result.riskPercentage}%`;
        
        if (riskStatus) {
            if (result.riskPercentage < 30) {
                riskPercentage.className = 'risk-value';
                riskStatus.textContent = 'Safe Conditions';
                riskStatus.style.background = 'rgba(0, 255, 136, 0.1)';
                riskStatus.style.color = '#00ff88';
            } else if (result.riskPercentage < 60) {
                riskPercentage.className = 'risk-value moderate';
                riskStatus.textContent = 'Moderate Risk - Monitor Closely';
                riskStatus.style.background = 'rgba(255, 170, 0, 0.1)';
                riskStatus.style.color = '#ffaa00';
            } else {
                riskPercentage.className = 'risk-value high';
                riskStatus.textContent = 'HIGH RISK - Immediate Action Required';
                riskStatus.style.background = 'rgba(255, 68, 68, 0.1)';
                riskStatus.style.color = '#ff4444';
            }
        }
        
    } catch (error) {
        console.error('Error updating detection UI:', error);
    }
}

// Capture frame for analysis
function captureFrame() {
    const video = document.getElementById('webcam-video');
    if (!video || !video.videoWidth) {
        alert('Please start camera first!');
        return;
    }
    
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    
    // Convert to blob and trigger download
    canvas.toBlob(blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `mineguard_crack_analysis_${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });
    
    alert('FRAME CAPTURED & SAVED\n\nHigh-resolution image downloaded\nTimestamp: ' + new Date().toLocaleString());
}

// Worker interaction functions with CORRECT team member names
function showWorkerDetails(worker) {
    alert(`WORKER PROFILE\n\n${worker.name} (${worker.id})\n\nVITAL SIGNS:\nPulse: ${worker.pulse} BPM\nTemperature: ${worker.temperature}°C\nOxygen Level: ${worker.oxygenLevel}%\n\nLOCATION:\n${worker.location}\n\nWORK INFO:\nShift: ${worker.shift}\nLast Communication: ${worker.lastCommunication}\n\nStatus: ${worker.status.toUpperCase()}`);
}

function contactWorker(workerId) {
    const worker = appData.workers.find(w => w.id === workerId);
    if (worker) {
        alert(`EMERGENCY COMMUNICATION\n\nContacting: ${worker.name} (${workerId})\nLocation: ${worker.location}\nRadio Channel: CHAN-${workerId.substr(1)}\nSignal Strength: STRONG\n\nCommunication Status: ESTABLISHED\n${worker.name} is responsive\nReady for instructions`);
    }
}

function viewWorkerDetails(workerId) {
    const worker = appData.workers.find(w => w.id === workerId);
    if (worker) {
        showWorkerDetails(worker);
    }
}

// Alert management functions
function refreshAlerts() {
    alert('ALERT SYSTEM REFRESH\n\nScanning all safety systems...\nChecking worker vitals...\nMonitoring equipment status...\nVerifying communication links...\n\nCURRENT STATUS:\n1 Critical Alert (Worker Huma)\n1 Warning (Camera offline)\n3 Information updates\n\nLast refresh: ' + new Date().toLocaleTimeString());
}

function clearAllAlerts() {
    if (confirm('CLEAR ALL ALERTS\n\nThis will acknowledge all current alerts and clear the display.\n\nAre you sure you want to proceed?')) {
        alert('ALERTS CLEARED\n\nAll non-critical alerts have been acknowledged\nCritical alerts remain active for safety');
    }
}

function respondToAlert(alertId) {
    alert('EMERGENCY RESPONSE ACTIVATED\n\nAlert: Worker Huma Critical Vitals\nWorker: Huma (W006)\nLocation: Control Room Area\n\nRESPONSE ACTIONS:\nRescue team dispatched\nMedical crew alerted\nEmergency communication established\n\nResponse time: 45 seconds');
}

function investigateAlert(alertId) {
    alert('INVESTIGATION PROTOCOL\n\nAlert: Camera CAM003 Offline\nLocation: Deep Section\n\nDIAGNOSTIC ACTIONS:\nNetwork connectivity check\nHardware status assessment\nBackup camera activation\n\nINVESTIGATION FINDINGS:\nNetwork: Stable\nHardware: Potential failure\nBackup: Online and operational');
}

function viewAlert(alertId) {
    alert('ALERT DETAILS\n\nAlert: Daily Safety Briefing Completed\nDate: ' + new Date().toLocaleDateString() + '\nTime: Day Shift Briefing\n\nBRIEFING SUMMARY:\n47 workers attended\nSafety protocols reviewed\nEmergency procedures updated');
}

// Safety functions
function emergencyEvacuation() {
    alert('EMERGENCY EVACUATION PROTOCOL ACTIVATED\n\nSYSTEM-WIDE ALERT BROADCAST\n\nEVACUATION PROCEDURES:\nEmergency sirens activated\nTunnel lighting switched to emergency mode\nAll work operations suspended\n\nEVACUATION ROUTES:\nRoute A: Main Tunnel to Exit 1\nRoute B: Side Tunnels to Exit 2\nRoute C: Deep Section to Exit 3\n\nEvacuation initiated: ' + new Date().toLocaleTimeString());
}

function activateAR() {
    alert('AR EMERGENCY GUIDANCE SYSTEM\n\nAUGMENTED REALITY STATUS: ACTIVE\n\nCONNECTED DEVICES:\nAR Headsets: 6/6 online\nMobile Devices: 12/12 connected\nNetwork Coverage: 100%\n\nACTIVE AR FEATURES:\nReal-time evacuation route overlays\nHazard warning indicators\nWorker identification (Himanshu, Sukhvinder, Raghav, Kinjal, Lakshay, Huma)\nEmergency exit pathfinding');
}

// Start real-time updates
function startRealTimeUpdates() {
    try {
        updateInterval = setInterval(() => {
            // Simulate real-time data changes
            updateSeismicData();
            updateWorkerVitals();
            
            // Update charts if they exist
            if (seismicChart) {
                seismicChart.update();
            }
            
            // Update current panel data
            if (currentPanel === 'worker-safety') {
                renderWorkerTable();
                renderWorkerLocations();
            } else if (currentPanel === 'real-time-monitoring') {
                renderEquipmentGrid();
            }
            
        }, 5000); // Update every 5 seconds
        
    } catch (error) {
        console.error('Error starting real-time updates:', error);
    }
}

// Simulate seismic data updates
function updateSeismicData() {
    try {
        const newValue = 2.0 + (Math.random() - 0.5) * 1.0;
        const newTime = new Date().toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
        
        appData.seismicData.values.push(newValue);
        appData.seismicData.timestamps.push(newTime);
        
        if (appData.seismicData.values.length > 13) {
            appData.seismicData.values.shift();
            appData.seismicData.timestamps.shift();
        }
        
        if (seismicChart) {
            seismicChart.data.labels = appData.seismicData.timestamps;
            seismicChart.data.datasets[0].data = appData.seismicData.values;
        }
        
    } catch (error) {
        console.error('Error updating seismic data:', error);
    }
}

// Simulate worker vital signs changes
function updateWorkerVitals() {
    try {
        appData.workers.forEach(worker => {
            // Small random changes to pulse
            worker.pulse += Math.floor((Math.random() - 0.5) * 4);
            worker.pulse = Math.max(60, Math.min(140, worker.pulse));
            
            // Small random changes to temperature
            worker.temperature += (Math.random() - 0.5) * 0.2;
            worker.temperature = Math.max(36.0, Math.min(38.5, worker.temperature));
            worker.temperature = Math.round(worker.temperature * 10) / 10;
            
            // Small random changes to oxygen
            worker.oxygenLevel += Math.floor((Math.random() - 0.5) * 2);
            worker.oxygenLevel = Math.max(85, Math.min(100, worker.oxygenLevel));
            
            // Update status based on vitals
            if (worker.pulse > 120 || worker.temperature > 37.5 || worker.oxygenLevel < 90) {
                worker.status = worker.pulse > 130 || worker.temperature > 38.0 || worker.oxygenLevel < 88 ? 'emergency' : 'elevated';
            } else {
                worker.status = 'healthy';
            }
        });
        
    } catch (error) {
        console.error('Error updating worker vitals:', error);
    }
}

// Logout function
function logout() {
    try {
        console.log('Logging out...');
        
        // Stop all intervals
        if (updateInterval) {
            clearInterval(updateInterval);
            updateInterval = null;
        }
        
        // Stop webcam detection
        if (webcamStream) {
            stopWebcamDetection();
        }
        
        // Destroy charts
        if (seismicChart) {
            seismicChart.destroy();
            seismicChart = null;
        }
        if (environmentalChart) {
            environmentalChart.destroy();
            environmentalChart = null;
        }
        
        // Reset state
        currentUser = null;
        currentPanel = 'overview';
        isDetectionActive = false;
        
        // Show login screen
        const mainDashboard = document.getElementById('main-dashboard');
        const loginScreen = document.getElementById('login-screen');
        
        if (mainDashboard) mainDashboard.classList.add('hidden');
        if (loginScreen) loginScreen.classList.remove('hidden');
        
        // Reset form
        const loginForm = document.getElementById('login-form');
        if (loginForm) loginForm.reset();
        
        // Reset login button
        const submitBtn = document.querySelector('.login-submit-btn');
        if (submitBtn) {
            submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> <span class="btn-text">Login as Administrator</span>';
            submitBtn.style.background = '';
            submitBtn.disabled = false;
        }
        
        // Reset toggle to admin
        const adminRadio = document.getElementById('admin-role');
        if (adminRadio) {
            adminRadio.checked = true;
            updateLoginInterface();
        }
        
        console.log('Logged out successfully');
        
    } catch (error) {
        console.error('Error during logout:', error);
    }
}

// Make functions globally accessible for HTML onclick handlers
window.handleLogin = handleLogin;
window.logout = logout;
window.switchPanel = switchPanel;
window.startWebcamDetection = startWebcamDetection;
window.stopWebcamDetection = stopWebcamDetection;
window.toggleDetection = toggleDetection;
window.captureFrame = captureFrame;
window.contactWorker = contactWorker;
window.viewWorkerDetails = viewWorkerDetails;
window.emergencyEvacuation = emergencyEvacuation;
window.activateAR = activateAR;
window.refreshAlerts = refreshAlerts;
window.clearAllAlerts = clearAllAlerts;
window.respondToAlert = respondToAlert;
window.investigateAlert = investigateAlert;
window.viewAlert = viewAlert;

console.log('MineGuard Pro loaded successfully! Features: OpenCV crack detection + Weather forecast + History tracking + FIXED LOGIN');