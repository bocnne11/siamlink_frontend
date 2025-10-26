document.addEventListener('DOMContentLoaded', () => {
    // Chat Elements
    const chatInput = document.getElementById('chatInput');
    const sendMessageButton = document.getElementById('sendMessageButton');
    const chatMessages = document.getElementById('chatMessages');
    const historyList = document.getElementById('historyList');
    const newChatButton = document.querySelector('.new-chat-button');

    // Hardcoded API key for client-side testing (NOT for production)
    const ASI_ONE_API_KEY = "sk_962c8424fccd4286a9761b974b1300f6bacaaebbd1254993af0832eb6c12b9d0";

    let currentChatId = null;
    let chatHistory = {}; // Stores all chat data: {chatId: [{role: 'user', content: ''}, {role: 'ai', content: ''}]}

    // --- Utility Functions ---

    // Saves the entire chatHistory object to localStorage
    const saveChatHistory = () => {
        localStorage.setItem('asiOneChatHistory', JSON.stringify(chatHistory));
    };

    // Loads the entire chatHistory object from localStorage
    const loadChatHistory = () => {
        const storedHistory = localStorage.getItem('asiOneChatHistory');
        if (storedHistory) {
            chatHistory = JSON.parse(storedHistory);
            // Migrate old 'ai' roles to 'assistant' for API compatibility
            Object.keys(chatHistory).forEach(chatId => {
                chatHistory[chatId].forEach(msg => {
                    if (msg.role === 'ai') {
                        msg.role = 'assistant';
                    }
                });
            });
            saveChatHistory(); // Save the migrated data
        } else {
            chatHistory = {};
        }
        renderHistoryList();
        // If there's no current chat and history exists, load the latest one
        if (!currentChatId && Object.keys(chatHistory).length > 0) {
            currentChatId = Object.keys(chatHistory).sort((a, b) => {
                const timeA = chatHistory[a].length > 0 ? chatHistory[a][chatHistory[a].length - 1].timestamp : parseInt(a.split('_')[1]);
                const timeB = chatHistory[b].length > 0 ? chatHistory[b][chatHistory[b].length - 1].timestamp : parseInt(b.split('_')[1]);
                return timeB - timeA; // Latest first
            })[0];
            loadChat(currentChatId);
        } else if (Object.keys(chatHistory).length === 0) {
            startNewChat();
        } else if (currentChatId && !chatHistory[currentChatId]) {
            // If currentChatId was deleted, load a new one or start new chat
            const remainingChatIds = Object.keys(chatHistory);
            if (remainingChatIds.length > 0) {
                loadChat(remainingChatIds[0]);
            } else {
                startNewChat();
            }
        }
    };

    // Renders the list of chat titles in the sidebar
    const renderHistoryList = () => {
        historyList.innerHTML = ''; // Clear existing list
        const chatIds = Object.keys(chatHistory);
        chatIds.sort((a, b) => {
            // Sort by latest message timestamp, or chat ID if no messages
            const timeA = chatHistory[a].length > 0 ? chatHistory[a][chatHistory[a].length - 1].timestamp : parseInt(a.split('_')[1]);
            const timeB = chatHistory[b].length > 0 ? chatHistory[b][chatHistory[b].length - 1].timestamp : parseInt(b.split('_')[1]);
            return timeB - timeA; // Latest first
        });

        chatIds.forEach(chatId => {
            const chat = chatHistory[chatId];
            // Only render if chat has messages or if it's the current chat and newly created
            if (chat.length > 0 || chatId === currentChatId) {
                const firstUserMessage = chat.find(msg => msg.role === 'user');
                const title = firstUserMessage ? firstUserMessage.content.substring(0, 30) + (firstUserMessage.content.length > 30 ? '...' : '') : `New Chat (${chatId.substring(0, 4)})`;

                const historyItem = document.createElement('div');
                historyItem.classList.add('history-item');
                historyItem.dataset.chatId = chatId;

                // Make the entire history item clickable
                historyItem.addEventListener('click', () => {
                    loadChat(chatId);
                });

                const chatTitle = document.createElement('span');
                chatTitle.textContent = title;
                chatTitle.classList.add('chat-title');
                historyItem.appendChild(chatTitle);

                const deleteButton = document.createElement('span');
                deleteButton.textContent = 'x'; // Simple 'x' for delete
                deleteButton.classList.add('delete-chat-button');
                deleteButton.title = 'Delete Chat';
                deleteButton.addEventListener('click', (event) => {
                    event.stopPropagation(); // Prevent loading chat when clicking delete
                    deleteChat(chatId);
                });
                historyItem.appendChild(deleteButton);

                if (chatId === currentChatId) {
                    historyItem.classList.add('active');
                }
                historyList.appendChild(historyItem);
            }
        });
    };

    // Deletes a chat session
    const deleteChat = (chatIdToDelete) => {
        if (confirm('Are you sure you want to delete this chat?')) {
            delete chatHistory[chatIdToDelete];
            saveChatHistory();
            if (currentChatId === chatIdToDelete) {
                currentChatId = null;
                chatMessages.innerHTML = ''; // Clear messages if current chat is deleted
                // Start a new chat or load latest if available
                const remainingChatIds = Object.keys(chatHistory);
                if (remainingChatIds.length > 0) {
                    loadChat(remainingChatIds[0]);
                } else {
                    startNewChat();
                }
            }
            renderHistoryList();
        }
    };

    // Loads a specific chat conversation into the main chat window
    const loadChat = (chatId) => {
        if (currentChatId) {
            const prevActive = document.querySelector(`.history-item[data-chat-id="${currentChatId}"]`);
            if (prevActive) prevActive.classList.remove('active');
        }

        currentChatId = chatId;
        chatMessages.innerHTML = ''; // Clear current messages
        const chat = chatHistory[chatId];
        chat.forEach(msg => {
            // Display 'assistant' role as 'ai' for styling purposes
            const displayRole = msg.role === 'assistant' ? 'ai' : msg.role;
            displayMessage(msg.content, displayRole);
        });

        const newActive = document.querySelector(`.history-item[data-chat-id="${currentChatId}"]`);
        if (newActive) newActive.classList.add('active');

        saveChatHistory();
    };

    // Starts a brand new chat session
    const startNewChat = () => {
        const newChatId = `chat_${Date.now()}`;
        chatHistory[newChatId] = [];
        loadChat(newChatId);
        renderHistoryList();
    };

    // Displays a message bubble in the main chat window
    const displayMessage = (message, sender) => {
        const messageBubble = document.createElement('div');
        messageBubble.classList.add('message-bubble');
        messageBubble.classList.add(sender === 'user' ? 'user-message' : 'ai-message');

        const messageContent = document.createElement('div');
        messageContent.classList.add('message-content');
        messageContent.textContent = message;

        messageBubble.appendChild(messageContent);
        chatMessages.appendChild(messageBubble);
        chatMessages.scrollTop = chatMessages.scrollHeight; // Auto-scroll
    };

    // Displays a thinking bubble while AI is processing
    const showThinkingBubble = () => {
        const thinkingBubble = document.createElement('div');
        thinkingBubble.classList.add('thinking-bubble');
        thinkingBubble.id = 'thinking-bubble';

        const messageContent = document.createElement('div');
        messageContent.classList.add('message-content');

        const thinkingDots = document.createElement('div');
        thinkingDots.classList.add('thinking-dots');
        thinkingDots.innerHTML = '<span></span><span></span><span></span>';

        messageContent.appendChild(thinkingDots);
        thinkingBubble.appendChild(messageContent);
        chatMessages.appendChild(thinkingBubble);
        chatMessages.scrollTop = chatMessages.scrollHeight; // Auto-scroll
    };

    // Removes the thinking bubble
    const hideThinkingBubble = () => {
        const thinkingBubble = document.getElementById('thinking-bubble');
        if (thinkingBubble) {
            thinkingBubble.remove();
        }
    };

    // Sends the user's message to the ASI:One API
    const sendMessage = async () => {
        const userInput = chatInput.value.trim();
        if (userInput === '') return;

        displayMessage(userInput, 'user');
        if (!chatHistory[currentChatId]) chatHistory[currentChatId] = [];
        chatHistory[currentChatId].push({ role: 'user', content: userInput, timestamp: Date.now() });
        saveChatHistory();
        renderHistoryList(); // Update history list to show new message/title

        chatInput.value = '';

        // Show thinking bubble while waiting for API response
        showThinkingBubble();

        try {
            const messagesForApi = chatHistory[currentChatId].map(msg => ({ role: msg.role, content: msg.content }));

            const response = await fetch('https://api.asi1.ai/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${ASI_ONE_API_KEY}`,
                },
                body: JSON.stringify({
                    model: 'asi1-mini',
                    // Send the entire conversation history for context
                    messages: messagesForApi
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`API Error: ${response.status} - ${errorData.message || JSON.stringify(errorData)}`);
            }

            const data = await response.json();
            const aiMessageContent = data.choices[0].message.content;

            // Hide thinking bubble before showing the response
            hideThinkingBubble();
            displayMessage(aiMessageContent, 'ai');

            chatHistory[currentChatId].push({ role: 'assistant', content: aiMessageContent, timestamp: Date.now() });
            saveChatHistory();
            renderHistoryList();

        } catch (error) {
            console.error('Error sending message to ASI:One API:', error);
            // Hide thinking bubble on error
            hideThinkingBubble();
            displayMessage(`Error: Could not get a response from AI. ${error.message}`, 'ai');
            // Optionally, remove the last user message if the AI response failed
            chatHistory[currentChatId].pop();
            saveChatHistory();
            renderHistoryList();
        }
    };

    // --- Event Listeners ---

    sendMessageButton.addEventListener('click', sendMessage);

    chatInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            sendMessage();
        }
    });

    newChatButton.addEventListener('click', startNewChat);

    // --- Initialization ---
    loadChatHistory();
});
