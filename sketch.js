//global variables that will store the toolbox, colour palette and helper functions
var toolbox = null;
var colourP = null;
var helpers = null;
var canvas = null;
var canvasContainer = null;
var voiceCommands = null; // Voice commands manager

// Brush and opacity settings
var currentBrushSize = 5;
var currentOpacity = 100;

//Enhanced spray can tool with professional features
var sprayCan = {
    name: "sprayCanTool",
    icon: "assets/sprayCan.jpg",
    points: 13,
    spread: 10,
    
    draw: function(){
        if(mouseIsPressed){
            // Use current brush size and opacity
            push();
            strokeWeight(1);
            
            // Apply opacity
            let currentColor = color(red(color(colourP.selectedColour)), 
                                   green(color(colourP.selectedColour)), 
                                   blue(color(colourP.selectedColour)), 
                                   (currentOpacity / 100) * 255);
            stroke(currentColor);
            fill(currentColor);
            
            // Adjust spray density based on brush size
            let density = map(currentBrushSize, 1, 50, 5, 25);
            let spreadRadius = map(currentBrushSize, 1, 50, 5, 30);
            
            for(var i = 0; i < density; i++){
                point(random(mouseX - spreadRadius, mouseX + spreadRadius), 
                      random(mouseY - spreadRadius, mouseY + spreadRadius));
            }
            pop();
        }
    }
};

function setup() {
    // Create canvas to fill the content div
    canvasContainer = select('#content');
    var containerWidth = canvasContainer.size().width;
    var containerHeight = canvasContainer.size().height;
    
    canvas = createCanvas(containerWidth - 20, containerHeight - 20);
    canvas.parent("content");
    
    // Set initial background
    background(255);
    
    // Initialize components
    helpers = new HelperFunctions();
    colourP = new ColourPalette();
    toolbox = new Toolbox();

    // Add tools to the toolbox
    toolbox.addTool(new FreehandTool());
    toolbox.addTool(new LineToTool());
    toolbox.addTool(sprayCan);
    toolbox.addTool(new FillBucketTool());
    toolbox.addTool(new mirrorDrawTool());
    toolbox.addTool(new TextTool()); // Added text tool
    toolbox.addTool(new EraserTool());
    toolbox.addTool(new ImportTool()); // Added import tool
    toolbox.addTool(new ShapeTool()); // Added shape tool
    toolbox.addTool(new ClipartTool()); // Added clipart tool
    toolbox.addTool(new MagnifierTool()); // Added magnifier tool
    toolbox.addTool(new EmojiTool()); // Added emoji tool
    
    // Initialize UI controls AFTER all components are loaded
    setTimeout(function() {
        initializeUIControls();
    }, 500);
    
    // Initialize helper functions
    helpers.initialize();
    
    // Initialize voice commands
    voiceCommands = new VoiceCommands();
    voiceCommands.init();
    // Start disabled by default - user can enable via nav button
    voiceCommands.disable();
    
    // Set up window resize handler
    window.addEventListener('resize', handleWindowResize);
    
    // Set up keyboard shortcuts for undo/redo
    setupKeyboardShortcuts();
}

