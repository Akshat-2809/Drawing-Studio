// Shape Tool 
function ShapeTool() {
    var self = this;
    
    this.name = "shapeTool";
    this.icon = "assets/shape.jpg";
    
    // Shape properties
    this.shapes = [];
    this.selectedShape = null;
    this.currentShapeType = "rectangle";
    this.isDrawing = false;
    this.startX = 0;
    this.startY = 0;
    this.tempShape = null;
    
    // Resize handle properties
    this.handleSize = 8;
    this.isDragging = false;
    this.dragHandle = null;
    this.lastMouseX = 0;
    this.lastMouseY = 0;
    
    // Available shapes
    this.shapeTypes = [
        { name: "rectangle", icon: "⬛", label: "Rectangle" },
        { name: "circle", icon: "⭕", label: "Circle" },
        { name: "triangle", icon: "🔺", label: "Triangle" },
        { name: "ellipse", icon: "⭕", label: "Ellipse" },
        { name: "star", icon: "⭐", label: "Star" },
        { name: "square", icon: "⬜", label: "Square" },
        { name: "heart", icon: "❤️", label: "Heart" }
    ];
    
    // Populate options panel when tool is selected
    this.populateOptions = function() {
        var optionsArea = select('.controls-section');
        if (!optionsArea) return;
        
        // Clear existing shape controls
        var existingShapeControls = select('#shapeControls');
        if (existingShapeControls) {
            existingShapeControls.remove();
        }
        
        // Create shape selector container
        var shapeControls = createDiv();
        shapeControls.id('shapeControls');
        shapeControls.class('control-group shape-controls');
        
        // Add title
        var title = createDiv('<i class="fas fa-shapes"></i> Shape Type');
        title.class('control-label');
        shapeControls.child(title);
        
        // Create shape selector grid
        var shapeGrid = createDiv();
        shapeGrid.class('shape-grid');
        
        // Add shape buttons
        for (var i = 0; i < this.shapeTypes.length; i++) {
            var shapeType = this.shapeTypes[i];
            var shapeBtn = createButton(shapeType.icon);
            shapeBtn.class('shape-btn');
            shapeBtn.id('shape-' + shapeType.name);
            shapeBtn.attribute('title', shapeType.label);
            
            // Set active state for current shape
            if (shapeType.name === this.currentShapeType) {
                shapeBtn.addClass('active');
            }
            
            // Add click handler
            (function(shapeName) {
                shapeBtn.mousePressed(function() {
                    self.selectShapeType(shapeName);
                });
            })(shapeType.name);
            
            shapeGrid.child(shapeBtn);
        }
        
        shapeControls.child(shapeGrid);
        
        // Add fill/stroke options using DOM methods for better compatibility
        var fillStrokeControls = createDiv();
        fillStrokeControls.class('fill-stroke-controls');
        
        // Fill toggle
        var fillToggle = createDiv();
        fillToggle.class('toggle-control');
        fillToggle.html('<label><input type="checkbox" id="shapeFill" checked> Fill Shape</label>');
        
        // Stroke toggle  
        var strokeToggle = createDiv();
        strokeToggle.class('toggle-control');
        strokeToggle.html('<label><input type="checkbox" id="shapeStroke" checked> Stroke</label>');
        
        fillStrokeControls.child(fillToggle);
        fillStrokeControls.child(strokeToggle);
        shapeControls.child(fillStrokeControls);
        
        // Insert the shape controls into the options area
        optionsArea.child(shapeControls);
        
        // Auto-scroll to bottom of options panel to show shape controls
        setTimeout(function() {
            self.scrollToShapeControls();
        }, 300);
    };
    
    this.selectShapeType = function(shapeName) {
        this.currentShapeType = shapeName;
        
        // Update UI
        var shapeButtons = selectAll('.shape-btn');
        for (var i = 0; i < shapeButtons.length; i++) {
            shapeButtons[i].removeClass('active');
        }
        
        var selectedBtn = select('#shape-' + shapeName);
        if (selectedBtn) {
            selectedBtn.addClass('active');
        }
        
        console.log('Selected shape type:', shapeName);
    };
    
    // Auto-scroll function to show shape controls
    this.scrollToShapeControls = function() {
        console.log('Scrolling to show shape controls...');
        
        setTimeout(function() {
            try {
                var shapeControls = document.getElementById('shapeControls');
                if (shapeControls) {
                    // Simple, single scroll method
                    shapeControls.scrollIntoView({ 
                        behavior: 'smooth', 
                        block: 'end'
                    });
                    console.log('Scrolled to shape controls');
                } else {
                    console.log('Shape controls element not found');
                }
            } catch (e) {
                console.log('Scroll error:', e);
            }
        }, 200);
    };
    
    this.mousePressed = function() {
        var mousePos = { x: mouseX, y: mouseY };
        
        console.log("Shape tool mousePressed at:", mouseX, mouseY);
        
        // Check if clicking on a resize handle first
        if (this.selectedShape) {
            var handle = this.getResizeHandle(this.selectedShape, mousePos);
            if (handle) {
                console.log("Clicked on resize handle:", handle.type);
                this.isDragging = true;
                this.dragHandle = handle;
                this.lastMouseX = mouseX;
                this.lastMouseY = mouseY;
                return;
            }
        }
        
        // Check if clicking on existing shape
        var clickedShape = this.getShapeAt(mousePos);
        if (clickedShape) {
            console.log("Clicked on existing shape");
            this.selectShape(clickedShape);
            return;
        }
        
        // Clear selection when clicking on empty space
        this.selectedShape = null;
        
        // Start drawing new shape
        console.log("Starting new shape:", this.currentShapeType);
        this.isDrawing = true;
        this.startX = mouseX;
        this.startY = mouseY;
        
        // Get current fill/stroke settings using DOM methods
        var fillCheckbox = document.getElementById('shapeFill');
        var strokeCheckbox = document.getElementById('shapeStroke');
        var fillEnabled = fillCheckbox ? fillCheckbox.checked : true;
        var strokeEnabled = strokeCheckbox ? strokeCheckbox.checked : true;
        
        // Create temporary shape for preview
        this.tempShape = {
            type: this.currentShapeType,
            x: this.startX,
            y: this.startY,
            width: 1,
            height: 1,
            color: colourP.selectedColour,
            opacity: currentOpacity,
            strokeWeight: currentBrushSize,
            fill: fillEnabled,
            stroke: strokeEnabled
        };
        
        console.log("Created temp shape:", this.tempShape);
    };
    
    this.mouseDragged = function() {
        if (this.isDragging && this.selectedShape && this.dragHandle) {
            console.log("Resizing shape");
            this.resizeShape(this.selectedShape, this.dragHandle);
        } else if (this.isDrawing && this.tempShape) {
            console.log("Updating temp shape dimensions");
            this.tempShape.width = mouseX - this.startX;
            this.tempShape.height = mouseY - this.startY;
            console.log("New dimensions:", this.tempShape.width, this.tempShape.height);
        }
    };
    
    this.mouseReleased = function() {
        console.log("Shape tool mouseReleased");
        
        if (this.isDragging) {
            console.log("Finished resizing");
            this.isDragging = false;
            this.dragHandle = null;
            // Save the canvas state after resizing
            this.drawShapesToCanvas();
        } else if (this.isDrawing && this.tempShape) {
            console.log("Finalizing shape with dimensions:", this.tempShape.width, this.tempShape.height);
            
            if (abs(this.tempShape.width) > 3 || abs(this.tempShape.height) > 3) {
                // Add the shape to the permanent shapes array
                this.shapes.push({
                    type: this.tempShape.type,
                    x: this.tempShape.x,
                    y: this.tempShape.y,
                    width: this.tempShape.width,
                    height: this.tempShape.height,
                    color: this.tempShape.color,
                    opacity: this.tempShape.opacity,
                    strokeWeight: this.tempShape.strokeWeight,
                    fill: this.tempShape.fill,
                    stroke: this.tempShape.stroke
                });
                
                console.log("Shape added! Total shapes:", this.shapes.length);
                
                // Select the newly created shape
                this.selectShape(this.shapes[this.shapes.length - 1]);
                
                // Draw all shapes to the main canvas immediately
                this.drawShapesToCanvas();
                
            } else {
                console.log("Shape too small, discarding");
            }
            
            // Clean up
            this.tempShape = null;
            this.isDrawing = false;
        }
    };
    
    //  Draw all shapes permanently to the main canvas
    this.drawShapesToCanvas = function() {
        console.log("Drawing all shapes to canvas. Total shapes:", this.shapes.length);
        
        // Clear any previous shape layers and redraw everything
        push();
        
        for (var i = 0; i < this.shapes.length; i++) {
            var shape = this.shapes[i];
            console.log("Drawing shape", i, "of type", shape.type);
            
            // Set color and opacity
            var shapeColor = color(shape.color || colourP.selectedColour);
            var alpha = (shape.opacity / 100) * 255;
            
            // Apply fill settings
            if (shape.fill !== false) {
                var fillColor = color(red(shapeColor), green(shapeColor), blue(shapeColor), alpha);
                fill(fillColor);
            } else {
                noFill();
            }
            
            // Apply stroke settings
            if (shape.stroke !== false) {
                var strokeColor = color(red(shapeColor), green(shapeColor), blue(shapeColor), alpha);
                stroke(strokeColor);
                strokeWeight(shape.strokeWeight || currentBrushSize);
            } else {
                noStroke();
            }
            
            // Calculate absolute dimensions for drawing
            var x = shape.x;
            var y = shape.y;
            var w = abs(shape.width);
            var h = abs(shape.height);
            
            // Adjust position if width/height is negative
            if (shape.width < 0) x = shape.x + shape.width;
            if (shape.height < 0) y = shape.y + shape.height;
            
            // Draw based on shape type
            try {
                switch (shape.type) {
                    case "rectangle":
                        rect(x, y, w, h);
                        break;
                        
                    case "square":
                        var size = max(w, h);
                        rect(x, y, size, size);
                        break;
                        
                    case "circle":
                        var diameter = max(w, h);
                        var centerX = x + w/2;
                        var centerY = y + h/2;
                        circle(centerX, centerY, diameter);
                        break;
                        
                    case "ellipse":
                        var centerX = x + w/2;
                        var centerY = y + h/2;
                        ellipse(centerX, centerY, w, h);
                        break;
                        
                    case "triangle":
                        triangle(x + w/2, y,
                                 x, y + h,
                                 x + w, y + h);
                        break;
                        
                    case "star":
                        var centerX = x + w/2;
                        var centerY = y + h/2;
                        this.drawStar(centerX, centerY, w/4, h/2, 5);
                        break;
                        
                    case "heart":
                        var centerX = x + w/2;
                        var centerY = y + h/2;
                        this.drawHeart(centerX, centerY, w, h);
                        break;
                }
                console.log("Successfully drew shape type:", shape.type);
            } catch(e) {
                console.error("Error drawing shape:", e);
            }
        }
        
        pop();
        console.log("Finished drawing all shapes to canvas");
    };
    
    this.draw = function() {
        // Only draw temporary shape during creation 
        if (this.tempShape && this.isDrawing) {
            push();
            stroke(100, 100, 100, 150); // Semi-transparent gray preview
            strokeWeight(2);
            fill(255, 255, 255, 50); // Very light fill for preview
            
            // Calculate preview dimensions
            var x = this.tempShape.x;
            var y = this.tempShape.y;
            var w = abs(this.tempShape.width);
            var h = abs(this.tempShape.height);
            
            if (this.tempShape.width < 0) x = this.tempShape.x + this.tempShape.width;
            if (this.tempShape.height < 0) y = this.tempShape.y + this.tempShape.height;
            
            // Draw preview shape
            switch (this.tempShape.type) {
                case "rectangle":
                    rect(x, y, w, h);
                    break;
                case "square":
                    var size = max(w, h);
                    rect(x, y, size, size);
                    break;
                case "circle":
                    var diameter = max(w, h);
                    var centerX = x + w/2;
                    var centerY = y + h/2;
                    circle(centerX, centerY, diameter);
                    break;
                case "ellipse":
                    var centerX = x + w/2;
                    var centerY = y + h/2;
                    ellipse(centerX, centerY, w, h);
                    break;
                case "triangle":
                    triangle(x + w/2, y, x, y + h, x + w, y + h);
                    break;
                case "star":
                    var centerX = x + w/2;
                    var centerY = y + h/2;
                    this.drawStar(centerX, centerY, w/4, h/2, 5);
                    break;
                case "heart":
                    var centerX = x + w/2;
                    var centerY = y + h/2;
                    this.drawHeart(centerX, centerY, w, h);
                    break;
            }
            
            pop();
        }
        
        // Draw selection handles ONLY for the selected shape and ONLY when shape tool is active
        if (this.selectedShape && 
            toolbox && toolbox.selectedTool && 
            toolbox.selectedTool.name === "shapeTool" &&
            !this.isDrawing) {  // Don't show handles while drawing
            this.drawSelectionHandles(this.selectedShape);
        }
    };
    
    
    this.drawShape = function(shape, isPreview) {
       
        return;
    };
    
    this.drawStar = function(x, y, radius1, radius2, npoints) {
        var angle = TWO_PI / npoints;
        var halfAngle = angle / 2.0;
        beginShape();
        for (var a = -PI/2; a < TWO_PI - PI/2; a += angle) {
            var sx = x + cos(a) * radius2;
            var sy = y + sin(a) * radius2;
            vertex(sx, sy);
            sx = x + cos(a + halfAngle) * radius1;
            sy = y + sin(a + halfAngle) * radius1;
            vertex(sx, sy);
        }
        endShape(CLOSE);
    };
    
    this.drawHeart = function(x, y, w, h) {
        beginShape();
        var size = min(abs(w), abs(h)) * 0.5;
        for (var t = 0; t < TWO_PI; t += 0.1) {
            var hx = x + size * (16 * pow(sin(t), 3)) * 0.05;
            var hy = y - size * (13 * cos(t) - 5 * cos(2*t) - 2 * cos(3*t) - cos(4*t)) * 0.05;
            vertex(hx, hy);
        }
        endShape(CLOSE);
    };
    
    this.getShapeAt = function(pos) {
        // Check shapes in reverse order
        for (var i = this.shapes.length - 1; i >= 0; i--) {
            var shape = this.shapes[i];
            var x1 = Math.min(shape.x, shape.x + shape.width);
            var y1 = Math.min(shape.y, shape.y + shape.height);
            var x2 = Math.max(shape.x, shape.x + shape.width);
            var y2 = Math.max(shape.y, shape.y + shape.height);
            
            if (pos.x >= x1 && pos.x <= x2 && pos.y >= y1 && pos.y <= y2) {
                return shape;
            }
        }
        return null;
    };
    
    this.selectShape = function(shape) {
        this.selectedShape = shape;
        console.log("Selected shape:", shape);
    };
    
    //  Better styled selection handles
    this.drawSelectionHandles = function(shape) {
        push();
        
        // Draw selection border first 
        stroke(100, 150, 255, 180); 
        strokeWeight(1);
        drawingContext.setLineDash([5, 5]); 
        noFill();
        
        // Draw selection border around the shape
        var x1 = Math.min(shape.x, shape.x + shape.width);
        var y1 = Math.min(shape.y, shape.y + shape.height);
        var w = Math.abs(shape.width);
        var h = Math.abs(shape.height);
        
        rect(x1 - 2, y1 - 2, w + 4, h + 4);
        
        // Reset line dash
        drawingContext.setLineDash([]);
        
        // Draw resize handles with improved styling
        stroke(80, 120, 200); // Darker blue outline
        strokeWeight(1);
        fill(255, 255, 255, 230); // Semi-transparent white fill
        
        var handles = this.getResizeHandles(shape);
        for (var i = 0; i < handles.length; i++) {
            var handle = handles[i];
            
            // Draw handle as small circle instead of square for better look
            circle(handle.x, handle.y, this.handleSize);
            
            // Add a small inner dot for visibility
            fill(80, 120, 200, 150);
            noStroke();
            circle(handle.x, handle.y, this.handleSize * 0.4);
            
            // Reset for next handle
            stroke(80, 120, 200);
            fill(255, 255, 255, 230);
        }
        
        pop();
    };
    
    this.getResizeHandles = function(shape) {
        var x1 = Math.min(shape.x, shape.x + shape.width);
        var y1 = Math.min(shape.y, shape.y + shape.height);
        var x2 = Math.max(shape.x, shape.x + shape.width);
        var y2 = Math.max(shape.y, shape.y + shape.height);
        var centerX = (x1 + x2) / 2;
        var centerY = (y1 + y2) / 2;
        
        return [
            { x: x1, y: y1, type: 'nw' },
            { x: centerX, y: y1, type: 'n' },
            { x: x2, y: y1, type: 'ne' },
            { x: x2, y: centerY, type: 'e' },
            { x: x2, y: y2, type: 'se' },
            { x: centerX, y: y2, type: 's' },
            { x: x1, y: y2, type: 'sw' },
            { x: x1, y: centerY, type: 'w' }
        ];
    };
    
    this.getResizeHandle = function(shape, pos) {
        var handles = this.getResizeHandles(shape);
        for (var i = 0; i < handles.length; i++) {
            var handle = handles[i];
            // Use circular hit detection since handles are now circles
            var distance = dist(pos.x, pos.y, handle.x, handle.y);
            if (distance <= this.handleSize / 2) {
                return handle;
            }
        }
        return null;
    };
    
    this.resizeShape = function(shape, handle) {
        var deltaX = mouseX - this.lastMouseX;
        var deltaY = mouseY - this.lastMouseY;
        
        switch (handle.type) {
            case 'nw':
                shape.x += deltaX;
                shape.y += deltaY;
                shape.width -= deltaX;
                shape.height -= deltaY;
                break;
            case 'n':
                shape.y += deltaY;
                shape.height -= deltaY;
                break;
            case 'ne':
                shape.y += deltaY;
                shape.width += deltaX;
                shape.height -= deltaY;
                break;
            case 'e':
                shape.width += deltaX;
                break;
            case 'se':
                shape.width += deltaX;
                shape.height += deltaY;
                break;
            case 's':
                shape.height += deltaY;
                break;
            case 'sw':
                shape.x += deltaX;
                shape.width -= deltaX;
                shape.height += deltaY;
                break;
            case 'w':
                shape.x += deltaX;
                shape.width -= deltaX;
                break;
        }
        
        this.lastMouseX = mouseX;
        this.lastMouseY = mouseY;
    };
    
    this.deleteSelected = function() {
        if (this.selectedShape) {
            var index = this.shapes.indexOf(this.selectedShape);
            if (index > -1) {
                this.shapes.splice(index, 1);
                this.selectedShape = null;
                // Redraw canvas without the deleted shape
                background(255); // Clear canvas
                this.drawShapesToCanvas(); // Redraw remaining shapes
            }
        }
    };
    
    this.unselectTool = function() {
        // Clean up when switching away from this tool
        this.selectedShape = null;
        this.isDrawing = false;
        this.isDragging = false;
        this.tempShape = null;
        
        // Remove shape controls
        var existingShapeControls = select('#shapeControls');
        if (existingShapeControls) {
            existingShapeControls.remove();
        }
    };
    
    
    this.clearShapes = function() {
        console.log("Clearing all shapes");
        this.shapes = [];
        this.selectedShape = null;
        this.isDrawing = false;
        this.isDragging = false;
        this.tempShape = null;
    };
}