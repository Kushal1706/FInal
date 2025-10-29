// CIT-Tech LLM Application JavaScript with Training & Feedback System

class CITTechLLM {
    constructor() {
        this.chatMessages = document.getElementById('chatMessages');
        this.chatInput = document.getElementById('chatInput');
        this.sendButton = document.getElementById('sendButton');
        this.scrollToBottomBtn = document.getElementById('scrollToBottomBtn');
        this.newMessageIndicator = document.getElementById('newMessageIndicator');
        this.tokenCount = document.querySelector('.token-count');
        this.responseTimeEl = document.getElementById('responseTime');
        this.tokensPerSecEl = document.getElementById('tokensPerSec');
        this.gpuUtilEl = document.getElementById('gpuUtil');
        this.avgFeedbackEl = document.getElementById('avgFeedback');
        
        this.conversationHistory = [];
        this.isTyping = false;
        this.currentMessageId = 0;
        this.threads = [];
        this.activeThreadId = null;
        this.trainingData = [];
        this.userFeedback = [];
        this.modelStats = {
            accuracy: 94.2,
            trainingTokens: 253200,
            feedbackCount: 0,
            userContributions: 0,
            dataUpdates: 0
        };
        
        this.knowledgeBase = {
            programs: {
                response: "CIT-Tech offers comprehensive engineering programs including BE in Computer Science & Engineering (with specializations in AI/ML, Data Science, IoT & Cyber Security, Blockchain), Information Science & Engineering, Electronics & Communication, Mechanical, Civil, and Electrical & Electronics Engineering. All undergraduate programs are 4-year duration with fees ranging Rs. 3.5-4.5 lakhs per year. We also offer MBA (2 years with Finance, HR, Marketing specializations), MCA (2 years), and M.Tech programs at the postgraduate level.",
                sources: ["Academic Programs Database", "VTU Curriculum Guidelines", "Fee Structure 2024"],
                related: [
                    "What are the specializations in Computer Science?",
                    "Tell me about MBA program details",
                    "What is the fee structure for different programs?"
                ]
            },
            placements: {
                response: "CIT-Tech has an outstanding placement record with 95% placement rate. In 2024, we achieved remarkable results: highest package of Rs. 53.5 LPA, average package of Rs. 7.2 LPA, with 120+ companies participating and 450+ offers made. Our top recruiters include industry giants like Amazon, Microsoft, TCS, Wipro, Infosys, Samsung, Intel, IBM, Cognizant, and Accenture. Our dedicated placement cell ensures comprehensive career preparation through training programs, mock interviews, and industry interactions.",
                sources: ["Placement Records 2024", "Corporate Partners Database", "Alumni Career Tracking"],
                related: [
                    "Which companies offer the highest packages?",
                    "What training is provided for placements?",
                    "How does the placement process work?"
                ]
            },
            admission: {
                response: "Admission to CIT-Tech requires 10+2 with 45% marks for general category (40% for SC/ST/OBC). You need to qualify in KCET (Karnataka Common Entrance Test) or COMEDK UGET entrance exams. Apply online through the official website with application fee of Rs. 1,600. The admission process includes document verification, fee payment, and seat confirmation. Key dates for 2025: Applications start in March, deadline in May, counseling in June-July.",
                sources: ["Admission Guidelines 2024", "KCET/COMEDK Guidelines", "University Regulations"],
                related: [
                    "What documents are required for admission?",
                    "When do applications open for next year?",
                    "Tell me about management quota admissions"
                ]
            },
            facilities: {
                response: "CIT-Tech boasts a magnificent 16-acre campus with world-class infrastructure: Central Library with 50,000+ books and digital resources (capacity 500 students), 8 computer labs with 400+ systems, separate hostels for boys and girls (capacity 1200 students total), complete sports facilities including gymnasium, swimming pool, cricket, football, basketball, and badminton courts. The campus is fully Wi-Fi enabled with 24/7 security and modern amenities.",
                sources: ["Campus Infrastructure Report", "Facilities Audit 2024", "Student Amenities Guide"],
                related: [
                    "Tell me about hostel facilities",
                    "What sports facilities are available?",
                    "How is the library equipped?"
                ]
            },
            events: {
                response: "CIT-Tech hosts vibrant cultural and technical events throughout the year. Our flagship annual cultural fest 'Chiguru' attracts 15,000+ visitors from 50+ colleges, featuring music, dance, drama, and literary competitions. 'Intuit' is our premier technical fest showcasing innovations, hackathons, and technical competitions. The MBA department organizes 'Pinnacle', a management fest with case studies, business simulations, and leadership events. Regular workshops, seminars, and guest lectures by industry experts enhance the academic experience.",
                sources: ["Event Calendar 2024", "Student Activities Report", "Cultural Committee Records"],
                related: [
                    "When is the next Chiguru fest?",
                    "What technical competitions are held?",
                    "How can students participate in events?"
                ]
            },
            research: {
                response: "CIT-Tech actively promotes research and innovation across all departments. We have established research centers in emerging technologies like AI/ML, IoT, Cybersecurity, and Sustainable Engineering. Faculty members are engaged in funded research projects from agencies like DST, AICTE, and industry partners. Students can participate in research through final year projects, internships, and publication opportunities. We encourage patent filing and have technology transfer partnerships with industry. Regular research symposiums and conferences are conducted to showcase innovations.",
                sources: ["Research Publications Database", "Patent Records", "Industry Collaboration Reports"],
                related: [
                    "What research areas are available?",
                    "How can students get involved in research?",
                    "Are there research scholarships available?"
                ]
            }
        };
        
        // Initialize immediately
        this.initializeEventListeners();
        this.initializeScrollBehavior();
        this.initializeThreads();
        
        // Focus on input for immediate usability
        setTimeout(() => {
            if (this.chatInput) {
                this.chatInput.focus();
            }
        }, 100);
    }
    
