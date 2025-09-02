//Text tool 
function TextTool() {
    this.name = "textTool";
    this.icon = "assets/textTool.jpg";
    
    // Text properties
    this.isTyping = false;
    this.currentTextInput = null;
    this.textBoxes = [];
    this.selectedTextBox = null;
    this.isDragging = false;
    this.hasMoved = false; // Track if mouse has moved during drag
    this.dragOffset = {x: 0, y: 0};
    
    // Default text settings
    this.defaultFontSize = 24;
    this.defaultFontFamily = 'Arial';
    this.currentFontSize = this.defaultFontSize;
    this.currentFontFamily = this.defaultFontFamily;
    
    // Double-click detection
    this.lastClickTime = 0;
    this.lastClickedTextBox = null;
    this.DOUBLE_CLICK_TIME = 300; // milliseconds
    
    // Overlay canvas for selection borders and drag previews
    this.overlayCanvas = null;
    this.overlayContext = null;
    
    var self = this;
    
    // Initialize overlay canvas
    this.initializeOverlay = function() {
        if (!this.overlayCanvas) {
            // Create HTML canvas element for overlay
            this.overlayCanvas = document.createElement('canvas');
            this.overlayCanvas.style.position = 'absolute';
            this.overlayCanvas.style.top = '0';
            this.overlayCanvas.style.left = '0';
            this.overlayCanvas.style.pointerEvents = 'none'; // Don't interfere with mouse events
            this.overlayCanvas.style.zIndex = '999'; // Below text inputs
            this.overlayCanvas.width = width;
            this.overlayCanvas.height = height;
            this.overlayContext = this.overlayCanvas.getContext('2d');
            
            // Add to canvas container
            var canvasContainer = document.querySelector('.canvas-area');
            if (canvasContainer) {
                canvasContainer.appendChild(this.overlayCanvas);
            }
        }
    };
    
    // Clean up overlay canvas
    this.removeOverlay = function() {
        if (this.overlayCanvas) {
            if (this.overlayCanvas.parentNode) {
                this.overlayCanvas.parentNode.removeChild(this.overlayCanvas);
            }
            this.overlayCanvas = null;
            this.overlayContext = null;
        }
    };
    
    this.draw = function() {
        // Only draw finalized text boxes on the main canvas
        push();
        textAlign(LEFT, TOP);
        
        for (let i = 0; i < this.textBoxes.length; i++) {
            let textBox = this.textBoxes[i];
            
            // Skip drawing if currently being edited or being dragged
            if (textBox.isEditing || (this.isDragging && textBox === this.selectedTextBox)) continue;
            
            // Set text properties
            textSize(textBox.fontSize);
            textFont(textBox.fontFamily);
            
            // Apply color and opacity
            let textColor = color(textBox.color);
            textColor.setAlpha(textBox.opacity);
            fill(textColor);
            noStroke();
            
            // Draw the text
            text(textBox.content, textBox.x, textBox.y);
        }
        
        pop();
        
        // Handle overlay rendering for selection borders and drag previews
        this.updateOverlay();
    };
    
    this.updateOverlay = function() {
        // Initialize overlay if needed
        this.initializeOverlay();
        
        if (!this.overlayContext) return;
        
        // Clear overlay
        this.overlayContext.clearRect(0, 0, width, height);
        
        // Draw selection border for selected text (if not dragging or editing)
        if (this.selectedTextBox && !this.isDragging && !this.selectedTextBox.isEditing) {
            this.drawSelectionBorderOverlay(this.selectedTextBox);
        }
        
        // Draw dragging preview
        if (this.isDragging && this.selectedTextBox && !this.isTyping) {
            let dragX = mouseX - this.dragOffset.x;
            let dragY = mouseY - this.dragOffset.y;
            this.drawTextOverlay(this.selectedTextBox, dragX, dragY, 0.5); // Semi-transparent
            this.drawSelectionBorderOverlay({
                x: dragX,
                y: dragY,
                content: this.selectedTextBox.content,
                fontSize: this.selectedTextBox.fontSize,
                fontFamily: this.selectedTextBox.fontFamily
            });
        }
    };
    
    this.drawTextOverlay = function(textBox, x, y, opacity) {
        if (!this.overlayContext) return;
        
        let ctx = this.overlayContext;
        
        // Set font properties
        ctx.font = textBox.fontSize + 'px ' + textBox.fontFamily;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        
        // Set color with opacity
        let color = this.hexToRgb(textBox.color);
        if (color) {
            ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${opacity || (textBox.opacity / 255)})`;
        } else {
            ctx.fillStyle = `rgba(0, 0, 0, ${opacity || (textBox.opacity / 255)})`;
        }
        
        // Draw text
        ctx.fillText(textBox.content, x, y);
    };
    
    this.drawSelectionBorderOverlay = function(textBox) {
        if (!this.overlayContext) return;
        
        let ctx = this.overlayContext;
        
        // Calculate text dimensions
        ctx.font = textBox.fontSize + 'px ' + textBox.fontFamily;
        let txtWidth = ctx.measureText(textBox.content).width;
        let txtHeight = textBox.fontSize;
        
        // Draw selection border
        ctx.strokeStyle = '#667eea';
        ctx.lineWidth = 2;
        ctx.setLineDash([]);
        ctx.strokeRect(textBox.x - 2, textBox.y - 2, txtWidth + 4, txtHeight + 4);
    };
    
    // Helper function to convert hex color to RGB
    this.hexToRgb = function(hex) {
        // Handle p5.js color objects
        if (typeof hex === 'object' && hex._array) {
            return {
                r: Math.round(hex._array[0] * 255),
                g: Math.round(hex._array[1] * 255),
                b: Math.round(hex._array[2] * 255)
            };
        }
        
        // Handle hex strings
        if (typeof hex === 'string') {
            let result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
            return result ? {
                r: parseInt(result[1], 16),
                g: parseInt(result[2], 16),
                b: parseInt(result[3], 16)
            } : {r: 0, g: 0, b: 0};
        }
        
        return {r: 0, g: 0, b: 0};
    };
    
    this.mousePressed = function() {
        console.log("Text tool mousePressed called - isDragging:", this.isDragging, "isTyping:", this.isTyping);
        
        // Don't handle mouse events while typing or already dragging
        if (this.isTyping || this.isDragging) {
            console.log("Ignoring mousePressed - already typing or dragging");
            return;
        }
        
        // Check if clicking on existing text box
        let clickedTextBox = this.getTextBoxAtPosition(mouseX, mouseY);
        let currentTime = millis();
        
        if (clickedTextBox) {
            console.log("Clicked on text box:", clickedTextBox.content);
            
            // Check for double-click on same text box
            let isDoubleClick = (currentTime - this.lastClickTime) < this.DOUBLE_CLICK_TIME && 
                               clickedTextBox === this.lastClickedTextBox;
            
            if (isDoubleClick) {
                // Double-click: edit the text
                console.log("Double-click detected - editing text");
                this.editTextBox(clickedTextBox);
                this.isDragging = false; // Ensure we're not in drag mode
            } else {
                // Single click: select and prepare for dragging
                console.log("Single click detected - preparing for drag");
                this.selectTextBox(clickedTextBox);
                this.isDragging = true;
                this.hasMoved = false; // Reset move flag
                this.dragOffset.x = mouseX - clickedTextBox.x;
                this.dragOffset.y = mouseY - clickedTextBox.y;
                console.log("Drag offset:", this.dragOffset);
            }
            
            this.lastClickedTextBox = clickedTextBox;
        } else {
            // Click on empty space: create new text box only if not dragging
            console.log("Click on empty space");
            if (!this.isDragging) {
                console.log("Creating new text box");
                this.createNewTextBox(mouseX, mouseY);
                this.lastClickedTextBox = null;
            }
        }
        
        this.lastClickTime = currentTime;
    };
    
    this.mouseDragged = function() {
        // Mark that we've moved during the drag
        if (this.isDragging) {
            this.hasMoved = true;
            console.log("Text being dragged - hasMoved set to true");
        }
    };
    
    this.mouseReleased = function() {
        console.log("Text tool mouseReleased - isDragging:", this.isDragging, "hasMoved:", this.hasMoved);
        
        // Commit drag position if we were dragging and actually moved
        if (this.isDragging && this.selectedTextBox && !this.isTyping && this.hasMoved) {
            // Update the actual position of the text box
            let newX = mouseX - this.dragOffset.x;
            let newY = mouseY - this.dragOffset.y;
            
            console.log("Moving text from", this.selectedTextBox.x, this.selectedTextBox.y, "to", newX, newY);
            
            this.selectedTextBox.x = newX;
            this.selectedTextBox.y = newY;
            
            // Record action for undo/redo
            if (helpers && helpers.recordAction) {
                console.log("Recording text move action");
                helpers.recordAction();
            }
        } else if (this.isDragging && !this.hasMoved) {
            console.log("Click without drag - text remains selected");
        }
        
        // Reset dragging state
        this.isDragging = false;
        this.hasMoved = false;
    };
    
    this.createNewTextBox = function(x, y) {
        // Don't create new text box if already typing
        if (this.isTyping) {
            return;
        }
        
        console.log("Creating new text box at:", x, y);
        
        // Deselect any currently selected text box
        this.selectedTextBox = null;
        
        // Create a new text box
        let newTextBox = {
            x: x,
            y: y,
            content: "",
            fontSize: this.currentFontSize,
            fontFamily: this.currentFontFamily,
            color: colourP.selectedColour,
            opacity: (currentOpacity / 100) * 255,
            isEditing: true
        };
        
        this.textBoxes.push(newTextBox);
        this.selectedTextBox = newTextBox;
        
        // Create input element for typing
        this.createTextInput(newTextBox);
    };
    
    this.createTextInput = function(textBox) {
        console.log("Creating text input for:", textBox);
        
        // Remove any existing input
        this.removeCurrentInput();
        
        // Get canvas position relative to the page
        let canvasRect = canvas.canvas.getBoundingClientRect();
        let inputX = canvasRect.left + textBox.x;
        let inputY = canvasRect.top + textBox.y;
        
        // Create input element
        this.currentTextInput = createInput(textBox.content);
        this.currentTextInput.position(inputX, inputY);
        this.currentTextInput.size(Math.max(200, textWidth(textBox.content) + 20), Math.max(30, textBox.fontSize + 10));
        this.currentTextInput.style('font-size', textBox.fontSize + 'px');
        this.currentTextInput.style('font-family', textBox.fontFamily);
        this.currentTextInput.style('z-index', '1000');
        this.currentTextInput.style('position', 'absolute');
        this.currentTextInput.style('border', '2px solid #667eea');
        this.currentTextInput.style('border-radius', '4px');
        this.currentTextInput.style('padding', '4px 8px');
        this.currentTextInput.style('background', 'white');
        this.currentTextInput.style('color', '#2d3748');
        this.currentTextInput.style('box-shadow', '0 2px 8px rgba(0,0,0,0.2)');
        
        // Focus the input
        setTimeout(() => {
            this.currentTextInput.elt.focus();
            if (textBox.content === "") {
                this.currentTextInput.elt.select();
            } else {
                // Select all text for editing
                this.currentTextInput.elt.setSelectionRange(0, textBox.content.length);
            }
        }, 50);
        
        this.isTyping = true;
        textBox.isEditing = true;
        
        // Handle input events
        this.currentTextInput.input(function() {
            textBox.content = self.currentTextInput.value();
        });
        
        // Handle key events
        this.currentTextInput.elt.addEventListener('keydown', function(e) {
            e.stopPropagation(); // Prevent event bubbling
            
            if (e.key === 'Enter') {
                e.preventDefault();
                self.finishTextInput(textBox);
            } else if (e.key === 'Escape') {
                e.preventDefault();
                self.cancelTextInput(textBox);
            }
        });
        
        // Handle blur (clicking outside)
        this.currentTextInput.elt.addEventListener('blur', function() {
            // Small delay to prevent conflicts with other mouse events
            setTimeout(function() {
                if (self.isTyping) {
                    self.finishTextInput(textBox);
                }
            }, 100);
        });
    };
    
    this.finishTextInput = function(textBox) {
        if (!this.isTyping) return;
        
        console.log("Finishing text input");
        
        let inputValue = this.currentTextInput.value().trim();
        
        if (inputValue === "") {
            // Remove empty text box
            console.log("Empty text, removing text box");
            this.removeTextBox(textBox);
        } else {
            textBox.content = inputValue;
            textBox.isEditing = false;
            console.log("Text saved:", inputValue);
        }
        
        this.removeCurrentInput();
        this.isTyping = false;
        
        // Record action for undo/redo
        if (helpers && helpers.recordAction) {
            helpers.recordAction();
        }
    };
    
    this.cancelTextInput = function(textBox) {
        if (!this.isTyping) return;
        
        console.log("Canceling text input");
        
        // If it was a new text box or empty, remove it
        if (textBox.content === "" || !textBox.content) {
            this.removeTextBox(textBox);
        } else {
            textBox.isEditing = false;
        }
        
        this.removeCurrentInput();
        this.isTyping = false;
    };
    
    this.removeCurrentInput = function() {
        if (this.currentTextInput) {
            this.currentTextInput.remove();
            this.currentTextInput = null;
        }
    };
    
    this.editTextBox = function(textBox) {
        console.log("Editing text box:", textBox.content);
        this.selectedTextBox = textBox;
        textBox.isEditing = true;
        this.createTextInput(textBox);
    };
    
    this.selectTextBox = function(textBox) {
        this.selectedTextBox = textBox;
    };
    
    this.getTextBoxAtPosition = function(x, y) {
        // Check from last to first (top to bottom)
        for (let i = this.textBoxes.length - 1; i >= 0; i--) {
            let textBox = this.textBoxes[i];
            
            // Skip if currently being edited
            if (textBox.isEditing) continue;
            
            // Calculate text bounds
            push();
            textSize(textBox.fontSize);
            textFont(textBox.fontFamily);
            let txtWidth = textWidth(textBox.content);
            let txtHeight = textBox.fontSize;
            pop();
            
            // Add some padding for easier clicking
            let padding = 5;
            if (x >= textBox.x - padding && x <= textBox.x + txtWidth + padding &&
                y >= textBox.y - padding && y <= textBox.y + txtHeight + padding) {
                return textBox;
            }
        }
        return null;
    };
    
    this.drawSelectionBorder = function(textBox) {
        
    };
    
    this.removeTextBox = function(textBox) {
        let index = this.textBoxes.indexOf(textBox);
        if (index > -1) {
            this.textBoxes.splice(index, 1);
            if (this.selectedTextBox === textBox) {
                this.selectedTextBox = null;
            }
        }
    };
    
    this.deleteSelected = function() {
        if (this.selectedTextBox && !this.isTyping) {
            console.log("Deleting selected text box");
            this.removeTextBox(this.selectedTextBox);
            if (helpers && helpers.recordAction) {
                helpers.recordAction();
            }
        }
    };
    
    // Clear all text boxes (called when canvas is cleared)
    this.clearTexts = function() {
        console.log("Clearing all text boxes");
        // Remove current input if typing
        this.removeCurrentInput();
        this.isTyping = false;
        
        // Clear all text boxes
        this.textBoxes = [];
        this.selectedTextBox = null;
    };
    
    this.populateOptions = function() {
        // Create text-specific options
        let optionsDiv = select('.options');
        
        // Remove existing text options
        let existingTextOptions = select('#textOptions');
        if (existingTextOptions) {
            existingTextOptions.remove();
        }
        
        // Create text options container
        let textOptionsDiv = createDiv();
        textOptionsDiv.id('textOptions');
        textOptionsDiv.class('controls-section');
        textOptionsDiv.style('border-top', '1px solid #e2e8f0');
        textOptionsDiv.style('padding-top', '1rem');
        textOptionsDiv.style('margin-top', '1rem');
        
        // Font size control
        let fontSizeGroup = createDiv();
        fontSizeGroup.class('control-group');
        
        let fontSizeLabel = createElement('label', '<i class="fas fa-text-height"></i> Font Size');
        fontSizeLabel.attribute('for', 'fontSize');
        
        let fontSizeSlider = createSlider(8, 72, this.currentFontSize);
        fontSizeSlider.id('fontSize');
        fontSizeSlider.class('slider');
        
        let fontSizeValue = createSpan(this.currentFontSize.toString());
        fontSizeValue.id('fontSizeValue');
        
        fontSizeGroup.child(fontSizeLabel);
        fontSizeGroup.child(fontSizeSlider);
        fontSizeGroup.child(fontSizeValue);
        
        // Font family control
        let fontFamilyGroup = createDiv();
        fontFamilyGroup.class('control-group');
        
        let fontFamilyLabel = createElement('label', '<i class="fas fa-font"></i> Font Family');
        fontFamilyLabel.attribute('for', 'fontFamily');
        
        let fontFamilySelect = createSelect();
        fontFamilySelect.id('fontFamily');
        fontFamilySelect.class('select-input');
        fontFamilySelect.option('Arial');
        fontFamilySelect.option('Times New Roman');
        fontFamilySelect.option('Courier New');
        fontFamilySelect.option('Georgia');
        fontFamilySelect.option('Verdana');
        fontFamilySelect.option('Comic Sans MS');
        fontFamilySelect.selected(this.currentFontFamily);
        
        fontFamilyGroup.child(fontFamilyLabel);
        fontFamilyGroup.child(fontFamilySelect);
        
        // Add event listeners
        fontSizeSlider.input(function() {
            self.currentFontSize = this.value();
            fontSizeValue.html(self.currentFontSize.toString());
            
            // Update selected text box if any
            if (self.selectedTextBox) {
                self.selectedTextBox.fontSize = self.currentFontSize;
            }
        });
        
        fontFamilySelect.changed(function() {
            self.currentFontFamily = this.value();
            
            // Update selected text box if any
            if (self.selectedTextBox) {
                self.selectedTextBox.fontFamily = self.currentFontFamily;
            }
        });
        
        // Add groups to options
        textOptionsDiv.child(fontSizeGroup);
        textOptionsDiv.child(fontFamilyGroup);
        
        // Add instructions
        let instructionsDiv = createDiv();
        instructionsDiv.class('text-tool-instructions');
        instructionsDiv.html(`
            <div class="instruction-item">
                <i class="fas fa-mouse-pointer"></i>
                Click anywhere to create new text
            </div>
            <div class="instruction-item">
                <i class="fas fa-mouse-pointer"></i>
                Double-click existing text to edit
            </div>
            <div class="instruction-item">
                <i class="fas fa-hand-paper"></i>
                Single-click and drag text to move
            </div>
            <div class="instruction-item">
                <i class="fas fa-keyboard"></i>
                Press Enter to finish typing
            </div>
            <div class="instruction-item">
                <i class="fas fa-trash"></i>
                Select text and press Delete to remove
            </div>
        `);
        
        textOptionsDiv.child(instructionsDiv);
        
        // Insert before action buttons
        let actionButtons = select('.action-buttons');
        optionsDiv.child(textOptionsDiv, actionButtons);
    };
    
    this.unselectTool = function() {
        // Clean up when tool is unselected
        console.log("Text tool unselected - cleaning up");
        this.removeCurrentInput();
        this.isTyping = false;
        this.selectedTextBox = null;
        this.isDragging = false;
        this.hasMoved = false;
        
        // Set all text boxes to not editing
        for (let i = 0; i < this.textBoxes.length; i++) {
            this.textBoxes[i].isEditing = false;
        }
        
        // Remove overlay canvas
        this.removeOverlay();
        
        // Remove text options
        let textOptions = select('#textOptions');
        if (textOptions) {
            textOptions.remove();
        }
    };
}