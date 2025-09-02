// Voice Commands Manager 
function VoiceCommands() {
    var self = this;
    this.recognition = null;
    this.isListening = false;
    this.isSupported = false;
    this.isEnabled = false; // Voice commands enabled/disabled state
    this.autoHideTimeout = null; // Auto-hide timer
    
    // Voice command mappings to tool names
    this.commandMappings = {
        // Freehand tool
        'brush': 'freehand',
        'freehand': 'freehand',
        'pen': 'freehand',
        'draw': 'freehand',
        'pencil': 'freehand',
        
        // Line tool
        'line': 'lineToTool',
        'straight line': 'lineToTool',
        'line tool': 'lineToTool',
        
        // Spray can
        'spray': 'sprayCanTool',
        'spray can': 'sprayCanTool',
        'airbrush': 'sprayCanTool',
        
        // Mirror draw
        'mirror': 'mirrorDrawTool',
        'mirror draw': 'mirrorDrawTool',
        'symmetry': 'mirrorDrawTool',
        
        // Shape tool
        'shape': 'shapeTool',
        'shapes': 'shapeTool',
        'rectangle': 'shapeTool',
        'circle': 'shapeTool',
        'ellipse': 'shapeTool',
        
        // Text tool
        'text': 'textTool',
        'type': 'textTool',
        'write': 'textTool',
        
        // Eraser
        'eraser': 'eraserTool',
        'erase': 'eraserTool',
        'rubber': 'eraserTool',
        
        // Fill bucket
        'fill': 'fillBucketTool',
        'bucket': 'fillBucketTool',
        'paint bucket': 'fillBucketTool',
        'flood fill': 'fillBucketTool',
        
        // Magnifier
        'zoom': 'magnifierTool',
        'magnifier': 'magnifierTool',
        'magnify': 'magnifierTool',
        
        // Import tool
        'import': 'importTool',
        'image': 'importTool',
        'photo': 'importTool',
        
        // Clipart
        'clipart': 'clipartTool',
        'clip art': 'clipartTool',
        'sticker': 'clipartTool',
        
        // Emoji
        'emoji': 'emojiTool',
        'emoticon': 'emojiTool',
        'smiley': 'emojiTool'
    };
    
    // Additional voice commands for actions
    this.actionCommands = {
        'clear': function() { if (helpers && helpers.clearCanvas) helpers.clearCanvas(); },
        'save': function() { if (helpers && helpers.saveCanvas) helpers.saveCanvas(); },
        'undo': function() { console.log('Undo command - implement if available'); },
        'redo': function() { console.log('Redo command - implement if available'); }
    };
    
    // Initialize speech recognition
    this.init = function() {
        // Check for browser support
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            var SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.isSupported = true;
            
            // Configure recognition settings
            this.recognition.continuous = true;
            this.recognition.interimResults = false;
            this.recognition.lang = 'en-US';
            this.recognition.maxAlternatives = 3;
            
            // Set up event handlers
            this.setupEventHandlers();
            
            console.log('Voice commands initialized successfully');
            return true;
        } else {
            console.warn('Speech recognition not supported in this browser');
            this.showUnsupportedMessage();
            this.updateNavButtonState();
            return false;
        }
    };
    
    // Set up speech recognition event handlers
    this.setupEventHandlers = function() {
        this.recognition.onstart = function() {
            self.isListening = true;
            self.updateVoiceStatus('Listening...');
            console.log('Voice recognition started');
            
            // Clear auto-hide timer when starting to listen
            self.clearAutoHideTimer();
        };
        
        this.recognition.onend = function() {
            self.isListening = false;
            self.updateVoiceStatus('Voice commands ready');
            console.log('Voice recognition ended');
            
            // Start auto-hide timer when voice recognition stops
            self.startAutoHideTimer();
        };
        
        this.recognition.onerror = function(event) {
            console.error('Speech recognition error:', event.error);
            self.updateVoiceStatus('Voice error: ' + event.error);
            self.isListening = false;
        };
        
        this.recognition.onresult = function(event) {
            var lastResult = event.results[event.results.length - 1];
            if (lastResult.isFinal) {
                var transcript = lastResult[0].transcript.toLowerCase().trim();
                console.log('Voice command heard:', transcript);
                self.processCommand(transcript);
            }
        };
    };
    
    // Process voice command
    this.processCommand = function(command) {
        // Clean up the command
        command = command.replace(/[.,!?]/g, '').trim();
        
        // Check for tool switching commands
        if (command.startsWith('switch to ')) {
            var toolName = command.replace('switch to ', '');
            this.switchTool(toolName);
        } else if (command.startsWith('use ')) {
            var toolName = command.replace('use ', '');
            this.switchTool(toolName);
        } else if (command.startsWith('select ')) {
            var toolName = command.replace('select ', '');
            this.switchTool(toolName);
        } else {
            // Direct tool name or action command
            if (this.commandMappings[command]) {
                this.switchTool(command);
            } else if (this.actionCommands[command]) {
                this.actionCommands[command]();
                this.showFeedback('Executed: ' + command);
            } else {
                this.showFeedback('Command not recognized: ' + command);
            }
        }
    };
    
    // Switch to specified tool
    this.switchTool = function(voiceCommand) {
        var toolName = this.commandMappings[voiceCommand];
        
        if (toolName && toolbox) {
            // Check if tool exists in toolbox
            var toolExists = false;
            for (var i = 0; i < toolbox.tools.length; i++) {
                if (toolbox.tools[i].name === toolName) {
                    toolExists = true;
                    break;
                }
            }
            
            if (toolExists) {
                toolbox.selectTool(toolName);
                this.showFeedback('Switched to: ' + toolName);
                console.log('Voice command: switched to', toolName);
            } else {
                this.showFeedback('Tool not available: ' + toolName);
            }
        } else {
            this.showFeedback('Unknown tool: ' + voiceCommand);
        }
    };
    
    // Start listening for voice commands
    this.startListening = function() {
        if (this.isSupported && this.isEnabled && this.recognition && !this.isListening) {
            try {
                this.recognition.start();
            } catch (e) {
                console.error('Error starting voice recognition:', e);
                this.updateVoiceStatus('Error starting voice commands');
            }
        } else if (!this.isEnabled) {
            this.showFeedback('Voice commands are disabled');
        }
    };
    
    // Stop listening for voice commands
    this.stopListening = function() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
    };
    
    // Toggle voice recognition
    this.toggle = function() {
        if (this.isListening) {
            this.stopListening();
        } else {
            this.startListening();
        }
    };
    
    // Stop listening and hide panel
    this.stopAndHide = function() {
        this.stopListening();
        // Auto-disable voice commands when stopping
        this.disable();
    };
    
    // Update voice status display
    this.updateVoiceStatus = function(message) {
        var statusElement = document.getElementById('voiceStatus');
        if (statusElement) {
            statusElement.innerHTML = message;
        }
    };
    
    // Show command feedback
    this.showFeedback = function(message) {
        var feedbackElement = document.getElementById('voiceFeedback');
        if (feedbackElement) {
            feedbackElement.innerHTML = message;
            feedbackElement.style.opacity = '1';
            
            // Fade out after 3 seconds
            setTimeout(function() {
                feedbackElement.style.opacity = '0';
            }, 3000);
        }
    };
    
    // Show unsupported browser message
    this.showUnsupportedMessage = function() {
        var message = 'Voice commands are not supported in this browser. Try Chrome, Edge, or Safari.';
        console.warn(message);
        this.updateVoiceStatus(message);
    };
    
    // Get available commands for help
    this.getAvailableCommands = function() {
        var commands = [];
        for (var command in this.commandMappings) {
            commands.push(command);
        }
        for (var action in this.actionCommands) {
            commands.push(action);
        }
        return commands.sort();
    };
    
    // Show help
    this.showHelp = function() {
        var commands = this.getAvailableCommands();
        var helpText = 'Available voice commands:\n\n';
        helpText += 'Tool switching:\n';
        helpText += '• "switch to [tool]" or "use [tool]"\n';
        helpText += '• Available tools: ' + Object.keys(this.commandMappings).join(', ') + '\n\n';
        helpText += 'Actions:\n';
        helpText += '• ' + Object.keys(this.actionCommands).join(', ');
        
        alert(helpText);
    };
    
    // Enable voice commands
    this.enable = function() {
        this.isEnabled = true;
        this.clearAutoHideTimer(); // Clear any existing timer
        
        var voiceControls = document.getElementById('voiceControls');
        var voiceToggle = document.getElementById('voiceToggle');
        
        if (voiceControls) {
            voiceControls.style.display = 'block';
        }
        
        if (voiceToggle) {
            voiceToggle.removeAttribute('disabled');
        }
        
        this.updateVoiceStatus('Voice commands enabled');
        this.updateNavButtonState();
        console.log('Voice commands enabled');
    };
    
    // Disable voice commands
    this.disable = function() {
        // Stop listening if currently active
        if (this.isListening) {
            this.stopListening();
        }
        
        // Clear auto-hide timer
        this.clearAutoHideTimer();
        
        this.isEnabled = false;
        var voiceControls = document.getElementById('voiceControls');
        var voiceToggle = document.getElementById('voiceToggle');
        
        if (voiceControls) {
            voiceControls.style.display = 'none';
        }
        
        if (voiceToggle) {
            voiceToggle.innerHTML = '<i class="fas fa-microphone"></i> Start Listening';
            voiceToggle.classList.remove('listening');
        }
        
        this.updateVoiceStatus('Voice commands disabled');
        this.updateNavButtonState();
        console.log('Voice commands disabled');
    };
    
    // Toggle voice commands enabled/disabled
    this.toggleEnabled = function() {
        if (this.isEnabled) {
            this.disable();
        } else {
            this.enable();
        }
        return this.isEnabled;
    };
    
    // Check if voice commands are enabled
    this.getEnabled = function() {
        return this.isEnabled;
    };
    
    // Update navigation button state
    this.updateNavButtonState = function() {
        var voiceToggleNav = document.getElementById('voiceToggleNav');
        if (voiceToggleNav) {
            if (!this.isSupported) {
                voiceToggleNav.classList.add('disabled');
                voiceToggleNav.innerHTML = '<i class="fas fa-microphone-slash"></i>';
                voiceToggleNav.title = 'Voice commands not supported in this browser';
            } else if (this.isEnabled) {
                voiceToggleNav.classList.add('active');
                voiceToggleNav.classList.remove('disabled');
                voiceToggleNav.innerHTML = '<i class="fas fa-microphone"></i>';
                voiceToggleNav.title = 'Disable Voice Commands';
            } else {
                voiceToggleNav.classList.remove('active');
                voiceToggleNav.classList.remove('disabled');
                voiceToggleNav.innerHTML = '<i class="fas fa-microphone-slash"></i>';
                voiceToggleNav.title = 'Enable Voice Commands';
            }
        }
    };
    
    // Start auto-hide timer (hides panel after 10 seconds of inactivity)
    this.startAutoHideTimer = function() {
        this.clearAutoHideTimer();
        this.autoHideTimeout = setTimeout(function() {
            if (self.isEnabled && !self.isListening) {
                self.showFeedback('Voice panel auto-closing due to inactivity');
                setTimeout(function() {
                    self.disable();
                }, 2000); // Show message for 2 seconds before closing
            }
        }, 10000); // 10 seconds
    };
    
    // Clear auto-hide timer
    this.clearAutoHideTimer = function() {
        if (this.autoHideTimeout) {
            clearTimeout(this.autoHideTimeout);
            this.autoHideTimeout = null;
        }
    };
}
