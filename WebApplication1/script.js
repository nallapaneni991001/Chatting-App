// App State
const state = {
    currentUser: null,
    users: JSON.parse(localStorage.getItem('users')) || [],
    messages: JSON.parse(localStorage.getItem('messages')) || [],
    onlineUsers: ['Alice', 'Bob', 'Charlie'],
    isTyping: false,
    lastTypingTime: 0
};

// DOM Elements
const elements = {
    // Auth Screen
    authScreen: document.getElementById('authScreen'),
    chatScreen: document.getElementById('chatScreen'),
    loginForm: document.getElementById('loginForm'),
    registerForm: document.getElementById('registerForm'),
    usernameInput: document.getElementById('username'),
    passwordInput: document.getElementById('password'),
    passwordStrength: document.getElementById('passwordStrength'),
    themeToggle: document.getElementById('themeToggle'),

    // Chat Screen
    messagesContainer: document.getElementById('messagesContainer'),
    messageInput: document.getElementById('messageInput'),
    sendBtn: document.getElementById('sendBtn'),
    userAvatar: document.getElementById('userAvatar'),
    currentChat: document.getElementById('currentChat'),
    typingIndicator: document.getElementById('typingIndicator'),
    userList: document.getElementById('userList'),
    emojiBtn: document.getElementById('emojiBtn'),
    emojiPicker: document.getElementById('emojiPicker'),
    searchBtn: document.getElementById('searchBtn'),
    searchModal: document.getElementById('searchModal'),
    searchInput: document.getElementById('searchInput'),
    searchResults: document.getElementById('searchResults'),
    closeSearch: document.getElementById('closeSearch')
};

// Initialize the app
function init() {
    loadEventListeners();
    renderMessages();
    updateOnlineUsers();

    // Check for saved theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
}

// Event Listeners
function loadEventListeners() {
    // Auth Events
    elements.loginForm.addEventListener('submit', handleLogin);
    elements.registerForm.addEventListener('submit', handleRegister);
    elements.passwordInput.addEventListener('input', checkPasswordStrength);
    elements.themeToggle.addEventListener('click', toggleTheme);

    // Chat Events
    elements.sendBtn.addEventListener('click', sendMessage);
    elements.messageInput.addEventListener('keydown', handleTyping);
    elements.messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    elements.emojiBtn.addEventListener('click', toggleEmojiPicker);
    elements.searchBtn.addEventListener('click', () => {
        elements.searchModal.style.display = 'block';
    });
    elements.closeSearch.addEventListener('click', () => {
        elements.searchModal.style.display = 'none';
    });
    elements.searchInput.addEventListener('input', searchMessages);

    // Tab Switching
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.dataset.tab;
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            document.querySelectorAll('.auth-form').forEach(form => {
                form.classList.add('hidden');
            });

            document.getElementById(`${tabName}Form`).classList.remove('hidden');
        });
    });
}

// Auth Functions
function handleLogin(e) {
    e.preventDefault();
    const username = elements.usernameInput.value.trim();
    const password = elements.passwordInput.value.trim();

    const user = state.users.find(u => u.username === username && u.password === password);

    if (user) {
        state.currentUser = username;
        localStorage.setItem('currentUser', username);
        elements.userAvatar.src = `https://ui-avatars.com/api/?name=${username[0]}`;
        switchToChat();
    } else {
        alert('Invalid username or password');
    }
}

function handleRegister(e) {
    e.preventDefault();
    const username = document.getElementById('newUsername').value.trim();
    const password = document.getElementById('newPassword').value.trim();

    if (state.users.some(u => u.username === username)) {
        alert('Username already exists');
        return;
    }

    state.users.push({ username, password });
    localStorage.setItem('users', JSON.stringify(state.users));
    alert('Registration successful! Please login.');
    document.querySelector('.tab.active').click();
}

function checkPasswordStrength() {
    const password = elements.passwordInput.value;
    let strength = 0;

    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    elements.passwordStrength.setAttribute('data-strength', strength);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);

    const icon = elements.themeToggle.querySelector('i');
    icon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

