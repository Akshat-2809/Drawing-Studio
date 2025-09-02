function HelperFunctions() {
    // Store event handlers
    this.clearHandler = null;
    this.saveHandler = null;
    this.undoHandler = null;
    this.redoHandler = null;
    
    // Undo/Redo system
    this.undoStack = [];
    this.redoStack = [];
    this.maxUndoStates = 20; // Limit to prevent memory issues
    this.isPerformingUndoRedo = false; // Flag to prevent saving states during undo/redo
    this.initializationAttempts = 0;
    this.maxInitAttempts = 10;
    
    var self = this;
    
    // Bind methods to preserve context
    this.clearCanvas = this.clearCanvas.bind(this);
    this.saveImage = this.saveImage.bind(this);
    this.undo = this.undo.bind(this);
    this.redo = this.redo.bind(this);
}

HelperFunctions.prototype.initialize = function() {
    var self = this;
    
    // Clear any existing handlers first
    this.cleanup();
    
    console.log("Initializing Helper Functions...");
    
    // Try to initialize with retries
    this.tryInitialize();
};

HelperFunctions.prototype.tryInitialize = function() {
    var self = this;
    this.initializationAttempts++;
    
    console.log("Initialization attempt:", this.initializationAttempts);
    
    // Event handler for the clear button 
    var clearSelectors = ["#clearCanvas", ".btn-warning", "[data-action='clear']"];
    this.clearHandler = this.findAndBindButton(clearSelectors, function() {
        console.log("Clear button clicked");
        self.clearCanvas();
    }, "Clear button");

    // Event handler for the save image button 
    var saveSelectors = ["#saveImage", ".btn-primary", "[data-action='save']"];
    this.saveHandler = this.findAndBindButton(saveSelectors, function() {
        console.log("Save button clicked");
        self.saveImage();
    }, "Save button");
    
    // Event handler for undo button
    var undoSelectors = ["#undoButton", ".action-btn[data-action='undo']", "[title='Undo']"];
    this.undoHandler = this.findAndBindButton(undoSelectors, function() {
        console.log("Undo button clicked");
        self.undo();
    }, "Undo button");
    
    // Event handler for redo button
    var redoSelectors = ["#redoButton", ".action-btn[data-action='redo']", "[title='Redo']"];
    this.redoHandler = this.findAndBindButton(redoSelectors, function() {
        console.log("Redo button clicked");
        self.redo();
    }, "Redo button");
    
    // Also bind using direct DOM event listeners as backup
    this.bindDOMEventListeners();
    
    // Check if critical buttons were found
    var criticalButtonsFound = (this.clearHandler !== null || this.saveHandler !== null);
    
    if (!criticalButtonsFound && this.initializationAttempts < this.maxInitAttempts) {
        console.log("Critical buttons not found, retrying in 500ms...");
        setTimeout(function() {
            self.tryInitialize();
        }, 500);
        return;
    }
    
    // Save initial canvas state after a short delay
    setTimeout(function() {
        self.saveCanvasState();
        self.updateUndoRedoButtons();
        console.log("Helper Functions initialized successfully");
    }, 1000);
};

// Helper method to find and bind buttons with multiple selector attempts
HelperFunctions.prototype.findAndBindButton = function(selectors, callback, buttonName) {
    var element = null;
    

    for (var i = 0; i < selectors.length; i++) {
        try {
            element = select(selectors[i]);
            if (element && element.elt) {
                console.log(buttonName + " found with selector: " + selectors[i]);
                element.mousePressed(callback);
                return element;
            }
        } catch (error) {
            console.log("p5 select failed for " + selectors[i] + ":", error);
        }
    }
    
    console.warn(buttonName + " not found with any p5.js selector");
    return null;
};