function draw() {
    // Call the draw function from the selected tool (but handle special cases)
    if (toolbox && toolbox.selectedTool && toolbox.selectedTool.hasOwnProperty("draw")) {
        // Special handling for eraser tool - only show preview overlay
        if (toolbox.selectedTool.name === 'eraser') {
            // Only draw preview, don't interfere with main canvas
            if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height && !toolbox.selectedTool.isErasing) {
                // Draw preview overlay
                push();
                noFill();
                stroke(255, 100, 100, 150); // Light red circle to indicate eraser
                strokeWeight(2);
                circle(mouseX, mouseY, toolbox.selectedTool.currentSize);
                
                // Draw center crosshair
                stroke(255, 100, 100, 100);
                strokeWeight(1);
                line(mouseX - 4, mouseY, mouseX + 4, mouseY);
                line(mouseX, mouseY - 4, mouseX, mouseY + 4);
                pop();
            }
        } else if (toolbox.selectedTool.name === 'textTool') {
            // Special handling for text tool - uses overlay system for previews
            // Call draw method which handles overlay rendering internally
            toolbox.selectedTool.draw();
        } else {
            // For all other tools (including magnifier), call their draw method normally
            toolbox.selectedTool.draw();
        }
    }
    
    // Always draw imported images and cliparts (regardless of selected tool)
    if (toolbox && toolbox.tools) {
        for (let i = 0; i < toolbox.tools.length; i++) {
            let tool = toolbox.tools[i];
            
            // Draw imported images
            if (tool.name === "importTool") {
                if (tool.importedImages && tool.importedImages.length > 0) {
                    // Draw all imported images
                    for (let j = 0; j < tool.importedImages.length; j++) {
                        let img = tool.importedImages[j];
                        push();
                        
                        // Draw the image
                        if (img.image) {
                            try {
                                image(img.image, img.x, img.y, img.width, img.height);
                            } catch(e) {
                                console.error("Error drawing imported image in main draw:", e);
                            }
                        }
                        
                        // Draw selection border and resize handles if selected and import tool is active
                        if (img.selected && toolbox.selectedTool && toolbox.selectedTool.name === "importTool") {
                            tool.drawSelectionBorder(img);
                            tool.drawResizeHandles(img);
                        }
                        
                        pop();
                    }
                }
            }
            
            // Draw placed cliparts
            if (tool.name === "clipartTool") {
                if (tool.placedCliparts && tool.placedCliparts.length > 0) {
                    // Draw all placed cliparts
                    for (let j = 0; j < tool.placedCliparts.length; j++) {
                        let clipart = tool.placedCliparts[j];
                        push();
                        
                        // Draw the clipart
                        tool.drawClipart(clipart);
                        
                        // Draw selection border and handles if selected and clipart tool is active
                        if (clipart.selected && toolbox.selectedTool && toolbox.selectedTool.name === "clipartTool") {
                            tool.drawSelection(clipart);
                        }
                        
                        pop();
                    }
                }
            }
            
            // NOTE: Shape drawing removed from here - shapes are now drawn directly to canvas
            // when created/modified in the Shape Tool via drawShapesToCanvas() method
        }
    }
}

function initializeUIControls() {
    console.log("Initializing UI controls...");
    
    // Brush size control - using p5.js select method
    var brushSizeSlider = select('#brushSize');
    var brushSizeValue = select('#brushSizeValue');
    
    if (brushSizeSlider && brushSizeValue) {
        // Set initial value
        brushSizeValue.html(currentBrushSize);
        brushSizeSlider.value(currentBrushSize);
        
        // Add event listener using p5.js method
        brushSizeSlider.input(function() {
            currentBrushSize = parseInt(this.value());
            brushSizeValue.html(currentBrushSize);
            console.log("Brush size changed to:", currentBrushSize);
            invalidateMagnifierSnapshot();
        });
    } else {
        console.error("Brush size controls not found!");
    }
    
    // Opacity control - using p5.js select method
    var opacitySlider = select('#opacity');
    var opacityValue = select('#opacityValue');
    
    if (opacitySlider && opacityValue) {
        // Set initial value
        opacityValue.html(currentOpacity + '%');
        opacitySlider.value(currentOpacity);
        
        // Add event listener using p5.js method
        opacitySlider.input(function() {
            currentOpacity = parseInt(this.value());
            opacityValue.html(currentOpacity + '%');
            console.log("Opacity changed to:", currentOpacity);
        });
    } else {
        console.error("Opacity controls not found!");
    }
    
    // Theme toggle - can use regular DOM for this since it's not a p5 element
    var themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            document.body.classList.toggle('dark-theme');
            var icon = this.querySelector('i');
            if (document.body.classList.contains('dark-theme')) {
                icon.className = 'fas fa-sun';
            } else {
                icon.className = 'fas fa-moon';
            }
        });
    }
    
    // Sidebar toggle
    var sidebarToggle = document.getElementById('sidebarToggle');
    var sidebar = document.getElementById('sidebar');
    var sidebarOverlay = document.getElementById('sidebarOverlay');
    
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', function() {
            console.log("Sidebar toggle clicked!");
            sidebar.classList.toggle('open');
            if (sidebarOverlay) {
                sidebarOverlay.classList.toggle('active');
            }
            
            // Toggle hamburger icon
            var icon = this.querySelector('i');
            if (sidebar.classList.contains('open')) {
                icon.className = 'fas fa-times';
            } else {
                icon.className = 'fas fa-bars';
            }
        });
    }
    
    // Close sidebar when clicking overlay
    if (sidebarOverlay && sidebar) {
        sidebarOverlay.addEventListener('click', function() {
            sidebar.classList.remove('open');
            this.classList.remove('active');
            var toggleIcon = document.querySelector('#sidebarToggle i');
            if (toggleIcon) {
                toggleIcon.className = 'fas fa-bars';
            }
        });
    }
    
    // Voice commands toggle
    var voiceToggle = document.getElementById('voiceToggle');
    if (voiceToggle && voiceCommands) {
        voiceToggle.addEventListener('click', function() {
            if (voiceCommands.isListening) {
                voiceCommands.stopAndHide();
                this.innerHTML = '<i class="fas fa-microphone"></i> Start Listening';
                this.classList.remove('listening');
            } else {
                voiceCommands.startListening();
                this.innerHTML = '<i class="fas fa-microphone-slash"></i> Stop Listening';
                this.classList.add('listening');
            }
        });
    }
    
    // Voice commands navigation toggle
    var voiceToggleNav = document.getElementById('voiceToggleNav');
    if (voiceToggleNav && voiceCommands) {
        voiceToggleNav.addEventListener('click', function() {
            if (!voiceCommands.isSupported) {
                alert('Voice commands are not supported in this browser. Please try Chrome, Edge, or Safari.');
                return;
            }
            
            var isEnabled = voiceCommands.toggleEnabled();
            // Navigation button state is updated by the voice commands methods
        });
    }
    
    // Voice commands close button
    var voiceCloseBtn = document.getElementById('voiceCloseBtn');
    if (voiceCloseBtn && voiceCommands) {
        voiceCloseBtn.addEventListener('click', function() {
            voiceCommands.disable();
        });
    }
}