// Chat Functions
function switchToChat() {
    elements.authScreen.classList.add('hidden');
    elements.chatScreen.classList.remove('hidden');
    elements.messageInput.focus();
}

function renderMessages() {
    elements.messagesContainer.innerHTML = '';

    state.messages.forEach(msg => {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${msg.sender === state.currentUser ? 'sent' : 'received'}`;

        messageDiv.innerHTML = `
            <div class="message-text">${msg.text}</div>
            <div class="message-info">
                <span>${msg.sender}</span>
                <span>${formatTime(msg.timestamp)}</span>
            </div>
        `;

        elements.messagesContainer.appendChild(messageDiv);
    });

    scrollToBottom();
}

function formatTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function scrollToBottom() {
    elements.messagesContainer.scrollTop = elements.messagesContainer.scrollHeight;
}

function sendMessage() {
    const text = elements.messageInput.textContent.trim();

    if (text && state.currentUser) {
        const newMessage = {
            sender: state.currentUser,
            text: text,
            timestamp: new Date().toISOString()
        };

        state.messages.push(newMessage);
        localStorage.setItem('messages', JSON.stringify(state.messages));

        elements.messageInput.textContent = '';
        renderMessages();

        // Play notification sound
        document.getElementById('messageTone').play();

        // In a real app, send to WebSocket server here
    }
}

function handleTyping() {
    const now = Date.now();
    const timeoutLength = 3000; // 3 seconds

    if (!state.isTyping) {
        state.isTyping = true;
        // In a real app, send "user is typing" to server
    }

    state.lastTypingTime = now;

    setTimeout(() => {
        const timeSinceLastTyping = Date.now() - state.lastTypingTime;
        if (timeSinceLastTyping >= timeoutLength && state.isTyping) {
            state.isTyping = false;
            // In a real app, send "stopped typing" to server
        }
    }, timeoutLength);
}

function updateTypingIndicator(username) {
    elements.typingIndicator.textContent = `${username} is typing...`;
    setTimeout(() => {
        elements.typingIndicator.textContent = '';
    }, 3000);
}

function updateOnlineUsers() {
    elements.userList.innerHTML = '';
    state.onlineUsers.forEach(user => {
        const userElement = document.createElement('div');
        userElement.className = 'user-item';
        userElement.innerHTML = `
            <div class="user-avatar">
                <img src="https://ui-avatars.com/api/?name=${user[0]}" alt="${user}">
            </div>
            <div class="user-info">
                <h4>${user}</h4>
                <p class="user-status">Online</p>
            </div>
        `;
        elements.userList.appendChild(userElement);
    });
}

function toggleEmojiPicker() {
    elements.emojiPicker.style.display = elements.emojiPicker.style.display === 'block' ? 'none' : 'block';

    if (elements.emojiPicker.style.display === 'block') {
        populateEmojiPicker();
    }
}

function populateEmojiPicker() {
    const emojis = {
        smileys: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣'],
        animals: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼'],
        food: ['🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓']
    };

    elements.emojiPicker.querySelector('.emoji-grid').innerHTML = '';

    Object.entries(emojis).forEach(([category, emojiList]) => {
        emojiList.forEach(emoji => {
            const span = document.createElement('span');
            span.textContent = emoji;
            span.addEventListener('click', () => {
                elements.messageInput.textContent += emoji;
                elements.messageInput.focus();
            });
            elements.emojiPicker.querySelector('.emoji-grid').appendChild(span);
        });
    });
}

function searchMessages() {
    const term = elements.searchInput.value.toLowerCase();
    elements.searchResults.innerHTML = '';

    if (!term) return;

    const results = state.messages.filter(msg =>
        msg.text.toLowerCase().includes(term) ||
        msg.sender.toLowerCase().includes(term)
    );

    results.forEach(msg => {
        const resultDiv = document.createElement('div');
        resultDiv.className = 'search-result';
        resultDiv.innerHTML = `
            <div class="result-sender">${msg.sender}</div>
            <div class="result-text">${msg.text}</div>
            <div class="result-time">${formatTime(msg.timestamp)}</div>
        `;
        elements.searchResults.appendChild(resultDiv);
    });
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);