// Backup DOM event listeners
HelperFunctions.prototype.bindDOMEventListeners = function() {
    var self = this;
    
    setTimeout(function() {
        // Clear button
        var clearButtons = document.querySelectorAll('#clearCanvas, .btn-warning, [data-action="clear"]');
        clearButtons.forEach(function(btn) {
            btn.addEventListener('click', self.clearCanvas);
            btn.addEventListener('touchend', self.clearCanvas);
            console.log("DOM Clear button bound");
        });
        
        // Save button
        var saveButtons = document.querySelectorAll('#saveImage, .btn-primary, [data-action="save"]');
        saveButtons.forEach(function(btn) {
            btn.addEventListener('click', self.saveImage);
            btn.addEventListener('touchend', self.saveImage);
            console.log("DOM Save button bound");
        });
        
        // Undo button
        var undoButtons = document.querySelectorAll('#undoButton, .action-btn[data-action="undo"], [title="Undo"]');
        undoButtons.forEach(function(btn) {
            btn.addEventListener('click', self.undo);
            btn.addEventListener('touchend', self.undo);
            console.log("DOM Undo button bound");
        });
        
        // Redo button
        var redoButtons = document.querySelectorAll('#redoButton, .action-btn[data-action="redo"], [title="Redo"]');
        redoButtons.forEach(function(btn) {
            btn.addEventListener('click', self.redo);
            btn.addEventListener('touchend', self.redo);
            console.log("DOM Redo button bound");
        });
    }, 100);
};

// Save the current canvas state to the undo stack
HelperFunctions.prototype.saveCanvasState = function() {
    if (this.isPerformingUndoRedo) {
        return; 
    }
    
    try {
        // Check if canvas exists
        if (!canvas || !canvas.canvas) {
            console.warn("Canvas not available for state saving");
            return;
        }
        
        // Get canvas as image data
        var canvasData = canvas.canvas.toDataURL();
        
        // Add to undo stack
        this.undoStack.push(canvasData);
        
        // Limit the stack size
        if (this.undoStack.length > this.maxUndoStates) {
            this.undoStack.shift(); 
        }
        
        // Clear redo stack when new action is performed
        this.redoStack = [];
        
        // Update button states
        this.updateUndoRedoButtons();
        
        console.log("Canvas state saved. Undo stack size:", this.undoStack.length);
        
    } catch (error) {
        console.error("Error saving canvas state:", error);
    }
};

// Undo the last action
HelperFunctions.prototype.undo = function(event) {
    // Prevent default behavior and stop propagation
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    
    if (this.undoStack.length <= 1) {
        this.showNotification("Nothing to undo", "info");
        return;
    }
    
    try {
        this.isPerformingUndoRedo = true;
        
        // Move current state to redo stack
        var currentState = this.undoStack.pop();
        this.redoStack.push(currentState);
        
        // Get previous state
        var previousState = this.undoStack[this.undoStack.length - 1];
        
        // Load previous state
        var self = this;
        this.loadCanvasState(previousState, function() {
            console.log("Undo completed");
            self.isPerformingUndoRedo = false;
        });
        
        this.updateUndoRedoButtons();
        this.showNotification("Undone", "success");
        
    } catch (error) {
        console.error("Error during undo:", error);
        this.showNotification("Error during undo", "error");
        this.isPerformingUndoRedo = false;
    }
};

// Redo the last undone action
HelperFunctions.prototype.redo = function(event) {
    
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    
    if (this.redoStack.length === 0) {
        this.showNotification("Nothing to redo", "info");
        return;
    }
    
    try {
        this.isPerformingUndoRedo = true;
        
        // Get state from redo stack
        var stateToRestore = this.redoStack.pop();
        
        // Add current state back to undo stack
        this.undoStack.push(stateToRestore);
        
        // Load the redo state
        var self = this;
        this.loadCanvasState(stateToRestore, function() {
            console.log("Redo completed");
            self.isPerformingUndoRedo = false;
        });
        
        this.updateUndoRedoButtons();
        this.showNotification("Redone", "success");
        
    } catch (error) {
        console.error("Error during redo:", error);
        this.showNotification("Error during redo", "error");
        this.isPerformingUndoRedo = false;
    }
};

