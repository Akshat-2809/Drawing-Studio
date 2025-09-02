// Emoji Tool 
function EmojiTool() {
    this.name = "emoji";
    this.icon = "assets/emoji.jpg";
    
    // Emoji properties
    this.isPlacingEmoji = false;
    this.selectedEmoji = "😀";
    this.emojiSize = 48;
    this.emojis = [];
    this.selectedEmojiObj = null;
    this.isDragging = false;
    this.dragOffset = {x: 0, y: 0};
    
    // Panel state
    this.panelOpen = false;
    
    // Double-click detection
    this.lastClickTime = 0;
    this.lastClickedEmoji = null;
    this.DOUBLE_CLICK_TIME = 300;
    
    var self = this;
    
    // Emoji categories and data
    this.emojiCategories = {
        "Smileys": ["😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "😊", "😇", "🙂", "🙃", "😉", "😌", "😍", "🥰", "😘", "😗", "😙", "😚", "😋", "😛", "😜", "🤪", "😝", "🤑", "🤗", "🤭", "🤫", "🤔", "🤐", "🤨", "😐", "😑", "😶", "😏", "😒", "🙄", "😬", "🤥"],
        "Animals": ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯", "🦁", "🐮", "🐷", "🐸", "🐵", "🙈", "🙉", "🙊", "🐒", "🐔", "🐧", "🐦", "🐤", "🐣", "🐥", "🦆", "🦅", "🦉", "🦇", "🐺", "🐗", "🐴", "🦄", "🐝", "🐛", "🦋", "🐌", "🐞", "🐜", "🦟"],
        "Food": ["🍎", "🍊", "🍋", "🍌", "🍉", "🍇", "🍓", "🍈", "🍒", "🍑", "🥭", "🍍", "🥥", "🥝", "🍅", "🍆", "🥑", "🥦", "🥬", "🥒", "🌶️", "🌽", "🥕", "🧄", "🧅", "🥔", "🍠", "🥐", "🍞", "🥖", "🥨", "🧀", "🥚", "🍳", "🧈", "🥞", "🧇", "🥓", "🥩", "🍗"],
        "Activities": ["⚽", "🏀", "🏈", "⚾", "🥎", "🎾", "🏐", "🏉", "🥏", "🎱", "🪀", "🏓", "🏸", "🏒", "🏑", "🥍", "🏏", "🎿", "🛷", "⛸️", "🛼", "🛹", "⛳", "🎯", "🪁", "🎱", "🔮", "🪄", "🧿", "🎮", "🕹️", "🎰", "🎲", "🧩", "🃏", "🀄", "🎴", "🎭", "🖼️", "🎨"],
        "Objects": ["⌚", "📱", "📲", "💻", "⌨️", "🖥️", "🖨️", "🖱️", "🖲️", "🕹️", "🗜️", "💽", "💾", "💿", "📀", "📼", "📷", "📸", "📹", "🎥", "📽️", "🎞️", "📞", "☎️", "📟", "📠", "📺", "📻", "🎙️", "🎚️", "🎛️", "🧭", "⏱️", "⏲️", "⏰", "🕰️", "⌛", "⏳", "📡", "🔋"],
        "Hearts": ["❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎", "💔", "❣️", "💕", "💞", "💓", "💗", "💖", "💘", "💝", "💟", "☮️", "✝️", "☪️", "🕉️", "☸️", "✡️", "🔯", "🕎", "☯️", "☦️", "🛐", "⛎", "♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐"]
    };
    
    this.currentCategory = "Smileys";
    
    // Initialize the tool
    this.draw = function() {
        // Draw all placed emojis
        for (let i = 0; i < this.emojis.length; i++) {
            let emoji = this.emojis[i];
            push();
            textAlign(CENTER, CENTER);
            textSize(emoji.size);
            text(emoji.character, emoji.x, emoji.y);
            
            // Draw selection border if this emoji is selected
            if (emoji === this.selectedEmojiObj) {
                stroke(102, 126, 234);
                strokeWeight(2);
                noFill();
                let bounds = this.getEmojiBounds(emoji);
                rect(bounds.x, bounds.y, bounds.width, bounds.height);
            }
            pop();
        }
        
        // Show preview when placing
        if (this.isPlacingEmoji && !this.panelOpen) {
            push();
            textAlign(CENTER, CENTER);
            textSize(this.emojiSize);
            fill(red(colourP?.selectedColour || 0), green(colourP?.selectedColour || 0), blue(colourP?.selectedColour || 0), 150);
            text(this.selectedEmoji, mouseX, mouseY);
            pop();
        }
    };
    
    // Mouse pressed handler
    this.mousePressed = function() {
        if (this.panelOpen) return;
        
        let currentTime = millis();
        let clickedEmoji = this.getEmojiAtPosition(mouseX, mouseY);
        
        if (clickedEmoji) {
            // Check for double-click to edit
            if (clickedEmoji === this.lastClickedEmoji && 
                currentTime - this.lastClickTime < this.DOUBLE_CLICK_TIME) {
                this.openEmojiPanel();
                return;
            }
            
            // Select the emoji for dragging
            this.selectedEmojiObj = clickedEmoji;
            this.isDragging = true;
            this.dragOffset.x = mouseX - clickedEmoji.x;
            this.dragOffset.y = mouseY - clickedEmoji.y;
            this.lastClickedEmoji = clickedEmoji;
            this.lastClickTime = currentTime;
        } else {
            // Place new emoji
            if (this.isPlacingEmoji) {
                this.placeEmoji(mouseX, mouseY);
            } else {
                this.selectedEmojiObj = null;
            }
        }
    };
    
    // Mouse dragged handler
    this.mouseDragged = function() {
        if (this.isDragging && this.selectedEmojiObj) {
            this.selectedEmojiObj.x = mouseX - this.dragOffset.x;
            this.selectedEmojiObj.y = mouseY - this.dragOffset.y;
        }
    };
    
    // Mouse released handler
    this.mouseReleased = function() {
        this.isDragging = false;
    };
    
    // Key pressed handler
    this.keyPressed = function() {
        if (keyCode === DELETE || keyCode === BACKSPACE) {
            if (this.selectedEmojiObj) {
                this.deleteEmoji(this.selectedEmojiObj);
            }
        } else if (key === 'e' || key === 'E') {
            this.openEmojiPanel();
        }
    };
    
    // Place emoji at position
    this.placeEmoji = function(x, y) {
        let newEmoji = {
            character: this.selectedEmoji,
            x: x,
            y: y,
            size: this.emojiSize,
            id: Date.now() + Math.random()
        };
        this.emojis.push(newEmoji);
        this.selectedEmojiObj = newEmoji;
    };
    
    // Delete emoji
    this.deleteEmoji = function(emoji) {
        let index = this.emojis.indexOf(emoji);
        if (index > -1) {
            this.emojis.splice(index, 1);
            if (this.selectedEmojiObj === emoji) {
                this.selectedEmojiObj = null;
            }
        }
    };
    
    // Get emoji at position
    this.getEmojiAtPosition = function(x, y) {
        for (let i = this.emojis.length - 1; i >= 0; i--) {
            let emoji = this.emojis[i];
            let bounds = this.getEmojiBounds(emoji);
            if (x >= bounds.x && x <= bounds.x + bounds.width &&
                y >= bounds.y && y <= bounds.y + bounds.height) {
                return emoji;
            }
        }
        return null;
    };
    
    // Get emoji bounds
    this.getEmojiBounds = function(emoji) {
        let padding = 5;
        return {
            x: emoji.x - emoji.size/2 - padding,
            y: emoji.y - emoji.size/2 - padding,
            width: emoji.size + padding * 2,
            height: emoji.size + padding * 2
        };
    };
    
    // Open emoji panel
    this.openEmojiPanel = function() {
        if (this.panelOpen) return;
        
        this.panelOpen = true;
        this.createEmojiPanel();
    };
    
    // Close emoji panel
    this.closeEmojiPanel = function() {
        this.panelOpen = false;
        let panel = document.getElementById('emojiPanel');
        let overlay = document.getElementById('emojiOverlay');
        if (panel) panel.style.display = 'none';
        if (overlay) overlay.style.display = 'none';
    };
    
    // Create emoji panel
    this.createEmojiPanel = function() {
        // Remove existing panel
        let existingPanel = document.getElementById('emojiPanel');
        let existingOverlay = document.getElementById('emojiOverlay');
        if (existingPanel) existingPanel.remove();
        if (existingOverlay) existingOverlay.remove();
        
        // Create overlay
        let overlay = document.createElement('div');
        overlay.id = 'emojiOverlay';
        overlay.className = 'emoji-overlay';
        overlay.style.display = 'block';
        overlay.onclick = () => this.closeEmojiPanel();
        
        // Create panel
        let panel = document.createElement('div');
        panel.id = 'emojiPanel';
        panel.className = 'emoji-panel';
        panel.style.display = 'block';
        
        // Create header
        let header = document.createElement('div');
        header.className = 'emoji-panel-header';
        
        let title = document.createElement('div');
        title.className = 'emoji-panel-title';
        title.innerHTML = '<i class="fas fa-smile"></i> Select Emoji';
        
        let closeBtn = document.createElement('button');
        closeBtn.className = 'emoji-panel-close';
        closeBtn.innerHTML = '×';
        closeBtn.onclick = () => this.closeEmojiPanel();
        
        header.appendChild(title);
        header.appendChild(closeBtn);
        
        // Create instructions
        let instructions = document.createElement('div');
        instructions.className = 'emoji-instructions';
        instructions.innerHTML = 'Click an emoji to select it, then click on the canvas to place it. Press E to open this panel.';
        
        // Create size controls
        let sizeControls = document.createElement('div');
        sizeControls.className = 'emoji-size-controls';
        
        let sizeLabel = document.createElement('label');
        sizeLabel.className = 'emoji-size-label';
        sizeLabel.textContent = 'Emoji Size';
        
        let sizeSlider = document.createElement('input');
        sizeSlider.type = 'range';
        sizeSlider.min = '16';
        sizeSlider.max = '120';
        sizeSlider.value = this.emojiSize;
        sizeSlider.className = 'emoji-size-slider';
        
        let sizeValue = document.createElement('div');
        sizeValue.className = 'emoji-size-value';
        sizeValue.textContent = this.emojiSize + 'px';
        
        sizeSlider.oninput = (e) => {
            this.emojiSize = parseInt(e.target.value);
            sizeValue.textContent = this.emojiSize + 'px';
        };
        
        sizeControls.appendChild(sizeLabel);
        sizeControls.appendChild(sizeSlider);
        sizeControls.appendChild(sizeValue);
        
        // Create categories
        let categories = document.createElement('div');
        categories.className = 'emoji-categories';
        
        for (let category in this.emojiCategories) {
            let btn = document.createElement('button');
            btn.className = 'emoji-category-btn';
            if (category === this.currentCategory) btn.classList.add('active');
            btn.textContent = category;
            btn.onclick = () => {
                this.currentCategory = category;
                this.updateEmojiGrid(grid);
                // Update active category
                categories.querySelectorAll('.emoji-category-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            };
            categories.appendChild(btn);
        }
        
        // Create emoji grid
        let grid = document.createElement('div');
        grid.className = 'emoji-grid';
        
        // Assemble panel
        panel.appendChild(header);
        panel.appendChild(instructions);
        panel.appendChild(sizeControls);
        panel.appendChild(categories);
        panel.appendChild(grid);
        
        // Add to document
        document.body.appendChild(overlay);
        document.body.appendChild(panel);
        
        // Populate initial grid
        this.updateEmojiGrid(grid);
    };
    
    // Update emoji grid
    this.updateEmojiGrid = function(grid) {
        grid.innerHTML = '';
        let emojis = this.emojiCategories[this.currentCategory];
        
        emojis.forEach(emoji => {
            let item = document.createElement('div');
            item.className = 'emoji-item';
            item.textContent = emoji;
            item.onclick = () => {
                this.selectedEmoji = emoji;
                this.isPlacingEmoji = true;
                this.closeEmojiPanel();
            };
            grid.appendChild(item);
        });
    };
    
    // Show instruction message
    this.showInstructionMessage = function() {
        // Remove existing message if any
        this.hideInstructionMessage();
        
        // Create message element
        let message = document.createElement('div');
        message.id = 'emojiInstructionMessage';
        message.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: #667eea;
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 500;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
            z-index: 1001;
            animation: slideDown 0.3s ease-out;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        `;
        message.innerHTML = '<i class="fas fa-keyboard"></i> Press <strong>E</strong> key or use the <strong>Emoji Panel</strong> button to select emojis';
        
        // Add animation keyframes if not already added
        if (!document.getElementById('emojiAnimationStyles')) {
            let style = document.createElement('style');
            style.id = 'emojiAnimationStyles';
            style.textContent = `
                @keyframes slideDown {
                    from { transform: translateX(-50%) translateY(-20px); opacity: 0; }
                    to { transform: translateX(-50%) translateY(0); opacity: 1; }
                }
                @keyframes slideUp {
                    from { transform: translateX(-50%) translateY(0); opacity: 1; }
                    to { transform: translateX(-50%) translateY(-20px); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(message);
        
        // Auto-hide after 3 seconds
        setTimeout(() => {
            this.hideInstructionMessage();
        }, 3000);
    };
    
    // Hide instruction message
    this.hideInstructionMessage = function() {
        let message = document.getElementById('emojiInstructionMessage');
        if (message) {
            message.style.animation = 'slideUp 0.3s ease-out';
            setTimeout(() => {
                if (message.parentNode) {
                    message.parentNode.removeChild(message);
                }
            }, 300);
        }
    };
    
    // Tool selection
    this.populateOptions = function() {
        // Show instruction message when tool is first selected
        this.showInstructionMessage();
        
        // Create emoji tool button
        let optionsSection = select('.controls-section');
        if (optionsSection && !select('#emojiToolBtn')) {
            let controlGroup = createDiv();
            controlGroup.class('control-group');
            
            let emojiBtn = createButton('Open Emoji Panel');
            emojiBtn.id('emojiToolBtn');
            emojiBtn.class('btn btn-secondary');
            emojiBtn.style('width', '100%');
            emojiBtn.style('margin-top', '10px');
            emojiBtn.mousePressed(() => this.openEmojiPanel());
            
            controlGroup.child(emojiBtn);
            optionsSection.child(controlGroup);
        }
    };
    
    // Unselect tool
    this.unselectTool = function() {
        this.isPlacingEmoji = false;
        this.selectedEmojiObj = null;
        this.isDragging = false;
        this.closeEmojiPanel();
        this.hideInstructionMessage(); // Hide instruction message when tool is deselected
        
        // Remove tool-specific options
        let emojiBtn = select('#emojiToolBtn');
        if (emojiBtn && emojiBtn.parent()) {
            emojiBtn.parent().remove();
        }
    };
    
    // Reset function
    this.reset = function() {
        this.emojis = [];
        this.selectedEmojiObj = null;
        this.isPlacingEmoji = false;
        this.isDragging = false;
        this.closeEmojiPanel();
    };
}