function setupKeyboardShortcuts() {
    // Add keyboard event listener to the document
    document.addEventListener('keydown', function(event) {
        // Check for Ctrl+Z (Undo)
        if (event.ctrlKey && event.key === 'z' && !event.shiftKey) {
            event.preventDefault();
            if (helpers && helpers.undo) {
                console.log("Ctrl+Z pressed - calling undo");
                helpers.undo();
                invalidateMagnifierSnapshot(); // Invalidate after undo
            }
            return false;
        }
        
        // Check for Ctrl+Y or Ctrl+Shift+Z (Redo)
        if ((event.ctrlKey && event.key === 'y') || 
            (event.ctrlKey && event.shiftKey && event.key === 'Z')) {
            event.preventDefault();
            if (helpers && helpers.redo) {
                console.log("Redo shortcut pressed - calling redo");
                helpers.redo();
                invalidateMagnifierSnapshot(); // Invalidate after redo
            }
            return false;
        }
        
        // Check for Ctrl+S (Save)
        if (event.ctrlKey && event.key === 's') {
            event.preventDefault();
            if (helpers && helpers.saveImage) {
                helpers.saveImage();
            }
            return false;
        }
        
        // Add Delete key for import tool, text tool, clipart tool, and shape tool
        if (event.key === 'Delete' || event.key === 'Backspace') {
            event.preventDefault();
            var somethingDeleted = false;
            
            // Check if import tool is selected and has a selected image
            if (toolbox && toolbox.selectedTool && toolbox.selectedTool.name === "importTool") {
                somethingDeleted = toolbox.selectedTool.deleteSelected();
            }
            // Check if text tool is selected and has a selected text box
            else if (toolbox && toolbox.selectedTool && toolbox.selectedTool.name === "textTool") {
                somethingDeleted = toolbox.selectedTool.deleteSelected();
            }
            // Check if clipart tool is selected and has a selected clipart
            else if (toolbox && toolbox.selectedTool && toolbox.selectedTool.name === "clipartTool") {
                somethingDeleted = toolbox.selectedTool.deleteSelected();
            }
            // Check if shape tool is selected and has a selected shape
            else if (toolbox && toolbox.selectedTool && toolbox.selectedTool.name === "shapeTool") {
                somethingDeleted = toolbox.selectedTool.deleteSelected();
            }
            
            // Invalidate magnifier snapshot if something was deleted
            if (somethingDeleted) {
                invalidateMagnifierSnapshot();
            }
            return false;
        }
        
        // Add 'M' key shortcut for magnifier tool
        if (event.key === 'm' || event.key === 'M') {
            event.preventDefault();
            if (toolbox) {
                toolbox.selectTool('magnifierTool');
            }
            return false;
        }
        
        // Add 'C' key shortcut for clipart tool
        if (event.key === 'c' || event.key === 'C') {
            event.preventDefault();
            if (toolbox) {
                toolbox.selectTool('clipartTool');
            }
            return false;
        }
        
        // Add 'F' key shortcut for fill bucket tool
        if (event.key === 'f' || event.key === 'F') {
            event.preventDefault();
            if (toolbox) {
                toolbox.selectTool('fillBucketTool');
            }
            return false;
        }
    });
}