// Load a canvas state from image data
HelperFunctions.prototype.loadCanvasState = function(imageData, callback) {
    var img = new Image();
    var self = this;
    
    img.onload = function() {
        try {
            // Clear canvas
            if (typeof clear === 'function') {
                clear();
            }
            if (typeof background === 'function') {
                background(255);
            }
            
            // Create image and draw it
            if (typeof image === 'function' && typeof loadPixels === 'function') {
                // Use p5.js image loading
                loadImage(imageData, function(loadedImg) {
                    image(loadedImg, 0, 0, width, height);
                    loadPixels();
                    if (callback) callback();
                }, function() {
                    console.error("Failed to load image via p5.js loadImage");
                    if (callback) callback();
                });
            } else {
                // Fallback method
                var ctx = canvas.canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                if (callback) callback();
            }
        } catch (error) {
            console.error("Error in image onload:", error);
            if (callback) callback();
        }
    };
    
    img.onerror = function() {
        console.error("Error loading canvas state image");
        if (callback) callback();
    };
    
    img.src = imageData;
};

// Update the enabled/disabled state of undo/redo buttons
HelperFunctions.prototype.updateUndoRedoButtons = function() {
    // Update p5.js elements
    var undoBtn = select("#undoButton");
    var redoBtn = select("#redoButton");
    
    if (undoBtn) {
        if (this.undoStack.length <= 1) {
            undoBtn.addClass('disabled');
            undoBtn.attribute('disabled', '');
        } else {
            undoBtn.removeClass('disabled');
            undoBtn.removeAttribute('disabled');
        }
    }
    
    if (redoBtn) {
        if (this.redoStack.length === 0) {
            redoBtn.addClass('disabled');
            redoBtn.attribute('disabled', '');
        } else {
            redoBtn.removeClass('disabled');
            redoBtn.removeAttribute('disabled');
        }
    }
    
    // Also update DOM elements
    var undoDOMButtons = document.querySelectorAll('#undoButton, .action-btn[data-action="undo"], [title="Undo"]');
    var redoDOMButtons = document.querySelectorAll('#redoButton, .action-btn[data-action="redo"], [title="Redo"]');
    
    undoDOMButtons.forEach(function(btn) {
        if (this.undoStack.length <= 1) {
            btn.classList.add('disabled');
            btn.setAttribute('disabled', '');
        } else {
            btn.classList.remove('disabled');
            btn.removeAttribute('disabled');
        }
    }.bind(this));
    
    redoDOMButtons.forEach(function(btn) {
        if (this.redoStack.length === 0) {
            btn.classList.add('disabled');
            btn.setAttribute('disabled', '');
        } else {
            btn.classList.remove('disabled');
            btn.removeAttribute('disabled');
        }
    }.bind(this));
};

// Method to be called when drawing actions are completed
HelperFunctions.prototype.recordAction = function() {
    // Add a small delay to ensure the drawing operation is complete
    var self = this;
    setTimeout(function() {
        self.saveCanvasState();
    }, 50);
};

