// State management: Keep track of the full conversation history to send to the backend
const conversationHistory = [];

// DOM Elements
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const submitButton = chatForm.querySelector('button[type="submit"]');

// Handle form submission
chatForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const messageText = userInput.value.trim();
    if (!messageText) return; // Prevent sending empty messages

    // 1. Clear the input field immediately for better UX
    userInput.value = '';

    // 2. Add user message to history array and render it in the chat box
    conversationHistory.push({ role: 'user', text: messageText });
    appendMessage('user', messageText);

    // 3. Add temporary "Thinking..." bot message and keep a reference to its DOM element
    const botMessageElement = appendMessage('model', 'Thinking...');

    // Disable input and button to prevent double-submitting while waiting for the AI
    setFormControlsDisabled(true);

    try {
        // 4. Send the entire conversation history payload to the backend
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ conversation: conversationHistory })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const data = await response.json();

        // 5. Verify the backend response and replace "Thinking..." with the AI's reply
        if (data && data.result) {
            botMessageElement.textContent = data.result;
            
            // Save the AI response to history so the model remembers it in the next turn
            conversationHistory.push({ role: 'model', text: data.result });
        } else {
            botMessageElement.textContent = 'Sorry, no response received.';
        }

    } catch (error) {
        console.error('Error during chat communication:', error);
        // 6. Handle network or server errors gracefully
        botMessageElement.textContent = 'Failed to get response from server.';
    } finally {
        // Re-enable form controls and refocus the text input
        setFormControlsDisabled(false);
        // Ensure the chat box scrolls down to reveal the final response
        scrollToBottom();
    }
});

/**
 * Helper function to create and append message elements to the chat box.
 * Returns the created element so its text content can be updated dynamically later.
 */
function appendMessage(role, text) {
    const messageDiv = document.createElement('div');
    
    // Generates classes like 'message user-message' or 'message model-message' for CSS styling
    messageDiv.classList.add('message', `${role}-message`);
    messageDiv.textContent = text;
    
    chatBox.appendChild(messageDiv);
    scrollToBottom();
    
    return messageDiv;
}

/**
 * Helper function to enable or disable form fields during network requests
 */
function setFormControlsDisabled(disabled) {
    userInput.disabled = disabled;
    submitButton.disabled = disabled;
    if (!disabled) {
        userInput.focus();
    }
}

/**
 * Helper function to ensure the chat view stays pinned to the latest message
 */
function scrollToBottom() {
    chatBox.scrollTop = chatBox.scrollHeight;
}