    initializeEventListeners() {
        // Send button and Enter key - CORE FUNCTIONALITY
        if (this.sendButton) {
            this.sendButton.addEventListener('click', () => {
                console.log('Send button clicked');
                this.sendMessage();
            });
        }
        
        if (this.chatInput) {
            this.chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    console.log('Enter key pressed');
                    this.sendMessage();
                }
            });
            
            // Input token counting
            this.chatInput.addEventListener('input', () => {
                const tokens = this.estimateTokens(this.chatInput.value);
                if (this.tokenCount) {
                    this.tokenCount.textContent = `${tokens} tokens`;
                }
            });
        }
        
        // Global keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + End to scroll to bottom
            if ((e.ctrlKey || e.metaKey) && e.key === 'End') {
                e.preventDefault();
                this.scrollToBottom(true);
                this.hideNewMessageIndicator();
            }
            
            // Ctrl/Cmd + Home to scroll to top
            if ((e.ctrlKey || e.metaKey) && e.key === 'Home') {
                e.preventDefault();
                if (this.chatMessages) {
                    this.chatMessages.scrollTo({
                        top: 0,
                        behavior: 'smooth'
                    });
                }
            }
        });
        
        // New thread button
        const newThreadBtn = document.querySelector('.new-thread-btn');
        if (newThreadBtn) {
            newThreadBtn.addEventListener('click', () => {
                console.log('New thread clicked');
                this.createNewThread();
            });
        }
        
        console.log('All event listeners initialized');
    }

    initializeThreads() {
        try {
            const stored = localStorage.getItem('cit_threads');
            const activeId = localStorage.getItem('cit_active_thread_id');
            this.threads = stored ? JSON.parse(stored) : [];
            this.activeThreadId = activeId || null;
        } catch (e) {
            console.warn('Failed to load threads from localStorage', e);
            this.threads = [];
            this.activeThreadId = null;
        }

        if (!this.threads || this.threads.length === 0) {
            this.createNewThread();
            return;
        }

        // Ensure active thread is valid
        const active = this.threads.find(t => t.id === this.activeThreadId) || this.threads[0];
        this.activeThreadId = active.id;
        this.saveThreads();
        this.renderThreadList();
        this.renderThreadMessages(active);
    }

    saveThreads() {
        try {
            localStorage.setItem('cit_threads', JSON.stringify(this.threads));
            if (this.activeThreadId) localStorage.setItem('cit_active_thread_id', this.activeThreadId);
        } catch (e) {
            console.warn('Failed to save threads to localStorage', e);
        }
    }

    createNewThread() {
        const id = 't_' + Date.now();
        const newThread = {
            id,
            title: 'New Chat',
            preview: 'Start a conversation...',
            createdAt: new Date().toISOString(),
            history: [] // array of {id, user, assistant, timestamp}
        };
        this.threads.unshift(newThread);
        this.activeThreadId = id;
        this.conversationHistory = [];
        this.currentMessageId = 0;
        this.renderWelcome();
        this.renderThreadList();
        this.saveThreads();
    }

    setActiveThread(threadId) {
        const thread = this.threads.find(t => t.id === threadId);
        if (!thread) return;
        this.activeThreadId = threadId;
        this.conversationHistory = [...thread.history];
        this.currentMessageId = this.conversationHistory.length > 0 ? this.conversationHistory[this.conversationHistory.length - 1].id : 0;
        this.renderThreadMessages(thread);
        this.renderThreadList();
        this.saveThreads();
    }

    renderThreadList() {
        const list = document.querySelector('.thread-list');
        if (!list) return;
        list.innerHTML = '';
        this.threads.forEach(thread => {
            const item = document.createElement('div');
            item.className = 'thread-item' + (thread.id === this.activeThreadId ? ' active' : '');
            item.innerHTML = `
                <div class="thread-title">${this.escapeHtml(thread.title || 'Chat')}</div>
                <div class="thread-preview">${this.escapeHtml(thread.preview || '')}</div>
            `;
            item.addEventListener('click', () => this.setActiveThread(thread.id));
            list.appendChild(item);
        });
    }

    renderThreadMessages(thread) {
        // Clear messages area and render either welcome or history
        this.chatMessages.innerHTML = '';
        if (!thread.history || thread.history.length === 0) {
            this.renderWelcome();
            return;
        }
        thread.history.forEach(entry => {
            this.addMessage(entry.user, 'user', [], [], entry.id, false);
            this.addMessage(entry.assistant, 'assistant', [], [], entry.id, false);
        });
        this.scrollToBottom(false);
    }

    renderWelcome() {
        this.chatMessages.innerHTML = `
            <div class="welcome-message">
                <div class="welcome-content">
                    <h2>Hello, welcome to CIT-Tech Bot.</h2>
                    <p>Ask anything about programs, admissions, placements, and campus life.</p>
                </div>
            </div>
        `;
    }
    
    initializeFeedbackModal() {
        const modal = document.getElementById('feedbackModal');
        const closeBtn = document.getElementById('closeFeedback');
        const skipBtn = document.getElementById('skipFeedback');
        const submitBtn = document.getElementById('submitFeedback');
        const stars = document.querySelectorAll('.star');
        
        let selectedRating = 0;
        let currentMessageId = null;
        
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeFeedbackModal());
        }
        if (skipBtn) {
            skipBtn.addEventListener('click', () => this.closeFeedbackModal());
        }
        
        stars.forEach(star => {
            star.addEventListener('click', () => {
                selectedRating = parseInt(star.getAttribute('data-rating'));
                this.updateStarRating(selectedRating);
                console.log('Star rating selected:', selectedRating);
            });
        });
        
        if (submitBtn) {
            submitBtn.addEventListener('click', () => {
                const feedbackText = document.getElementById('feedbackText')?.value || '';
                const correctionText = document.getElementById('correctionText')?.value || '';
                
                console.log('Submitting feedback:', selectedRating, feedbackText, correctionText);
                this.submitUserFeedback(currentMessageId, selectedRating, feedbackText, correctionText);
                this.closeFeedbackModal();
            });
        }
        
        this.feedbackModal = {
            modal,
            setMessageId: (id) => { currentMessageId = id; },
            setRating: (rating) => { 
                selectedRating = rating;
                this.updateStarRating(rating);
            }
        };
    }
    
    initializeDataUploadModal() {
        const modal = document.getElementById('dataUploadModal');
        const closeBtn = document.getElementById('closeDataUpload');
        const cancelBtn = document.getElementById('cancelUpload');
        const startBtn = document.getElementById('startUpload');
        const fileInput = document.getElementById('trainingFileInput');
        const dragArea = document.getElementById('dragDropArea');
        
        let uploadFiles = [];
        
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeDataUploadModal());
        }
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => this.closeDataUploadModal());
        }
        
        if (dragArea) {
            dragArea.addEventListener('click', () => {
                if (fileInput) fileInput.click();
            });
        }
        
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                uploadFiles = Array.from(e.target.files);
                this.updateUploadFileList(uploadFiles);
            });
        }
        
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                if (uploadFiles.length > 0) {
                    this.processTrainingFiles(uploadFiles);
                    this.closeDataUploadModal();
                }
            });
        }
        
        this.dataUploadModal = { modal, uploadFiles: () => uploadFiles };
    }
    
    initializeScrollBehavior() {
        // Scroll to bottom button functionality
        if (this.scrollToBottomBtn) {
            this.scrollToBottomBtn.addEventListener('click', () => {
                this.scrollToBottom(true);
                this.hideNewMessageIndicator();
            });
        }
        
        // New message indicator functionality
        if (this.newMessageIndicator) {
            this.newMessageIndicator.addEventListener('click', () => {
                this.scrollToBottom(true);
                this.hideNewMessageIndicator();
            });
        }
        
        // Monitor scroll position to show/hide scroll to bottom button
        if (this.chatMessages) {
            this.chatMessages.addEventListener('scroll', () => {
                this.updateScrollToBottomButton();
                this.updateNewMessageIndicator();
            });
        }
    }
    
    updateScrollToBottomButton() {
        if (!this.scrollToBottomBtn || !this.chatMessages) return;
        
        const isNearBottom = this.isNearBottom();
        const isAtBottom = this.chatMessages.scrollTop + this.chatMessages.clientHeight >= this.chatMessages.scrollHeight - 10;
        
        if (isAtBottom) {
            this.scrollToBottomBtn.classList.remove('visible');
        } else {
            this.scrollToBottomBtn.classList.add('visible');
        }
    }
    
    updateNewMessageIndicator() {
        if (!this.newMessageIndicator || !this.chatMessages) return;
        
        const isAtBottom = this.chatMessages.scrollTop + this.chatMessages.clientHeight >= this.chatMessages.scrollHeight - 10;
        
        if (isAtBottom) {
            this.hideNewMessageIndicator();
        }
    }
    
    showNewMessageIndicator() {
        if (this.newMessageIndicator && !this.isNearBottom()) {
            this.newMessageIndicator.classList.add('visible');
        }
    }
    
    hideNewMessageIndicator() {
        if (this.newMessageIndicator) {
            this.newMessageIndicator.classList.remove('visible');
        }
    }
    
    initializeDragAndDrop() {
        const fileUploadArea = document.getElementById('fileUploadArea');
        const dragDropArea = document.getElementById('dragDropArea');
        
        [fileUploadArea, dragDropArea].forEach(area => {
            if (area) {
                ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
                    area.addEventListener(eventName, this.preventDefaults, false);
                });
                
                ['dragenter', 'dragover'].forEach(eventName => {
                    area.addEventListener(eventName, () => area.classList.add('dragover'), false);
                });
                
                ['dragleave', 'drop'].forEach(eventName => {
                    area.addEventListener(eventName, () => area.classList.remove('dragover'), false);
                });
                
                area.addEventListener('drop', (e) => {
                    const files = e.dataTransfer.files;
                    this.handleFileSelection(files);
                }, false);
            }
        });
    }
    
    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    estimateTokens(text) {
        return Math.ceil(text.length / 4);
    }
    
    async sendMessage() {
        const message = this.chatInput.value.trim();
        console.log('Sending message:', message);
        
        if (!message || this.isTyping) {
            console.log('Message empty or already typing');
            return;
        }
        
        const messageId = ++this.currentMessageId;
        
        // Add user message
        this.addMessage(message, 'user', [], [], messageId);
        this.chatInput.value = '';
        if (this.tokenCount) {
            this.tokenCount.textContent = '0 tokens';
        }
        
        // Show typing indicator
        this.showTypingIndicator();
        
        // Simulate processing delay
        const startTime = Date.now();
        await this.delay(1500 + Math.random() * 1000);
        
        // Generate and show response
        const responseData = this.generateResponse(message);
        this.hideTypingIndicator();
        this.addMessage(responseData.response, 'assistant', [], [], messageId);
        
        // Minimal app: no metrics panel
        
        // Update conversation history
        const entry = {
            id: messageId,
            user: message, 
            assistant: responseData.response,
            timestamp: new Date(),
            feedback: null
        };
        this.conversationHistory.push(entry);

        // Persist to active thread
        const thread = this.threads.find(t => t.id === this.activeThreadId);
        if (thread) {
            thread.history.push(entry);
            // Update title/preview heuristics
            if (!thread.title || thread.title === 'New Chat' || thread.title === 'Current Session') {
                thread.title = message.length > 28 ? message.slice(0, 28) + '…' : message;
            }
            thread.preview = responseData.response.length > 42 ? responseData.response.slice(0, 42) + '…' : responseData.response;
        }
        this.renderThreadList();
        this.saveThreads();
        
        // Auto-scroll if user is near bottom
        this.autoScrollIfNearBottom();
        
        console.log('Message sent successfully');
    }
    
    generateResponse(query) {
        const lowerQuery = query.toLowerCase();
        
        // Remove training-related special handling
        
        // Determine query type and generate appropriate response
        if (lowerQuery.includes('program') || lowerQuery.includes('course') || lowerQuery.includes('degree')) {
            return this.knowledgeBase.programs;
        } else if (lowerQuery.includes('placement') || lowerQuery.includes('job') || lowerQuery.includes('career') || lowerQuery.includes('package')) {
            return this.knowledgeBase.placements;
        } else if (lowerQuery.includes('admission') || lowerQuery.includes('apply') || lowerQuery.includes('eligibility') || lowerQuery.includes('entrance')) {
            return this.knowledgeBase.admission;
        } else if (lowerQuery.includes('facilities') || lowerQuery.includes('campus') || lowerQuery.includes('infrastructure') || lowerQuery.includes('hostel')) {
            return this.knowledgeBase.facilities;
        } else if (lowerQuery.includes('event') || lowerQuery.includes('fest') || lowerQuery.includes('cultural') || lowerQuery.includes('chiguru') || lowerQuery.includes('intuit')) {
            return this.knowledgeBase.events;
        } else if (lowerQuery.includes('research') || lowerQuery.includes('innovation') || lowerQuery.includes('project')) {
            return this.knowledgeBase.research;
        } else {
            // General response for other queries
            return {
                response: "Thank you for your question about CIT-Tech. As a specialized institutional AI trained on comprehensive Cambridge Institute of Technology data, I can help you with information about our academic programs, admission procedures, placement statistics, campus facilities, events, and research opportunities. Could you please be more specific about what aspect of CIT-Tech you'd like to know about? Your feedback on my responses helps me learn and improve!",
                sources: ["General Knowledge Base", "Institutional Database"],
                related: [
                    "What programs does CIT-Tech offer?",
                    "Tell me about campus facilities",
                    "How are the placement opportunities?"
                ]
            };
        }
    }
    
    addMessage(content, sender, sources = [], related = [], messageId = null, animate = true) {
        console.log('Adding message:', sender, content.substring(0, 50) + '...');
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        if (messageId) {
            messageDiv.setAttribute('data-message-id', messageId);
        }
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.textContent = sender === 'user' ? 'U' : 'CIT';
        
        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        
        const messageText = document.createElement('div');
        messageText.className = 'message-text';
        
        if (sender === 'assistant') {
            // Simulate typing animation
            if (animate) {
                this.typeText(messageText, content);
            } else {
                messageText.textContent = content;
            }
            
            // Minimal action: copy only
            setTimeout(() => {
                const actionsDiv = document.createElement('div');
                actionsDiv.className = 'message-actions';
                const copyBtn = document.createElement('button');
                copyBtn.className = 'action-button';
                copyBtn.innerHTML = '<i class="fas fa-copy"></i> Copy';
                copyBtn.addEventListener('click', () => this.copyToClipboard(content));
                actionsDiv.appendChild(copyBtn);
                messageContent.appendChild(actionsDiv);
            }, content.length * 15);
            
            // Remove sources and related UI for minimal chat
        } else {
            messageText.textContent = content;
        }
        
        messageContent.appendChild(messageText);
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(messageContent);
        
        // Remove welcome message if it exists
        const welcomeMessage = this.chatMessages.querySelector('.welcome-message');
        if (welcomeMessage) {
            welcomeMessage.style.display = 'none';
        }
        
        this.chatMessages.appendChild(messageDiv);
        
        // Show new message indicator if user is not at bottom
        if (!this.isNearBottom()) {
            this.showNewMessageIndicator();
        }
        
        this.autoScrollIfNearBottom();
    }
    
    typeText(element, text) {
        let index = 0;
        const typeSpeed = 15;
        
        const typeChar = () => {
            if (index < text.length) {
                element.textContent += text[index];
                index++;
                setTimeout(typeChar, typeSpeed);
            }
        };
        
        typeChar();
    }
    
    showTypingIndicator() {
        this.isTyping = true;
        if (this.sendButton) {
            this.sendButton.disabled = true;
        }
        
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message assistant typing-indicator';
        typingDiv.id = 'typing-indicator';
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.textContent = 'CIT';
        
        const typingContent = document.createElement('div');
        typingContent.className = 'message-content';
        typingContent.innerHTML = `
            <div class="typing-indicator">
                <span>Thinking</span>
                <div class="typing-dots">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        `;
        
        typingDiv.appendChild(avatar);
        typingDiv.appendChild(typingContent);
        this.chatMessages.appendChild(typingDiv);
        this.autoScrollIfNearBottom();
    }
    
    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
        this.isTyping = false;
        if (this.sendButton) {
            this.sendButton.disabled = false;
        }
    }
    
    quickFeedback(messageId, rating) {
        console.log('Quick feedback submitted:', messageId, rating);
        this.submitUserFeedback(messageId, rating, '', '');
        
        const messageEl = document.querySelector(`[data-message-id="${messageId}"]`);
        if (messageEl) {
            const actionsDiv = messageEl.querySelector('.message-actions');
            if (actionsDiv) {
                const indicator = document.createElement('span');
                indicator.className = 'feedback-indicator';
                indicator.innerHTML = '<i class="fas fa-check"></i> Thanks for your feedback!';
                actionsDiv.appendChild(indicator);
                
                setTimeout(() => indicator.remove(), 3000);
            }
        }
    }
    
    openFeedbackModal(messageId) {
        console.log('Opening feedback modal for message:', messageId);
        if (this.feedbackModal) {
            this.feedbackModal.setMessageId(messageId);
            this.feedbackModal.setRating(0);
            
            const feedbackText = document.getElementById('feedbackText');
            const correctionText = document.getElementById('correctionText');
            if (feedbackText) feedbackText.value = '';
            if (correctionText) correctionText.value = '';
            
            const modal = document.getElementById('feedbackModal');
            if (modal) {
                modal.classList.remove('hidden');
            }
        }
    }
    
    closeFeedbackModal() {
        const modal = document.getElementById('feedbackModal');
        if (modal) {
            modal.classList.add('hidden');
        }
    }
    
    updateStarRating(rating) {
        const stars = document.querySelectorAll('.star');
        stars.forEach((star, index) => {
            if (index < rating) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        });
    }
    
    submitUserFeedback(messageId, rating, feedbackText, correctionText) {
        const feedback = {
            messageId,
            rating,
            feedbackText,
            correctionText,
            timestamp: new Date()
        };
        
        this.userFeedback.push(feedback);
        this.modelStats.feedbackCount++;
        
        // Update conversation history
        const conversation = this.conversationHistory.find(c => c.id === messageId);
        if (conversation) {
            conversation.feedback = feedback;
        }
        
        // Simulate model improvement
        if (rating >= 4) {
            this.modelStats.accuracy += 0.01;
        } else if (rating <= 2) {
            this.modelStats.accuracy -= 0.005;
        }
        
        // Add to feedback list in UI
        this.addFeedbackToList(feedback);
        
        // Update model stats
        this.updateModelStats();
        
        // Show success toast
        this.showToast('Feedback submitted successfully! Your input helps improve the model.', 'success');
        
        // Simulate learning from feedback
        if (correctionText) {
            this.simulateLearningFromFeedback(correctionText);
        }
        
        console.log('Feedback submitted:', feedback);
    }
    
    addFeedbackToList(feedback) {
        const feedbackList = document.getElementById('feedbackList');
        if (!feedbackList) return;
        
        const feedbackItem = document.createElement('div');
        feedbackItem.className = 'feedback-item';
        
        const starsHtml = '⭐'.repeat(feedback.rating) + '☆'.repeat(5 - feedback.rating);
        
        feedbackItem.innerHTML = `
            <div class="feedback-rating">${starsHtml}</div>
            <div class="feedback-text">${feedback.feedbackText || 'Quick feedback'}</div>
            <div class="feedback-time">Just now</div>
        `;
        
        feedbackList.insertBefore(feedbackItem, feedbackList.firstChild);
        
        // Keep only last 5 feedback items
        while (feedbackList.children.length > 5) {
            feedbackList.removeChild(feedbackList.lastChild);
        }
    }
    
    simulateLearningFromFeedback(correctionText) {
        // Simulate adding correction to training data
        this.trainingData.push({
            type: 'user_correction',
            content: correctionText,
            timestamp: new Date()
        });
        
        this.modelStats.userContributions++;
        this.modelStats.dataUpdates++;
        this.updateModelStats();
        
        this.showToast('Your correction has been added to the training data!', 'info');
    }
    
    toggleFileUploadArea() {
        const fileUploadArea = document.getElementById('fileUploadArea');
        if (fileUploadArea) {
            fileUploadArea.classList.toggle('active');
        }
    }
    
    handleFileSelection(files) {
        const fileArray = Array.from(files);
        
        fileArray.forEach(file => {
            const fileData = {
                name: file.name,
                size: file.size,
                type: file.type,
                content: null,
                timestamp: new Date()
            };
            
            // Simulate file processing
            this.processFile(file, fileData);
        });
        
        this.showToast(`${fileArray.length} file(s) uploaded for training!`, 'success');
    }
    
    processFile(file, fileData) {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            fileData.content = e.target.result;
            this.trainingData.push(fileData);
            this.modelStats.userContributions++;
            this.modelStats.dataUpdates++;
            this.updateModelStats();
        };
        
        reader.readAsText(file);
    }
    
    openDataUploadModal() {
        const modal = document.getElementById('dataUploadModal');
        if (modal) {
            modal.classList.remove('hidden');
        }
    }
    
    closeDataUploadModal() {
        const modal = document.getElementById('dataUploadModal');
        if (modal) {
            modal.classList.add('hidden');
        }
        
        const fileList = document.getElementById('uploadFileList');
        if (fileList) {
            fileList.innerHTML = '';
        }
        
        const fileInput = document.getElementById('trainingFileInput');
        if (fileInput) {
            fileInput.value = '';
        }
    }
    
    updateUploadFileList(files) {
        const fileList = document.getElementById('uploadFileList');
        if (!fileList) return;
        
        fileList.innerHTML = '';
        
        files.forEach((file, index) => {
            const fileItem = document.createElement('div');
            fileItem.className = 'file-item';
            
            fileItem.innerHTML = `
                <div class="file-info">
                    <i class="fas fa-file file-icon"></i>
                    <div class="file-details">
                        <div class="file-name">${file.name}</div>
                        <div class="file-size">${this.formatFileSize(file.size)}</div>
                    </div>
                </div>
                <button class="file-remove" data-index="${index}">
                    <i class="fas fa-times"></i>
                </button>
            `;
            
            const removeBtn = fileItem.querySelector('.file-remove');
            removeBtn.addEventListener('click', () => {
                files.splice(index, 1);
                this.updateUploadFileList(files);
            });
            
            fileList.appendChild(fileItem);
        });
    }
    
    processTrainingFiles(files) {
        files.forEach(file => {
            this.processFile(file, {
                name: file.name,
                size: file.size,
                type: file.type,
                content: null,
                timestamp: new Date()
            });
        });
        
        this.modelStats.trainingTokens += files.length * 1000; // Simulate token increase
        this.simulateRetraining();
        
        this.showToast(`${files.length} training files processed successfully!`, 'success');
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    simulateRetraining() {
        this.showToast('Starting model retraining with new data...', 'info');
        
        // Simulate retraining progress
        let progress = 0;
        const interval = setInterval(() => {
            progress += 20;
            
            if (progress <= 100) {
                this.showToast(`Retraining progress: ${progress}%`, 'info');
            } else {
                clearInterval(interval);
                this.modelStats.accuracy += 0.1;
                this.updateModelStats();
                this.showToast('Model retraining completed! Accuracy improved.', 'success');
            }
        }, 800);
    }
    
    showTrainingDataView() {
        const dataCount = this.trainingData.length;
        const userContributions = this.modelStats.userContributions;
        
        this.showToast(`Training data: ${dataCount} files, ${userContributions} user contributions`, 'info');
    }
    
    toggleTrainingMode(enabled) {
        const trainingMode = document.getElementById('trainingMode');
        const fileUploadArea = document.getElementById('fileUploadArea');
        
        if (enabled) {
            if (trainingMode) {
                trainingMode.textContent = 'Training Mode: ON';
                trainingMode.style.color = 'var(--color-success)';
            }
            if (fileUploadArea) {
                fileUploadArea.classList.add('active');
            }
        } else {
            if (trainingMode) {
                trainingMode.textContent = 'Training Mode: OFF';
                trainingMode.style.color = 'var(--color-text-secondary)';
            }
            if (fileUploadArea) {
                fileUploadArea.classList.remove('active');
            }
        }
    }
    
    copyToClipboard(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => {
                // No toast in minimal UI
            }).catch(() => {
                // Silent fail
            });
        } else {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            try {
                document.execCommand('copy');
                // No toast
            } catch (err) {
                // No toast
            }
            document.body.removeChild(textArea);
        }
    }
    // Toast removed in minimal UI
    
    // Metrics removed in simplified UI
    
    // Model stats removed in simplified UI
    
    // Metrics simulation removed
    
    startNewThread() {
        this.conversationHistory = [];
        this.currentMessageId = 0;
        this.renderWelcome();
        // No metrics to reset in simplified UI
    }
    
    scrollToBottom(smooth = true) {
        if (this.chatMessages) {
            const scrollOptions = {
                top: this.chatMessages.scrollHeight,
                behavior: smooth ? 'smooth' : 'auto'
            };
            this.chatMessages.scrollTo(scrollOptions);
        }
    }
    
    scrollToMessage(messageId) {
        const messageElement = document.querySelector(`[data-message-id="${messageId}"]`);
        if (messageElement && this.chatMessages) {
            messageElement.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });
        }
    }
    
    isNearBottom() {
        if (!this.chatMessages) return true;
        const threshold = 100; // pixels from bottom
        return (this.chatMessages.scrollHeight - this.chatMessages.scrollTop - this.chatMessages.clientHeight) < threshold;
    }
    
    autoScrollIfNearBottom() {
        if (this.isNearBottom()) {
            this.scrollToBottom(true);
        }
    }
    
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    escapeHtml(str) {
        if (str == null) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing CIT-Tech LLM...');
    window.citTechLLM = new CITTechLLM();
    
    // Add some dynamic behavior to UI elements
    setInterval(() => {
        const indicators = document.querySelectorAll('.status-indicator.active');
        indicators.forEach(indicator => {
            indicator.style.opacity = indicator.style.opacity === '0.5' ? '1' : '0.5';
        });
    }, 1000);
    
    console.log('CIT-Tech LLM initialized successfully');
});