HelperFunctions.prototype.clearCanvas = function(event) {
    // Prevent default behavior and stop propagation
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    
    console.log("Clear canvas function called");
    
    // Show confirmation dialog
    var confirmClear = confirm("Are you sure you want to clear the canvas? This action cannot be undone.");
    
    if (confirmClear) {
        try {
            // Clear canvas to white
            if (typeof background === 'function') {
                background(255);
            } else {
                // Fallback for direct canvas manipulation
                var ctx = canvas.canvas.getContext('2d');
                ctx.fillStyle = 'white';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
            
            // Update pixel array for tools that use it
            if (typeof loadPixels === 'function') {
                loadPixels();
            }
            
            // Clear all tool-specific data
            if (window.toolbox && window.toolbox.tools) {
                for (var i = 0; i < window.toolbox.tools.length; i++) {
                    var tool = window.toolbox.tools[i];
                    
                    // Clear shapes from ShapeTool
                    if (tool.name === 'shapeTool' && typeof tool.clearShapes === 'function') {
                        tool.clearShapes();
                        console.log("Cleared shapes from ShapeTool");
                    }
                    
                    // Clear cliparts from ClipartTool
                    if (tool.name === 'clipartTool' && typeof tool.clearAll === 'function') {
                        tool.clearAll();
                        console.log("Cleared cliparts from ClipartTool");
                    }
                    
                    // Clear imported images from ImportTool
                    if (tool.name === 'importTool' && typeof tool.clearAllImages === 'function') {
                        tool.clearAllImages();
                        console.log("Cleared images from ImportTool");
                    }
                    
                    // Clear text elements from TextTool
                    if (tool.name === 'textTool' && typeof tool.clearTexts === 'function') {
                        tool.clearTexts();
                        console.log("Cleared texts from TextTool");
                    }
                    
                    // Reset any other tool-specific states
                    if (tool.hasOwnProperty('reset')) {
                        tool.reset();
                    }
                }
            }
            
            // Also check for global shapeTool instance (fallback)
            if (window.shapeTool && typeof window.shapeTool.clearShapes === 'function') {
                window.shapeTool.clearShapes();
                console.log("Cleared shapes from global shapeTool");
            }
            
            // Save this clear action as a new state
            this.saveCanvasState();
            
            // Add visual feedback
            this.showNotification("Canvas cleared!", "success");
            
            console.log("Canvas cleared successfully");
            
        } catch (error) {
            console.error("Error clearing canvas:", error);
            this.showNotification("Error clearing canvas", "error");
        }
    }
};

HelperFunctions.prototype.saveImage = function(event) {
    // Prevent default behavior and stop propagation
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    
    console.log("Save image function called");
    
    try {
        // Check if canvas exists
        if (!canvas || !canvas.canvas) {
            throw new Error("Canvas not available");
        }
        
        // Generate filename with timestamp
        var now = new Date();
        var timestamp = now.getFullYear() + '-' + 
                       String(now.getMonth() + 1).padStart(2, '0') + '-' + 
                       String(now.getDate()).padStart(2, '0') + '_' + 
                       String(now.getHours()).padStart(2, '0') + '-' + 
                       String(now.getMinutes()).padStart(2, '0') + '-' + 
                       String(now.getSeconds()).padStart(2, '0');
        var filename = 'drawing_' + timestamp + '_' + Math.floor(Math.random() * 1000);
        
        // Save canvas as PNG using p5.js function
        if (typeof saveCanvas === 'function') {
            saveCanvas(canvas, filename, 'png');
        } else {
            // Fallback method using direct canvas download
            var link = document.createElement('a');
            link.download = filename + '.png';
            link.href = canvas.canvas.toDataURL();
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
        
        // Show success notification
        this.showNotification("Image saved successfully!", "success");
        
        // Log save action
        console.log("Image saved as: " + filename + ".png");
        
    } catch (error) {
        console.error("Error saving image:", error);
        this.showNotification("Error saving image. Please try again.", "error");
    }
};

HelperFunctions.prototype.showNotification = function(message, type) {
    // Remove any existing notifications first
    var existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(function(notif) {
        if (notif.parentNode) {
            notif.parentNode.removeChild(notif);
        }
    });
    
    // Create notification element
    var notification = document.createElement('div');
    var iconClass = 'fa-info-circle';
    var bgColor = '#4299e1';
    
    switch(type) {
        case 'success':
            iconClass = 'fa-check-circle';
            bgColor = '#48bb78';
            break;
        case 'error':
            iconClass = 'fa-exclamation-circle';
            bgColor = '#f56565';
            break;
        case 'info':
            iconClass = 'fa-info-circle';
            bgColor = '#4299e1';
            break;
    }
    
    notification.className = 'notification notification-' + type;
    notification.innerHTML = `
        <i class="fas ${iconClass}"></i>
        <span>${message}</span>
    `;
    
    // Add styles with responsive positioning
    var isSmallScreen = window.innerWidth <= 768;
    
    notification.style.cssText = `
        position: fixed;
        top: ${isSmallScreen ? '70px' : '80px'};
        right: ${isSmallScreen ? '10px' : '20px'};
        left: ${isSmallScreen ? '10px' : 'auto'};
        background: ${bgColor};
        color: white;
        padding: ${isSmallScreen ? '10px 15px' : '12px 20px'};
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        display: flex;
        align-items: center;
        gap: ${isSmallScreen ? '8px' : '10px'};
        font-family: 'Segoe UI', sans-serif;
        font-weight: 500;
        animation: slideInRight 0.3s ease;
        max-width: ${isSmallScreen ? 'calc(100vw - 20px)' : '300px'};
        font-size: ${isSmallScreen ? '0.9rem' : '1rem'};
    `;
    
    // Add animation keyframes
    if (!document.querySelector('#notification-styles')) {
        var style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            @keyframes slideOutRight {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Add to document
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(function() {
        if (notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(function() {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }
    }, 3000);
};

// Get undo/redo state information
HelperFunctions.prototype.getUndoRedoInfo = function() {
    return {
        undoAvailable: this.undoStack.length > 1,
        redoAvailable: this.redoStack.length > 0,
        undoCount: this.undoStack.length - 1, // -1 because current state is included
        redoCount: this.redoStack.length
    };
};

// Additional utility methods
HelperFunctions.prototype.exportAsJPEG = function() {
    try {
        var now = new Date();
        var timestamp = now.getFullYear() + '-' + 
                       String(now.getMonth() + 1).padStart(2, '0') + '-' + 
                       String(now.getDate()).padStart(2, '0') + '_' + 
                       String(now.getHours()).padStart(2, '0') + '-' + 
                       String(now.getMinutes()).padStart(2, '0') + '-' + 
                       String(now.getSeconds()).padStart(2, '0');
        var filename = 'drawing_' + timestamp + '_' + Math.floor(Math.random() * 1000);
        
        // Create a temporary canvas with white background for JPEG
        if (typeof createGraphics === 'function') {
            var tempCanvas = createGraphics(width, height);
            tempCanvas.background(255);
            tempCanvas.image(canvas, 0, 0);
            save(tempCanvas.canvas, filename + '.jpg');
        } else {
            // Fallback method
            var tempCanvas = document.createElement('canvas');
            var tempCtx = tempCanvas.getContext('2d');
            tempCanvas.width = canvas.width;
            tempCanvas.height = canvas.height;
            tempCtx.fillStyle = 'white';
            tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
            tempCtx.drawImage(canvas.canvas, 0, 0);
            
            var link = document.createElement('a');
            link.download = filename + '.jpg';
            link.href = tempCanvas.toDataURL('image/jpeg');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
        
        this.showNotification("Image exported as JPEG!", "success");
    } catch (error) {
        console.error("Error exporting JPEG:", error);
        this.showNotification("Error exporting JPEG. Please try again.", "error");
    }
};

HelperFunctions.prototype.getCanvasDataURL = function() {
    // Return canvas as data URL for potential sharing features
    try {
        return canvas.canvas.toDataURL();
    } catch (error) {
        console.error("Error getting canvas data URL:", error);
        return null;
    }
};

HelperFunctions.prototype.loadImageToCanvas = function(file) {
    // Load image file onto canvas
    if (file && file.type.startsWith('image/')) {
        var reader = new FileReader();
        var self = this;
        reader.onload = function(e) {
            var img = new Image();
            img.onload = function() {
                try {
                    // Clear canvas and draw image
                    background(255);
                    
                    // Calculate scaling to fit image properly
                    var scale = Math.min(width / img.width, height / img.height);
                    var newWidth = img.width * scale;
                    var newHeight = img.height * scale;
                    var x = (width - newWidth) / 2;
                    var y = (height - newHeight) / 2;
                    
                    // Draw centered and scaled image
                    if (typeof image === 'function') {
                        image(img, x, y, newWidth, newHeight);
                    } else {
                        var ctx = canvas.canvas.getContext('2d');
                        ctx.drawImage(img, x, y, newWidth, newHeight);
                    }
                    
                    if (typeof loadPixels === 'function') {
                        loadPixels();
                    }
                    
                    // Save this as a new state
                    self.saveCanvasState();
                    self.showNotification("Image loaded successfully!", "success");
                } catch (error) {
                    console.error("Error loading image to canvas:", error);
                    self.showNotification("Error loading image", "error");
                }
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
};

// Resize handler for responsive updates
HelperFunctions.prototype.handleResize = function() {
    // Update any responsive elements
    this.updateUndoRedoButtons();
};

// Cleanup method
HelperFunctions.prototype.cleanup = function() {
    var self = this;
    
    // Remove p5.js event listeners
    if (this.clearHandler && this.clearHandler.remove) {
        this.clearHandler.remove();
    }
    if (this.saveHandler && this.saveHandler.remove) {
        this.saveHandler.remove();
    }
    if (this.undoHandler && this.undoHandler.remove) {
        this.undoHandler.remove();
    }
    if (this.redoHandler && this.redoHandler.remove) {
        this.redoHandler.remove();
    }
    
    // Remove DOM event listeners
    var clearButtons = document.querySelectorAll('#clearCanvas, .btn-warning, [data-action="clear"]');
    clearButtons.forEach(function(btn) {
        btn.removeEventListener('click', self.clearCanvas);
        btn.removeEventListener('touchend', self.clearCanvas);
    });
    
    var saveButtons = document.querySelectorAll('#saveImage, .btn-primary, [data-action="save"]');
    saveButtons.forEach(function(btn) {
        btn.removeEventListener('click', self.saveImage);
        btn.removeEventListener('touchend', self.saveImage);
    });
    
    var undoButtons = document.querySelectorAll('#undoButton, .action-btn[data-action="undo"], [title="Undo"]');
    undoButtons.forEach(function(btn) {
        btn.removeEventListener('click', self.undo);
        btn.removeEventListener('touchend', self.undo);
    });
    
    var redoButtons = document.querySelectorAll('#redoButton, .action-btn[data-action="redo"], [title="Redo"]');
    redoButtons.forEach(function(btn) {
        btn.removeEventListener('click', self.redo);
        btn.removeEventListener('touchend', self.redo);
    });
    
    // Clear undo/redo stacks
    this.undoStack = [];
    this.redoStack = [];
    
    console.log("Helper Functions cleaned up");
};

// Force re-initialization method
HelperFunctions.prototype.reinitialize = function() {
    console.log("Forcing re-initialization of Helper Functions");
    this.initializationAttempts = 0;
    this.initialize();
};

// Debug method to check button states
HelperFunctions.prototype.debugButtons = function() {
    console.log("=== BUTTON DEBUG INFO ===");
    
    // Check p5.js elements
    var clearBtn = select("#clearCanvas");
    var saveBtn = select("#saveImage");
    var undoBtn = select("#undoButton");
    var redoBtn = select("#redoButton");
    
    console.log("p5.js Clear button:", clearBtn ? "Found" : "Not found");
    console.log("p5.js Save button:", saveBtn ? "Found" : "Not found");
    console.log("p5.js Undo button:", undoBtn ? "Found" : "Not found");
    console.log("p5.js Redo button:", redoBtn ? "Found" : "Not found");
    
    // Check DOM elements
    console.log("DOM Clear buttons:", document.querySelectorAll('#clearCanvas, .btn-warning, [data-action="clear"]').length);
    console.log("DOM Save buttons:", document.querySelectorAll('#saveImage, .btn-primary, [data-action="save"]').length);
    console.log("DOM Undo buttons:", document.querySelectorAll('#undoButton, .action-btn[data-action="undo"], [title="Undo"]').length);
    console.log("DOM Redo buttons:", document.querySelectorAll('#redoButton, .action-btn[data-action="redo"], [title="Redo"]').length);
    
    console.log("Undo stack size:", this.undoStack.length);
    console.log("Redo stack size:", this.redoStack.length);
    console.log("========================");
};