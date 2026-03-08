const API_URL = '/api/chat';
let sessions = JSON.parse(localStorage.getItem('diginus_sessions')) || [];
let currentSessionId = null;

// DOM Elements
const chatContainer = document.getElementById('chat-container');
const sessionList = document.getElementById('session-list');
const chatMessages = document.getElementById('chat-messages');
const userInput = document.getElementById('user-input');
const chatForm = document.getElementById('chat-input-form');

// Toggle Chat
document.getElementById('chat-toggle').onclick = () => {
    chatContainer.classList.toggle('hidden');
};

document.getElementById('close-chat').onclick = () => {
    chatContainer.classList.add('hidden');
};

// Initialize
function init() {
    if (sessions.length === 0) {
        createNewChat();
    } else {
        renderSessions();
        loadSession(sessions[0].id);
    }
}

function createNewChat() {
    const newId = Date.now().toString();
    const newSession = { 
        id: newId, 
        title: `Sesi ${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`, 
        messages: [] 
    };
    sessions.unshift(newSession);
    saveAndRender();
    loadSession(newId);
}

function saveAndRender() {
    localStorage.setItem('diginus_sessions', JSON.stringify(sessions));
    renderSessions();
}

function renderSessions() {
    sessionList.innerHTML = '';
    sessions.forEach(s => {
        const div = document.createElement('div');
        div.className = `session-item d-flex justify-content-between align-items-center ${s.id === currentSessionId ? 'active' : ''}`;
        div.innerHTML = `
            <div class="text-truncate me-2" style="max-width: 120px;" onclick="loadSession('${s.id}')">
                <i class="far fa-comment-alt me-2"></i> ${s.title}
            </div>
            <i class="fas fa-times-circle text-danger opacity-50" onclick="deleteSession('${s.id}')"></i>
        `;
        sessionList.appendChild(div);
    });
}

function loadSession(id) {
    currentSessionId = id;
    const session = sessions.find(s => s.id === id);
    chatMessages.innerHTML = '';
    
    // Welcome message if new
    if (session.messages.length === 0) {
        appendMessage('model', 'Halo! Saya Diginus AI. Ada yang bisa saya bantu terkait Coding atau Excel hari ini?');
    } else {
        session.messages.forEach(msg => appendMessage(msg.role, msg.text));
    }
    renderSessions();
}

marked.setOptions({
    breaks: true,      // Mengubah line break menjadi <br>
    gfm: true,         // GitHub Flavored Markdown
    headerIds: false,
    mangle: false
});

function appendMessage(role, text) {
    const div = document.createElement('div');
    div.className = `message ${role === 'user' ? 'user' : 'ai shadow-sm'}`;
    
    if (role === 'model' || role === 'ai') {
        // Menggunakan marked untuk parsing Markdown dari AI
        div.innerHTML = marked.parse(text);
    } else {
        // Pesan user tetap teks biasa agar aman
        div.innerText = text;
    }

    chatMessages.appendChild(div);

    // Otomatis scroll ke bawah
    chatMessages.scrollTo({
        top: chatMessages.scrollHeight,
        behavior: 'smooth'
    });
}

chatForm.onsubmit = async (e) => {
    e.preventDefault();
    const text = userInput.value.trim();
    if (!text) return;

    appendMessage('user', text);
    userInput.value = '';

    const session = sessions.find(s => s.id === currentSessionId);
    session.messages.push({ role: 'user', text });

    // Show typing indicator (optional)
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message ai opacity-50';
    typingDiv.innerText = 'Mengetik...';
    chatMessages.appendChild(typingDiv);

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ conversation: session.messages })
        });
        const data = await response.json();
        
        chatMessages.removeChild(typingDiv);
        const aiText = data.result || "Maaf, sistem sedang sibuk.";
        appendMessage('model', aiText);
        session.messages.push({ role: 'model', text: aiText });
        
        // Update Title Session based on first chat
        if(session.messages.length === 2) {
            session.title = text.substring(0, 20) + '...';
        }
        
        saveAndRender();
    } catch (err) {
        chatMessages.removeChild(typingDiv);
        appendMessage('model', 'Gagal terhubung ke server.');
    }
};

window.deleteSession = (id) => {
    sessions = sessions.filter(s => s.id !== id);
    if (currentSessionId === id) currentSessionId = sessions.length > 0 ? sessions[0].id : null;
    saveAndRender();
    if (sessions.length === 0) createNewChat();
    else loadSession(currentSessionId);
};

document.getElementById('delete-all-btn').onclick = () => {
    if(confirm('Hapus semua riwayat percakapan?')) {
        sessions = [];
        localStorage.removeItem('diginus_sessions');
        createNewChat();
    }
};

document.getElementById('new-chat-btn').onclick = createNewChat;

init();