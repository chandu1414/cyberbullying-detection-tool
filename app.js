/**
 * Cyberbullying Detection & Escalation Tool - UI Controller
 * Integrates DSA structures with DOM interactivity.
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize DSA Data Structures
    const abuseDetector = new CyberDSA.AbuseDetectorSet();
    const messageQueue = new CyberDSA.MessageQueue();
    const abuseStack = new CyberDSA.AbuseStack();
    const escalationMgr = new CyberDSA.EscalationManager(3); // Threshold: 3 offenses

    let currentSender = "Vishal Rajput";

    // DOM Elements
    const chatInput = document.getElementById('chat-input');
    const btnSend = document.getElementById('btn-send-message');
    const chatMessagesContainer = document.getElementById('chat-messages');
    const trackerCount = document.getElementById('tracker-count');
    const trackerBarFill = document.getElementById('tracker-bar-fill');
    const escalationBanner = document.getElementById('escalation-banner');
    const escalationBannerText = document.getElementById('escalation-banner-text');
    const escalationModal = document.getElementById('escalation-modal');
    const modalEscDesc = document.getElementById('modal-esc-desc');
    const stackLogBody = document.getElementById('stack-log-body');

    // Extension Specific DOM Elements
    const extToggle = document.getElementById('ext-toggle');
    const newWordInput = document.getElementById('new-word-input');
    const btnAddWord = document.getElementById('btn-add-word');
    const blocklistTagsContainer = document.getElementById('blocklist-tags');
    const miniStackLog = document.getElementById('mini-stack-log');

    // Navigation Tab Switching
    window.switchTab = (tabId) => {
        document.querySelectorAll('.nav-tab').forEach(tab => {
            if (tab.getAttribute('data-tab') === tabId) {
                tab.classList.add('active');
            } else {
                tab.classList.remove('active');
            }
        });

        document.querySelectorAll('.tab-content').forEach(content => {
            if (content.id === tabId) {
                content.classList.add('active');
            } else {
                content.classList.remove('active');
            }
        });

        if (tabId === 'tab-history') {
            updateHistoryUI();
        }
    };

    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.getAttribute('data-tab');
            switchTab(target);
        });
    });

    // User Switcher Selection
    document.querySelectorAll('.user-option').forEach(option => {
        option.addEventListener('click', () => {
            document.querySelectorAll('.user-option').forEach(o => o.classList.remove('active'));
            option.classList.add('active');
            currentSender = option.getAttribute('data-user');
            
            // Update active sender UI header
            const avatarElem = document.getElementById('current-user-avatar');
            const nameElem = document.getElementById('current-user-name');
            nameElem.textContent = currentSender;

            if (currentSender === "Vishal Rajput") {
                avatarElem.className = "user-avatar avatar-vishal";
                avatarElem.textContent = "V";
            } else if (currentSender === "Ishita") {
                avatarElem.className = "user-avatar avatar-ishita";
                avatarElem.textContent = "I";
            } else {
                avatarElem.className = "user-avatar avatar-custom";
                avatarElem.textContent = currentSender.charAt(0);
            }

            updateViolationMeter();
        });
    });

    // Insert Sample Test Comment Shortcut
    window.insertTestMessage = (text) => {
        chatInput.value = text;
        chatInput.focus();
    };

    // Toggle Extension State handler
    extToggle.addEventListener('change', () => {
        const isActive = extToggle.checked;
        showToast(isActive ? "Moderation filter active" : "Moderation filter disabled", isActive ? "success" : "danger");
        
        // Dynamically toggle blur class on all abusive comments on the page
        document.querySelectorAll('.message-bubble.abusive').forEach(bubble => {
            if (isActive) {
                bubble.classList.add('blurred');
                const revealBtn = bubble.querySelector('.reveal-btn');
                if (revealBtn) revealBtn.innerHTML = '👁️ Reveal Text';
            } else {
                bubble.classList.remove('blurred');
            }
        });
    });

    // Add Abusive Word to Dictionary (Set)
    const handleAddBlocklistWord = () => {
        const word = newWordInput.value.trim().toLowerCase();
        if (!word) return;

        if (abuseDetector.getAllWords().includes(word)) {
            showToast(`"${word}" is already in the dictionary!`, 'danger');
            newWordInput.value = '';
            return;
        }

        // Add to Set DSA
        abuseDetector.addWord(word);
        showToast(`Added word: "${word}" to blocklist Set`, 'success');
        
        newWordInput.value = '';
        newWordInput.focus();
        updateStats();
    };

    btnAddWord.addEventListener('click', handleAddBlocklistWord);
    newWordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleAddBlocklistWord();
    });

    // Remove Abusive Word from Dictionary (Set)
    window.removeBlocklistWord = (word) => {
        // Delete from Set DSA
        abuseDetector.removeWord(word);
        showToast(`Removed word: "${word}" from blocklist Set`, 'success');
        updateStats();
    };

    // Reveal/Hide Blurred Comment
    window.revealComment = (btn) => {
        const bubble = btn.closest('.message-bubble');
        bubble.classList.toggle('blurred');
        btn.innerHTML = bubble.classList.contains('blurred') ? '👁️ Reveal Text' : '🙈 Hide Text';
    };

    // Message Processing Pipeline
    const handleSendMessage = () => {
        const text = chatInput.value.trim();
        if (!text) return;

        const isModerationActive = extToggle.checked;
        
        // 1. Analyze text using Set algorithm O(1) lookup if moderation is enabled
        const analysis = isModerationActive ? abuseDetector.analyzeText(text) : { isAbusive: false, detectedWords: [] };
        
        const messageObj = {
            id: 'MSG-' + Date.now(),
            sender: currentSender,
            text: text,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            isAbusive: analysis.isAbusive,
            detectedWords: analysis.detectedWords
        };

        // 2. Enqueue into MessageQueue (FIFO)
        messageQueue.enqueue(messageObj);

        // 3. Handle Abusive Content logic
        if (analysis.isAbusive) {
            // Push to AbuseStack (LIFO)
            abuseStack.push(messageObj);

            // Record violation in EscalationManager
            const escResult = escalationMgr.recordViolation(currentSender, text, analysis.detectedWords);

            showToast(`⚠️ Blocked by extension! (${analysis.detectedWords.join(', ')})`, 'danger');

            if (escResult.isEscalated) {
                // Trigger Escalation Modal
                modalEscDesc.innerHTML = `User <strong>${currentSender}</strong> has reached <strong>${escResult.count} abusive violations</strong> (Threshold: 3). Their activity has been flagged and escalated to administration.`;
                escalationModal.classList.add('active');
                
                // Show Banner
                escalationBannerText.textContent = `${currentSender} reached ${escResult.count} violations! High severity escalation triggered.`;
                escalationBanner.classList.add('active');
            }
        } else {
            showToast(`Comment posted by ${currentSender}`, 'success');
        }

        // Render comment bubble
        renderMessageBubble(messageObj);

        // Reset input field & update meters
        chatInput.value = '';
        chatInput.focus();
        updateViolationMeter();
        updateStats();
    };

    // Event Listeners for Send
    btnSend.addEventListener('click', handleSendMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSendMessage();
    });

    // Render Chat Bubble into DOM
    function renderMessageBubble(msg) {
        const bubble = document.createElement('div');
        let senderClass = "sender-vishal";
        let avatarChar = "V";
        let avatarStyle = "avatar-vishal";

        if (msg.sender === "Ishita") {
            senderClass = "sender-ishita";
            avatarChar = "I";
            avatarStyle = "avatar-ishita";
        } else if (msg.sender !== "Vishal Rajput") {
            senderClass = "sender-custom";
            avatarChar = msg.sender.charAt(0);
            avatarStyle = "avatar-custom";
        }

        // Add blurred class if abusive and extension toggle is on
        const isBlurred = msg.isAbusive && extToggle.checked;
        bubble.className = `message-bubble ${senderClass} ${msg.isAbusive ? 'abusive' : ''} ${isBlurred ? 'blurred' : ''}`;

        const tagsHtml = msg.detectedWords.map(w => `<span class="tag-word">${w}</span>`).join('');
        const badgeHtml = msg.isAbusive 
            ? `<span class="msg-badge badge-abusive">🚨 Blocked by Extension</span>` 
            : `<span class="msg-badge badge-clean">✓ Scanned Clean</span>`;
        
        const revealBtnHtml = msg.isAbusive 
            ? `<button class="reveal-btn" onclick="revealComment(this)">👁️ Reveal Text</button>` 
            : '';

        bubble.innerHTML = `
            <div class="user-avatar ${avatarStyle}">${avatarChar}</div>
            <div class="bubble-content">
                <div class="bubble-header">
                    <span class="author-name">${msg.sender}</span>
                    <span class="msg-time">${msg.timestamp}</span>
                </div>
                <div class="msg-text">${escapeHtml(msg.text)}</div>
                ${badgeHtml}
                ${tagsHtml ? `<div class="detected-tags">${tagsHtml}</div>` : ''}
                ${revealBtnHtml}
            </div>
        `;

        chatMessagesContainer.appendChild(bubble);
        chatMessagesContainer.scrollTop = chatMessagesContainer.scrollHeight;
    }

    // Update Violation Meter for current sender
    function updateViolationMeter() {
        const violations = escalationMgr.getUserViolations(currentSender);
        const threshold = 3;
        trackerCount.textContent = `${violations} / ${threshold}`;
        
        const percentage = Math.min(100, (violations / threshold) * 100);
        trackerBarFill.style.width = `${percentage}%`;

        if (violations >= threshold) {
            escalationBannerText.textContent = `${currentSender} has reached ${violations} violations! High severity escalation active.`;
            escalationBanner.classList.add('active');
        } else {
            escalationBanner.classList.remove('active');
        }
    }

    // Update History & Stack Audit UI (Tab 3)
    function updateHistoryUI() {
        const stackList = abuseStack.getLifoList(); // LIFO order
        stackLogBody.innerHTML = '';

        if (stackList.length === 0) {
            stackLogBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 2rem;">
                        No abusive messages logged in Stack yet. Everything is clean! 🛡️
                    </td>
                </tr>
            `;
            return;
        }

        stackList.forEach((msg, idx) => {
            const stackLevel = stackList.length - idx;
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><span class="complexity-badge">Stack #${stackLevel}</span></td>
                <td><strong>${msg.sender}</strong></td>
                <td style="max-width: 300px; word-break: break-word;">${escapeHtml(msg.text)}</td>
                <td>${msg.detectedWords.map(w => `<span class="tag-word">${w}</span>`).join(' ')}</td>
                <td style="color: var(--text-dim); font-size: 0.8rem;">${msg.timestamp}</td>
                <td><span class="msg-badge badge-abusive">Flagged</span></td>
            `;
            stackLogBody.appendChild(tr);
        });
    }

    // Render Dictionary Set Tags in Extension Body
    function renderBlocklistTags() {
        blocklistTagsContainer.innerHTML = '';
        const words = abuseDetector.getAllWords().sort();
        words.forEach(word => {
            const tag = document.createElement('span');
            tag.className = 'ext-tag';
            tag.innerHTML = `${word} <span class="ext-tag-remove" onclick="removeBlocklistWord('${word}')">&times;</span>`;
            blocklistTagsContainer.appendChild(tag);
        });
    }

    // Render LIFO block stack in Extension body
    function updateMiniStackUI() {
        const stackList = abuseStack.getLifoList().slice(0, 3); // LIFO list (top 3)
        miniStackLog.innerHTML = '';

        if (stackList.length === 0) {
            miniStackLog.innerHTML = `<div style="color: var(--text-dim); font-size: 0.72rem; text-align: center; padding: 0.5rem 0;">No blocked comments.</div>`;
            return;
        }

        stackList.forEach(msg => {
            const div = document.createElement('div');
            div.className = 'mini-stack-item';
            div.innerHTML = `
                <div class="mini-stack-item-meta">
                    <strong>${msg.sender}</strong>
                    <span>${msg.timestamp}</span>
                </div>
                <div class="mini-stack-item-text">"${escapeHtml(msg.text)}"</div>
            `;
            miniStackLog.appendChild(div);
        });
    }

    // Update Stats Overview
    function updateStats() {
        document.getElementById('stat-total-queue').textContent = messageQueue.size();
        document.getElementById('stat-total-stack').textContent = abuseStack.size();
        document.getElementById('stat-escalations').textContent = escalationMgr.getEscalations().length;
        document.getElementById('stat-set-words').textContent = abuseDetector.getAllWords().length;

        // Update Extension body views
        renderBlocklistTags();
        updateMiniStackUI();
    }

    // Clear Chat Feed
    window.clearChat = () => {
        messageQueue.clear();
        abuseStack.clear();
        escalationMgr.resetUserViolations();
        chatMessagesContainer.innerHTML = '';
        showToast("Feed and audit logs cleared", "success");
        updateStats();
        updateViolationMeter();
    };

    // Close Modal
    window.closeEscalationModal = () => {
        escalationModal.classList.remove('active');
    };

    // Download Chat Log File (.txt or .json)
    window.downloadChatLog = (format = 'txt') => {
        const allMessages = messageQueue.getAll();
        if (allMessages.length === 0) {
            showToast("No comment data to export!", "danger");
            return;
        }

        let fileContent = "";
        let fileName = `cyberbullying_moderation_log_${Date.now()}.${format}`;
        let mimeType = "text/plain";

        if (format === 'json') {
            const exportData = {
                project: "Cyberbullying Detection and Escalation Tool",
                exportedAt: new Date().toISOString(),
                totalMessages: allMessages.length,
                totalAbusiveFlagged: abuseStack.size(),
                escalationIncidents: escalationMgr.getEscalations(),
                chatQueue: allMessages,
                abusiveStack: abuseStack.getLifoList()
            };
            fileContent = JSON.stringify(exportData, null, 2);
            mimeType = "application/json";
        } else {
            fileContent = `====================================================\n`;
            fileContent += `  CYBERBULLYING DETECTION AND ESCALATION TOOL - CHAT AUDIT LOG\n`;
            fileContent += `  Export Date: ${new Date().toLocaleString()}\n`;
            fileContent += `====================================================\n\n`;

            fileContent += `--- SCANNED COMMENTS STREAM (QUEUE - FIFO) ---\n`;
            allMessages.forEach((msg, i) => {
                fileContent += `[${i+1}] [${msg.timestamp}] ${msg.sender}: "${msg.text}"\n`;
                fileContent += `    Status: ${msg.isAbusive ? 'FLAGGED ABUSIVE' : 'CLEAN'}\n`;
                if (msg.isAbusive) {
                    fileContent += `    Detected Keywords: ${msg.detectedWords.join(', ')}\n`;
                }
                fileContent += `----------------------------------------------------\n`;
            });

            fileContent += `\n--- ABUSIVE STACK AUDIT LOG (LIFO ORDER) ---\n`;
            abuseStack.getLifoList().forEach((msg, i) => {
                fileContent += `[Stack Top ${i+1}] ${msg.sender}: "${msg.text}" (Keywords: ${msg.detectedWords.join(', ')})\n`;
            });
        }

        const blob = new Blob([fileContent], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        showToast(`Downloaded log as ${fileName}`, "success");
    };

    // Helper: Toast Notification
    function showToast(message, type = 'success') {
        const toastContainer = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `<span>${type === 'danger' ? '🚫' : '✓'}</span> <span>${message}</span>`;
        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(20px)';
            setTimeout(() => toast.remove(), 300);
        }, 3500);
    }

    // Helper: HTML Sanitize
    function escapeHtml(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
        );
    }

    // Pre-populate Initial Sample Chat Data for demo
    function loadInitialDemoData() {
        const demoMessages = [
            { sender: "Vishal Rajput", text: "Hey Ishita, did you complete the DSA summer training assignment?" },
            { sender: "Ishita", text: "Yes Vishal! I just finished implementing the Set and Stack modules." },
            { sender: "Vishal Rajput", text: "That is awesome! Let's test the live moderation system." },
            { sender: "Ishita", text: "Shut up you idiot, stop spamming the channel!" }
        ];

        demoMessages.forEach(item => {
            currentSender = item.sender;
            chatInput.value = item.text;
            handleSendMessage();
        });

        // Reset to Vishal Rajput
        currentSender = "Vishal Rajput";
        const vishalOpt = document.querySelector('.user-option[data-user="Vishal Rajput"]');
        if (vishalOpt) vishalOpt.click();
    }

    loadInitialDemoData();
});
