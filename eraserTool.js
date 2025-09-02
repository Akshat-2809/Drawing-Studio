// Eraser tool 
function EraserTool() {
    this.name = "eraser";
    this.icon = "assets/eraser.jpg";
    // Eraser sizes
    this.sizes = {
        small: 10,
        medium: 20,
        large: 30
    };
    
    this.currentSize = this.sizes.medium;
    this.isErasing = false;
    this.previousMouseX = -1;
    this.previousMouseY = -1;
    this.overlayBuffer = null;
    
    var self = this;

    // Mouse pressed event
    this.mousePressed = function() {
        if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
            this.isErasing = true;
            this.previousMouseX = mouseX;
            this.previousMouseY = mouseY;
            this.erase();
            
            // Hide cursor during erasing
            noCursor();
        }
    };

    // Mouse dragged event
    this.mouseDragged = function() {
        if (this.isErasing && mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
            this.erase();
        }
    };

    // Mouse released event
    this.mouseReleased = function() {
        this.isErasing = false;
        this.previousMouseX = -1;
        this.previousMouseY = -1;
        
        // Restore cursor after erasing
        cursor(CROSS);
        document.body.style.cursor = 'crosshair';
        
        // Save state for undo functionality
        if (helpers && helpers.recordAction) {
            helpers.recordAction();
        }
    };
    
    // Main erasing function
    this.erase = function() {
        push();
        
        // Set the drawing context to erase mode
        drawingContext.globalCompositeOperation = 'destination-out';
        
        // Set stroke properties for smooth erasing
        strokeWeight(this.currentSize);
        strokeCap(ROUND);
        stroke(255, 255, 255, 255); 
        noFill();
        
        if (this.previousMouseX !== -1 && this.previousMouseY !== -1) {
           
            line(this.previousMouseX, this.previousMouseY, mouseX, mouseY);
        } else {
            
            point(mouseX, mouseY);
        }
        
        // Reset composite operation
        drawingContext.globalCompositeOperation = 'source-over';
        
        pop();
        
        // Update previous mouse position
        this.previousMouseX = mouseX;
        this.previousMouseY = mouseY;
    };

    // Change eraser size
    this.setSize = function(size) {
        if (this.sizes.hasOwnProperty(size)) {
            this.currentSize = this.sizes[size];
            console.log("Eraser size changed to:", size, "(" + this.currentSize + "px)");
        }
    };

    // Get current size name
    this.getCurrentSizeName = function() {
        for (let sizeName in this.sizes) {
            if (this.sizes[sizeName] === this.currentSize) {
                return sizeName;
            }
        }
        return 'medium'; // default
    };

    // Populate options panel
    this.populateOptions = function() {
        console.log("Eraser populateOptions called");
        var optionsContainer = select('.controls-section');
        if (!optionsContainer) {
            console.error("Options container not found");
            return;
        }
        
        console.log("Options container found");

        // Remove existing eraser options
        var existingEraserOptions = selectAll('.eraser-options');
        for (var i = 0; i < existingEraserOptions.length; i++) {
            existingEraserOptions[i].remove();
        }

        // Create eraser size control group
        var eraserSizeGroup = createDiv();
        eraserSizeGroup.class('control-group eraser-options');
        console.log("Created eraser size group");
        
        // Create label
        var label = createDiv();
        label.html('<i class="fas fa-eraser"></i> Eraser Size');
        label.class('control-label');
        label.style('font-weight', '600');
        label.style('color', '#2d3748');
        label.style('margin-bottom', '8px');
        eraserSizeGroup.child(label);

        // Create size buttons container
        var sizeButtonsContainer = createDiv();
        sizeButtonsContainer.class('eraser-size-buttons');
        sizeButtonsContainer.style('display', 'flex');
        sizeButtonsContainer.style('gap', '8px');
        sizeButtonsContainer.style('margin-top', '8px');
        
        // Create size buttons
        var self = this;
        Object.keys(this.sizes).forEach(function(sizeName) {
            console.log("Creating button for size:", sizeName);
            var button = createButton(sizeName.charAt(0).toUpperCase() + sizeName.slice(1));
            button.class('eraser-size-btn');
            button.id('eraser-' + sizeName);
            
            // Apply button styles directly
            button.style('background', 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)');
            button.style('border', '2px solid #dee2e6');
            button.style('border-radius', '6px');
            button.style('padding', '8px 12px');
            button.style('font-size', '12px');
            button.style('font-weight', '500');
            button.style('color', '#495057');
            button.style('cursor', 'pointer');
            button.style('min-width', '60px');
            button.style('text-align', 'center');
            
            // Set active class for current size
            if (self.currentSize === self.sizes[sizeName]) {
                button.addClass('active');
                button.style('background', 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)');
                button.style('border-color', '#dc3545');
                button.style('color', 'white');
            }
            
            // Add click event
            button.mousePressed(function() {
                console.log("Size button clicked:", sizeName);
                // Remove active class from all buttons
                var allButtons = selectAll('.eraser-size-btn');
                for (var i = 0; i < allButtons.length; i++) {
                    allButtons[i].removeClass('active');
                    allButtons[i].style('background', 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)');
                    allButtons[i].style('border-color', '#dee2e6');
                    allButtons[i].style('color', '#495057');
                }
                
                // Add active class to clicked button
                button.addClass('active');
                button.style('background', 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)');
                button.style('border-color', '#dc3545');
                button.style('color', 'white');
                
                // Set the size
                self.setSize(sizeName);
            });
            
            sizeButtonsContainer.child(button);
        });
        
        eraserSizeGroup.child(sizeButtonsContainer);
        
        // Add to options container
        optionsContainer.child(eraserSizeGroup);
        
        
        console.log("Eraser options added to DOM");
    };

    // Method called when tool is selected
    this.selectTool = function() {
        
        cursor(CROSS);
        document.body.style.cursor = 'crosshair';
        
       
        var canvasElement = document.querySelector('canvas');
        if (canvasElement) {
            canvasElement.style.cursor = 'crosshair';
        }
        
        
        var canvasArea = document.querySelector('.canvas-area');
        if (canvasArea) {
            canvasArea.classList.add('eraser-active');
            canvasArea.style.cursor = 'crosshair';
        }
        
        console.log("Eraser cursor set");
    };

    // Unselect tool (cleanup)
    this.unselectTool = function() {
        this.isErasing = false;
        this.previousMouseX = -1;
        this.previousMouseY = -1;
        
        // Reset cursor
        cursor(ARROW);
        document.body.style.cursor = 'auto';
        
        // Reset cursor on canvas element
        var canvasElement = document.querySelector('canvas');
        if (canvasElement) {
            canvasElement.style.cursor = 'auto';
        }
        
        // Remove CSS class from canvas area
        var canvasArea = document.querySelector('.canvas-area');
        if (canvasArea) {
            canvasArea.classList.remove('eraser-active');
            canvasArea.style.cursor = 'auto';
        }
        
        // Clean up overlay buffer
        if (this.overlayBuffer) {
            this.overlayBuffer.remove();
            this.overlayBuffer = null;
        }
        
        // Remove eraser options
        var existingEraserOptions = selectAll('.eraser-options');
        for (var i = 0; i < existingEraserOptions.length; i++) {
            existingEraserOptions[i].remove();
        }
        
        console.log("Eraser cursor reset");
    };

            // Unselect tool (cleanup)
    this.unselectTool = function() {
        this.isErasing = false;
        this.previousMouseX = -1;
        this.previousMouseY = -1;
        
        // Clean up overlay buffer
        if (this.overlayBuffer) {
            this.overlayBuffer.remove();
            this.overlayBuffer = null;
        }
        
        // Remove eraser options
        var existingEraserOptions = selectAll('.eraser-options');
        for (var i = 0; i < existingEraserOptions.length; i++) {
            existingEraserOptions[i].remove();
        }
    };
}