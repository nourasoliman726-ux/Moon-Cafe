// ============================Sign In/Register JavaScript===================================

// Toggle dark mode
function toggleMode() {
    document.body.classList.toggle('dark');
    localStorage.setItem('darkMode', document.body.classList.contains('dark'));
}

// Load dark mode preference
function loadDarkMode() {
    const isDark = localStorage.getItem('darkMode') === 'true';
    if (isDark) {
        document.body.classList.add('dark');
    }
}

// Show/Hide forms
function showRegister() {
    document.getElementById("loginBox").style.display = "none";
    document.getElementById("registerBox").style.display = "block";
    clearMessages();
}

function showLogin() {
    document.getElementById("loginBox").style.display = "block";
    document.getElementById("registerBox").style.display = "none";
    clearMessages();
}

// Show message
function showMessage(message, type, boxId) {
    clearMessages();
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i> ${message}`;
    
    const box = document.getElementById(boxId);
    box.insertBefore(messageDiv, box.children[1]);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 4000);
}

// Clear all messages
function clearMessages() {
    const messages = document.querySelectorAll('.message');
    messages.forEach(msg => msg.remove());
}

// Validate inputs
function validateInputs(username, password, email = null) {
    if (!username || !password) {
        return { valid: false, message: 'Please fill in all fields!' };
    }
    
    if (username.length < 3) {
        return { valid: false, message: 'Username must be at least 3 characters!' };
    }
    
    if (password.length < 6) {
        return { valid: false, message: 'Password must be at least 6 characters!' };
    }
    
    if (email !== null && !validateEmail(email)) {
        return { valid: false, message: 'Please enter a valid email address!' };
    }
    
    return { valid: true };
}

// Validate email format
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Register function
function register() {
    const userVal = document.getElementById("regUsername").value.trim();
    const passVal = document.getElementById("regPassword").value;
    const emailVal = document.getElementById("regEmail").value.trim();
    
    const validation = validateInputs(userVal, passVal, emailVal);
    
    if (!validation.valid) {
        showMessage(validation.message, 'error', 'registerBox');
        return;
    }
    
    // Check if user already exists
    const existingUser = localStorage.getItem("moonCafeUser_" + userVal);
    if (existingUser) {
        showMessage('Username already exists! Please choose another.', 'error', 'registerBox');
        return;
    }
    
    // Store user data
    const userData = {
        username: userVal,
        email: emailVal,
        password: passVal,
        createdAt: new Date().toISOString()
    };
    
    localStorage.setItem("moonCafeUser_" + userVal, JSON.stringify(userData));
    
    showMessage('Registration successful! ✅ Redirecting to login...', 'success', 'registerBox');
    
    // Clear inputs
    document.getElementById("regUsername").value = '';
    document.getElementById("regPassword").value = '';
    document.getElementById("regEmail").value = '';
    
    // Switch to login after 2 seconds
    setTimeout(() => {
        showLogin();
    }, 2000);
}

// Login function
function login() {
    const userVal = document.getElementById("username").value.trim();
    const passVal = document.getElementById("password").value;
    
    const validation = validateInputs(userVal, passVal);
    
    if (!validation.valid) {
        showMessage(validation.message, 'error', 'loginBox');
        return;
    }
    
    // Get user data
    const storedData = localStorage.getItem("moonCafeUser_" + userVal);
    
    if (!storedData) {
        showMessage('Account not found! Please sign up first.', 'error', 'loginBox');
        return;
    }
    
    const userData = JSON.parse(storedData);
    
    if (passVal === userData.password) {
        // Store current session
        localStorage.setItem("moonCafeCurrentUser", userVal);
        
        showMessage('Welcome to Moon Cafe! ☕✅ Redirecting...', 'success', 'loginBox');
        
        // Redirect to home page after 1.5 seconds
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    } else {
        showMessage('Incorrect password! ❌', 'error', 'loginBox');
    }
}

// Check if user is already logged in
function checkLogin() {
    const currentUser = localStorage.getItem("moonCafeCurrentUser");
    if (currentUser && window.location.pathname.includes('signin.html')) {
        // User is already logged in, redirect to home
        window.location.href = 'index.html';
    }
}

// Handle Enter key press
document.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        const loginBox = document.getElementById('loginBox');
        const registerBox = document.getElementById('registerBox');
        
        if (loginBox.style.display !== 'none') {
            login();
        } else if (registerBox.style.display !== 'none') {
            register();
        }
    }
});

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    loadDarkMode();
    checkLogin();
});