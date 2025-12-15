// --- Configuration ---
const API_BASE_URL = 'http://127.0.0.1:8000'; // **UPDATE this if your server address is different**
const CHAT_ENDPOINT = '/chat';
const DOC_QUERY_ENDPOINT = '/doc_query';

// --- DOM Elements ---
const chatWindow = document.getElementById('chat-window');
const userInput = document.getElementById('user-input');
const sendButton = document.getElementById('send-button');
const docQueryToggle = document.getElementById('doc-query-toggle');
const statusMessage = document.getElementById('status-message');

// --- State Variables ---
// A simple way to generate a session ID for a single user session
const SESSION_ID = `session-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
let isDocQueryMode = false;
let isWaitingForResponse = false;

// --- Utility Functions ---

/**
 * Scrolls the chat window to the bottom to show the latest message.
 */
function scrollToBottom() {
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

/**
 * Creates and appends a message bubble to the chat window.
 * @param {string} text - The message content.
 * @param {('user'|'bot')} sender - The sender type.
 */
function appendMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', `${sender}-message`);
    
    // Simple sanitization and paragraph wrapping
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    
    messageDiv.appendChild(paragraph);
    chatWindow.appendChild(messageDiv);
    scrollToBottom();
}

/**
 * Shows a "Bot is typing..." indicator.
 */
function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.id = 'typing-indicator';
    typingDiv.classList.add('message', 'bot-message', 'loader');
    
    // Create the three dots
    for(let i = 0; i < 3; i++) {
        const dot = document.createElement('div');
        dot.classList.add('loader-dot');
        typingDiv.appendChild(dot);
    }
    
    chatWindow.appendChild(typingDiv);
    scrollToBottom();
}

/**
 * Removes the "Bot is typing..." indicator.
 */
function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typing-indicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

/**
 * Updates the status message at the bottom.
 * @param {string} text - The status text.
 * @param {boolean} isError - Whether it's an error message.
 */
function updateStatus(text = '', isError = false) {
    statusMessage.textContent = text;
    statusMessage.className = 'status-message'; // Reset classes
    if (isError) {
        statusMessage.classList.add('error');
    }
}

// --- Event Handlers ---

/**
 * Sends the user's query to the appropriate backend endpoint.
 */
async function sendMessage() {
    const query = userInput.value.trim();
    if (!query || isWaitingForResponse) {
        return;
    }

    // 1. Update UI for User Message
    userInput.value = ''; // Clear input
    sendButton.disabled = true; // Disable send button
    isWaitingForResponse = true;
    appendMessage(query, 'user');
    showTypingIndicator();

    // 2. Determine Endpoint
    const endpoint = isDocQueryMode ? DOC_QUERY_ENDPOINT : CHAT_ENDPOINT;
    updateStatus(`Sending request to ${endpoint}...`);

    try {
        // 3. API Call
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                session_id: SESSION_ID,
                query: query,
            }),
        });

        // 4. Handle Response
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        removeTypingIndicator();
        appendMessage(data.response, 'bot');
        updateStatus('Response received.', false);

    } catch (error) {
        // 5. Handle Errors
        console.error('API Error:', error);
        removeTypingIndicator();
        const errorMessage = `An error occurred: ${error.message}. Please check the server connection and console.`;
        appendMessage(errorMessage, 'bot');
        updateStatus('Error connecting to the server.', true);
    } finally {
        // 6. Reset State
        isWaitingForResponse = false;
        if (userInput.value.trim().length > 0) {
            sendButton.disabled = false;
        }
    }
}

/**
 * Toggles between Chat Mode and Document Query Mode.
 */
function toggleDocQueryMode() {
    isDocQueryMode = !isDocQueryMode;
    
    if (isDocQueryMode) {
        docQueryToggle.classList.add('doc-mode');
        docQueryToggle.textContent = 'Doc Query Mode';
        userInput.placeholder = 'Query the loaded documents...';
        updateStatus('You are now in **Document Query Mode**. Queries will use the LlamaIndex engine.', false);
    } else {
        docQueryToggle.classList.remove('doc-mode');
        docQueryToggle.textContent = 'Chat Mode';
        userInput.placeholder = 'Type your message...';
        updateStatus('You are now in **Chat Mode**. Queries will use the conversational memory chat engine.', false);
    }
}

// --- Initial Setup and Event Listeners ---

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initial Status Check
    updateStatus('Loading chatbot interface...');
    
    // Immediately check if user input is valid to enable/disable button
    userInput.addEventListener('input', () => {
        sendButton.disabled = userInput.value.trim().length === 0 || isWaitingForResponse;
    });

    // 2. Click Listener for Send Button
    sendButton.addEventListener('click', sendMessage);

    // 3. Enter Key Listener for Input Field
    userInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter' && !sendButton.disabled) {
            sendMessage();
        }
    });

    // 4. Toggle Listener
    docQueryToggle.addEventListener('click', toggleDocQueryMode);
    
    // Initial UI check
    userInput.value = '';
    sendButton.disabled = true;
    updateStatus('Chatbot ready. Start a conversation!', false);
    
    // Log the session ID for debugging
    console.log(`New Session ID: ${SESSION_ID}`);
});