function handleWindowResize() {
    if (canvasContainer) {
        var containerWidth = canvasContainer.size().width;
        var containerHeight = canvasContainer.size().height;
        resizeCanvas(containerWidth - 20, containerHeight - 20);
        
        // Invalidate magnifier snapshot after resize
        invalidateMagnifierSnapshot();
    }
}

// Utility function to invalidate magnifier snapshots when canvas changes
function invalidateMagnifierSnapshot() {
    if (toolbox && toolbox.tools) {
        for (let i = 0; i < toolbox.tools.length; i++) {
            if (toolbox.tools[i].name === 'magnifierTool' && toolbox.tools[i].invalidateSnapshot) {
                toolbox.tools[i].invalidateSnapshot();
                break;
            }
        }
    }
}

// Mouse event handlers that delegate to the selected tool
function mousePressed() {
    // Ensure we're drawing within canvas bounds
    if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
        // Call the selected tool's mousePressed method if it exists
        if (toolbox && toolbox.selectedTool && toolbox.selectedTool.hasOwnProperty("mousePressed")) {
            toolbox.selectedTool.mousePressed();
        }
        return true;
    }
    return false;
}

function mouseDragged() {
    // Ensure we're drawing within canvas bounds
    if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
        // Call the selected tool's mouseDragged method if it exists
        if (toolbox && toolbox.selectedTool && toolbox.selectedTool.hasOwnProperty("mouseDragged")) {
            toolbox.selectedTool.mouseDragged();
        }
        
        // Invalidate magnifier snapshot during drawing
        if (toolbox && toolbox.selectedTool && 
            toolbox.selectedTool.name !== 'magnifierTool' && mouseIsPressed) {
            invalidateMagnifierSnapshot();
        }
    }
}

function mouseReleased() {
    var canvasWasModified = false;
    
    // Call the selected tool's mouseReleased method if it exists
    if (toolbox && toolbox.selectedTool && toolbox.selectedTool.hasOwnProperty("mouseReleased")) {
        toolbox.selectedTool.mouseReleased();
        
        // Check if this tool modifies the canvas (exclude text tool during drag operations)
        if (toolbox.selectedTool.name !== 'magnifierTool' && 
            toolbox.selectedTool.name !== 'textTool' && // Text tool handles its own action recording
            mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
            canvasWasModified = true;
        }
    }
    
    // Save canvas state after drawing is complete (not for text tool)
    if (helpers && helpers.recordAction && canvasWasModified) {
        console.log("Mouse released - recording action for undo/redo");
        helpers.recordAction();
    }
    
    // Invalidate magnifier snapshot when canvas changes
    if (canvasWasModified) {
        invalidateMagnifierSnapshot();
    }
}

function mouseMoved() {
    // Call the selected tool's mouseMoved method if it exists
    if (toolbox && toolbox.selectedTool && toolbox.selectedTool.hasOwnProperty("mouseMoved")) {
        toolbox.selectedTool.mouseMoved();
    }
}

function keyPressed() {
    // Pass key events to the selected tool first
    if (toolbox && toolbox.selectedTool && toolbox.selectedTool.hasOwnProperty("keyPressed")) {
        var handled = toolbox.selectedTool.keyPressed();
        if (handled === false) {
            return false; // Tool handled the key event
        }
    }
    
    // Number keys to select tools
    if (key >= '1' && key <= '9') {
        var toolIndex = parseInt(key) - 1;
        if (toolbox && toolbox.tools && toolIndex < toolbox.tools.length) {
            toolbox.selectTool(toolbox.tools[toolIndex].name);
        }
    }
    
    // Prevent default behavior for some keys to avoid conflicts
    if (keyCode === 83 && keyIsDown(CONTROL)) { // Ctrl+S
        return false;
    }
}

// Additional utility functions for canvas state management
function clearCanvas() {
    background(255);
    invalidateMagnifierSnapshot();
    if (helpers && helpers.recordAction) {
        helpers.recordAction(); // Record clear action for undo/redo
    }
}

function saveCanvas() {
    if (helpers && helpers.saveImage) {
        helpers.saveImage();
    }
}