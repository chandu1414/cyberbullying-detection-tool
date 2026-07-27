/**
 * Data Structures & Algorithms Core Engine
 * Project: Cyberbullying Detection and Escalation Tool
 */

// 1. SET DATA STRUCTURE - Abusive Words Dictionary (O(1) Lookup)
class AbuseDetectorSet {
    constructor() {
        this.wordsSet = new Set([
            "idiot", "stupid", "hate", "dumb", "kill", "ugly",
            "loser", "fat", "fool", "moron", "trash", "worthless",
            "shut up", "annoying", "disgusting", "bastard", "jerk",
            "nonsense", "bullshit", "scam", "harass", "freak", "die",
            "abuse", "pathetically", "useless", "shut-up", "creep"
        ]);
    }

    /**
     * Add a custom word to the set
     */
    addWord(word) {
        if (word && typeof word === 'string') {
            this.wordsSet.add(word.trim().toLowerCase());
        }
    }

    /**
     * Remove a word from the set
     */
    removeWord(word) {
        if (word && typeof word === 'string') {
            this.wordsSet.delete(word.trim().toLowerCase());
        }
    }

    /**
     * Tokenize string and detect abusive keywords using Set lookup (O(1) average time)
     */
    analyzeText(text) {
        if (!text) return { isAbusive: false, detectedWords: [], cleanTokens: [] };

        // Normalize and tokenize using regex
        const tokens = text.toLowerCase().match(/\b[\w'-]+\b/g) || [];
        const detected = new Set();

        // Check single word tokens
        for (const token of tokens) {
            if (this.wordsSet.has(token)) {
                detected.add(token);
            }
        }

        // Check phrase matches like "shut up"
        const cleanText = text.toLowerCase();
        for (const word of this.wordsSet) {
            if (word.includes(' ') && cleanText.includes(word)) {
                detected.add(word);
            }
        }

        const detectedArray = Array.from(detected);
        return {
            isAbusive: detectedArray.length > 0,
            detectedWords: detectedArray,
            tokenCount: tokens.length
        };
    }

    getAllWords() {
        return Array.from(this.wordsSet);
    }
}

// 2. QUEUE DATA STRUCTURE (FIFO) - Chronological Active Chat Flow
class MessageQueue {
    constructor() {
        this.items = [];
    }

    // Enqueue new chat message
    enqueue(messageObj) {
        this.items.push(messageObj);
    }

    // Dequeue message (FIFO)
    dequeue() {
        if (this.isEmpty()) return null;
        return this.items.shift();
    }

    peek() {
        return this.isEmpty() ? null : this.items[0];
    }

    isEmpty() {
        return this.items.length === 0;
    }

    size() {
        return this.items.length;
    }

    clear() {
        this.items = [];
    }

    getAll() {
        return [...this.items];
    }
}

// 3. STACK DATA STRUCTURE (LIFO) - Abusive Message Audit Log
class AbuseStack {
    constructor() {
        this.items = [];
    }

    // Push abusive message to top of stack
    push(flaggedObj) {
        this.items.push(flaggedObj);
    }

    // Pop recent abusive message (LIFO)
    pop() {
        if (this.isEmpty()) return null;
        return this.items.pop();
    }

    peek() {
        return this.isEmpty() ? null : this.items[this.items.length - 1];
    }

    isEmpty() {
        return this.items.length === 0;
    }

    size() {
        return this.items.length;
    }

    clear() {
        this.items = [];
    }

    // Return items in LIFO order (latest first)
    getLifoList() {
        return [...this.items].reverse();
    }
}

// 4. ESCALATION MANAGER - Violation tracking and severity calculation
class EscalationManager {
    constructor(threshold = 3) {
        this.threshold = threshold;
        this.userViolations = new Map(); // username -> count
        this.escalationLog = []; // Array storing escalation incidents
    }

    recordViolation(username, messageText, detectedWords) {
        const currentCount = (this.userViolations.get(username) || 0) + 1;
        this.userViolations.set(username, currentCount);

        const isEscalated = currentCount >= this.threshold;
        const incident = {
            id: 'ESC-' + Date.now(),
            username,
            violationCount: currentCount,
            threshold: this.threshold,
            messageText,
            detectedWords,
            timestamp: new Date().toLocaleTimeString(),
            isEscalated
        };

        if (isEscalated) {
            this.escalationLog.push(incident);
        }

        return {
            count: currentCount,
            isEscalated,
            remainingBeforeEscalation: Math.max(0, this.threshold - currentCount),
            incident
        };
    }

    getUserViolations(username) {
        return this.userViolations.get(username) || 0;
    }

    resetUserViolations(username) {
        if (username) {
            this.userViolations.delete(username);
        } else {
            this.userViolations.clear();
        }
    }

    getEscalations() {
        return [...this.escalationLog];
    }
}

// Export for global access in browser
window.CyberDSA = {
    AbuseDetectorSet,
    MessageQueue,
    AbuseStack,
    EscalationManager
};
