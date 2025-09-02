// Clipart Tool with selection, placement, and manipulation features
function ClipartTool() {
    var self = this;
    
    this.name = "clipartTool";
    this.icon = "assets/clipart.jpg";
    
    // Clipart library with SVG data
    this.clipartLibrary = [
        {
            name: "Star",
            svg: '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="50,10 61,40 95,40 68,60 79,90 50,75 21,90 32,60 5,40 39,40" fill="#FFD700" stroke="#FFA500" stroke-width="2"/></svg>',
            defaultSize: 60
        },
        {
            name: "Heart",
            svg: '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M50,90 C50,90 10,60 10,35 C10,20 20,10 35,10 C40,10 50,20 50,30 C50,20 60,10 65,10 C80,10 90,20 90,35 C90,60 50,90 50,90 Z" fill="#FF6B9D" stroke="#E91E63" stroke-width="2"/></svg>',
            defaultSize: 60
        },
        {
            name: "Tree",
            svg: '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect x="45" y="70" width="10" height="25" fill="#8B4513"/><ellipse cx="50" cy="45" rx="30" ry="35" fill="#228B22"/><ellipse cx="50" cy="35" rx="20" ry="25" fill="#32CD32"/></svg>',
            defaultSize: 70
        },
        {
            name: "Sun",
            svg: '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="20" fill="#FFD700"/><g stroke="#FFA500" stroke-width="3" stroke-linecap="round"><line x1="50" y1="10" x2="50" y2="20"/><line x1="50" y1="80" x2="50" y2="90"/><line x1="10" y1="50" x2="20" y2="50"/><line x1="80" y1="50" x2="90" y2="50"/><line x1="25.86" y1="25.86" x2="32.32" y2="32.32"/><line x1="67.68" y1="67.68" x2="74.14" y2="74.14"/><line x1="25.86" y1="74.14" x2="32.32" y2="67.68"/><line x1="67.68" y1="32.32" x2="74.14" y2="25.86"/></g></svg>',
            defaultSize: 80
        },
        {
            name: "House",
            svg: '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="50,10 80,40 80,85 20,85 20,40" fill="#FF6B6B" stroke="#D63031" stroke-width="2"/><rect x="30" y="55" width="15" height="30" fill="#8B4513"/><rect x="55" y="45" width="15" height="15" fill="#87CEEB" stroke="#4682B4" stroke-width="1"/></svg>',
            defaultSize: 70
        },
        {
            name: "Flower",
            svg: '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="30" r="8" fill="#FF69B4"/><circle cx="70" cy="50" r="8" fill="#FF69B4"/><circle cx="50" cy="70" r="8" fill="#FF69B4"/><circle cx="30" cy="50" r="8" fill="#FF69B4"/><circle cx="62" cy="38" r="8" fill="#FF69B4"/><circle cx="62" cy="62" r="8" fill="#FF69B4"/><circle cx="38" cy="62" r="8" fill="#FF69B4"/><circle cx="38" cy="38" r="8" fill="#FF69B4"/><circle cx="50" cy="50" r="10" fill="#FFD700"/></svg>',
            defaultSize: 60
        },
        {
            name: "Butterfly",
            svg: '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="35" cy="35" rx="15" ry="20" fill="#FF69B4"/><ellipse cx="65" cy="35" rx="15" ry="20" fill="#FF69B4"/><ellipse cx="35" cy="65" rx="12" ry="15" fill="#9370DB"/><ellipse cx="65" cy="65" rx="12" ry="15" fill="#9370DB"/><line x1="50" y1="20" x2="50" y2="80" stroke="#000" stroke-width="3"/><circle cx="50" cy="20" r="4" fill="#000"/></svg>',
            defaultSize: 65
        }
    ];
    
    // Placed cliparts on canvas
    this.placedCliparts = [];
    this.selectedClipart = null;
    this.isDragging = false;
    this.dragOffset = {x: 0, y: 0};
    this.isResizing = false;
    this.resizeHandle = null;
    
    // Selection state
    this.currentClipartType = null;
    
    // Method called when tool is selected
    this.selectTool = function() {
        console.log("Clipart tool selected - initializing clean state");
        this.currentClipartType = null;
        this.selectedClipart = null;
        this.isDragging = false;
        this.isResizing = false;
        this.resizeHandle = null;
    };
    
    // Store loaded images for performance
    this.loadedImages = {};
    this.loadingImages = {}; 
    
    // Clear all cliparts method
    this.clearAll = function() {
        this.placedCliparts = [];
        this.selectedClipart = null;
        this.isDragging = false;
        this.isResizing = false;
        this.resizeHandle = null;
        console.log("All cliparts cleared");
    };
    
    // Convert SVG to image and cache it 
    this.loadSVGAsImage = function(svgString, clipartName, callback) {
        // Check if already loading this image
        if (this.loadingImages[clipartName]) {
            return;
        }
        
        this.loadingImages[clipartName] = true;
        
        var img = new Image();
        var svgBlob = new Blob([svgString], {type: 'image/svg+xml;charset=utf-8'});
        var url = URL.createObjectURL(svgBlob);
        
        img.onload = function() {
            
            if (img.width > 0 && img.height > 0) {
                self.loadedImages[clipartName] = img;
                console.log("Successfully loaded clipart image:", clipartName);
            } else {
                console.warn("Loaded image has invalid dimensions:", clipartName);
            }
            self.loadingImages[clipartName] = false;
            URL.revokeObjectURL(url);
            if (callback) callback(img);
        };
        
        img.onerror = function() {
            console.error("Failed to load SVG as image:", clipartName);
            self.loadingImages[clipartName] = false;
            URL.revokeObjectURL(url);
            if (callback) callback(null);
        };
        
        img.src = url;
    };
    
    // Preload all SVG images 
    this.preloadImages = function() {
        for (var i = 0; i < this.clipartLibrary.length; i++) {
            var clipart = this.clipartLibrary[i];
            if (!this.loadedImages[clipart.name] && !this.loadingImages[clipart.name]) {
                this.loadSVGAsImage(clipart.svg, clipart.name);
            }
        }
    };
    
    // Initialize preloading
    this.preloadImages();
    
    // Create clipart object
    this.createClipart = function(type, x, y) {
        var clipartData = null;
        for (var i = 0; i < this.clipartLibrary.length; i++) {
            if (this.clipartLibrary[i].name === type) {
                clipartData = this.clipartLibrary[i];
                break;
            }
        }
        if (!clipartData) return null;
        
        return {
            type: type,
            x: x,
            y: y,
            width: clipartData.defaultSize,
            height: clipartData.defaultSize,
            selected: false,
            svgData: clipartData.svg
        };
    };
    
    // Place clipart on canvas
    this.placeClipart = function(type, x, y) {
        var newClipart = this.createClipart(type, x, y);
        if (newClipart) {
            // Deselect all other cliparts
            for (var i = 0; i < this.placedCliparts.length; i++) {
                this.placedCliparts[i].selected = false;
            }
            
            // Select the new clipart
            newClipart.selected = true;
            this.selectedClipart = newClipart;
            
            // Add to placed cliparts
            this.placedCliparts.push(newClipart);
            
            console.log("Placed clipart:", type, "at", x, y);
            return true;
        }
        return false;
    };
    
    // Draw clipart on canvas 
    this.drawClipart = function(clipart) {
        if (!clipart || !clipart.svgData) return;
        
        push();
        
        // Try to use the cached image first
        var cachedImage = this.loadedImages[clipart.type];
        if (cachedImage && cachedImage.width && cachedImage.height && cachedImage.complete) {
            // Draw the actual SVG image only if it's properly loaded
            try {
                
                image(cachedImage, clipart.x, clipart.y, clipart.width, clipart.height);
            } catch (e) {
                console.error("Error drawing cached clipart image:", e);
                this.drawFallbackClipart(clipart);
            }
        } else {
            // Try to load the image if it's not loaded yet
            if (!this.loadedImages[clipart.type] && !this.loadingImages[clipart.type]) {
                var clipartData = null;
                for (var i = 0; i < this.clipartLibrary.length; i++) {
                    if (this.clipartLibrary[i].name === clipart.type) {
                        clipartData = this.clipartLibrary[i];
                        break;
                    }
                }
                if (clipartData) {
                    this.loadSVGAsImage(clipartData.svg, clipart.type);
                }
            }
            
            // Fallback to simple shape representation while image loads
            this.drawFallbackClipart(clipart);
        }
        
        pop();
    };
    
    // Fallback drawing method 
    this.drawFallbackClipart = function(clipart) {
        // Draw a simple colored shape based on clipart type
        var colors = {
            "Star": [255, 215, 0],
            "Heart": [255, 107, 157],
            "Tree": [34, 139, 34],
            "Sun": [255, 215, 0],
            "House": [255, 107, 107],
            "Flower": [255, 105, 180],
            "Butterfly": [147, 112, 219]
        };
        
        var color = colors[clipart.type] || [200, 150, 255];
        fill(color[0], color[1], color[2], 200);
        stroke(color[0] * 0.8, color[1] * 0.8, color[2] * 0.8);
        strokeWeight(2);
        
        // Draw shape based on type
        switch(clipart.type) {
            case "Star":
                this.drawStar(clipart.x + clipart.width/2, clipart.y + clipart.height/2, clipart.width * 0.4, clipart.width * 0.2, 5);
                break;
            case "Heart":
                this.drawHeart(clipart.x, clipart.y, clipart.width, clipart.height);
                break;
            case "Sun":
                // Draw sun with rays
                fill(color[0], color[1], color[2], 200);
                ellipse(clipart.x + clipart.width/2, clipart.y + clipart.height/2, clipart.width * 0.6, clipart.height * 0.6);
                // Draw rays
                strokeWeight(3);
                for (var i = 0; i < 8; i++) {
                    var angle = (i * PI) / 4;
                    var x1 = clipart.x + clipart.width/2 + cos(angle) * clipart.width * 0.35;
                    var y1 = clipart.y + clipart.height/2 + sin(angle) * clipart.height * 0.35;
                    var x2 = clipart.x + clipart.width/2 + cos(angle) * clipart.width * 0.45;
                    var y2 = clipart.y + clipart.height/2 + sin(angle) * clipart.height * 0.45;
                    line(x1, y1, x2, y2);
                }
                strokeWeight(2);
                break;
            case "Tree":
                // Draw trunk
                fill(139, 69, 19);
                noStroke();
                rect(clipart.x + clipart.width * 0.4, clipart.y + clipart.height * 0.7, clipart.width * 0.2, clipart.height * 0.3);
                // Draw leaves
                fill(color[0], color[1], color[2], 200);
                stroke(color[0] * 0.8, color[1] * 0.8, color[2] * 0.8);
                strokeWeight(2);
                ellipse(clipart.x + clipart.width/2, clipart.y + clipart.height * 0.5, clipart.width * 0.8, clipart.height * 0.6);
                break;
            case "House":
                // Draw house body
                fill(color[0], color[1], color[2], 200);
                rect(clipart.x + clipart.width * 0.2, clipart.y + clipart.height * 0.4, clipart.width * 0.6, clipart.height * 0.6);
                // Draw roof
                triangle(clipart.x + clipart.width * 0.1, clipart.y + clipart.height * 0.4, 
                        clipart.x + clipart.width * 0.9, clipart.y + clipart.height * 0.4,
                        clipart.x + clipart.width * 0.5, clipart.y + clipart.height * 0.1);
                // Draw door
                fill(139, 69, 19);
                noStroke();
                rect(clipart.x + clipart.width * 0.4, clipart.y + clipart.height * 0.65, clipart.width * 0.2, clipart.height * 0.35);
                stroke(color[0] * 0.8, color[1] * 0.8, color[2] * 0.8);
                strokeWeight(2);
                break;
            case "Flower":
                // Draw petals
                fill(color[0], color[1], color[2], 200);
                for (var i = 0; i < 6; i++) {
                    var angle = (i * TWO_PI) / 6;
                    var petalX = clipart.x + clipart.width/2 + cos(angle) * clipart.width * 0.3;
                    var petalY = clipart.y + clipart.height/2 + sin(angle) * clipart.height * 0.3;
                    ellipse(petalX, petalY, clipart.width * 0.25, clipart.height * 0.25);
                }
                // Draw center
                fill(255, 215, 0);
                ellipse(clipart.x + clipart.width/2, clipart.y + clipart.height/2, clipart.width * 0.3, clipart.height * 0.3);
                break;
            case "Butterfly":
                // Draw wings
                fill(color[0], color[1], color[2], 200);
                ellipse(clipart.x + clipart.width * 0.3, clipart.y + clipart.height * 0.3, clipart.width * 0.25, clipart.height * 0.4);
                ellipse(clipart.x + clipart.width * 0.7, clipart.y + clipart.height * 0.3, clipart.width * 0.25, clipart.height * 0.4);
                ellipse(clipart.x + clipart.width * 0.3, clipart.y + clipart.height * 0.7, clipart.width * 0.2, clipart.height * 0.3);
                ellipse(clipart.x + clipart.width * 0.7, clipart.y + clipart.height * 0.7, clipart.width * 0.2, clipart.height * 0.3);
                // Draw body
                fill(0);
                noStroke();
                rect(clipart.x + clipart.width * 0.47, clipart.y + clipart.height * 0.2, clipart.width * 0.06, clipart.height * 0.6);
                stroke(color[0] * 0.8, color[1] * 0.8, color[2] * 0.8);
                strokeWeight(2);
                break;
            default:
                ellipse(clipart.x + clipart.width/2, clipart.y + clipart.height/2, clipart.width * 0.8, clipart.height * 0.8);
                break;
        }
    };
    
    // Helper function to draw a star
    this.drawStar = function(x, y, radius1, radius2, npoints) {
        var angle = TWO_PI / npoints;
        var halfAngle = angle / 2.0;
        beginShape();
        for (var a = 0; a < TWO_PI; a += angle) {
            var sx = x + cos(a) * radius2;
            var sy = y + sin(a) * radius2;
            vertex(sx, sy);
            sx = x + cos(a + halfAngle) * radius1;
            sy = y + sin(a + halfAngle) * radius1;
            vertex(sx, sy);
        }
        endShape(CLOSE);
    };
    
    // Helper function to draw a heart
    this.drawHeart = function(x, y, w, h) {
        beginShape();
        var cx = x + w/2;
        var cy = y + h/3;
        for (var t = 0; t < TWO_PI; t += 0.1) {
            var px = 16 * pow(sin(t), 3);
            var py = -(13 * cos(t) - 5 * cos(2*t) - 2 * cos(3*t) - cos(4*t));
            vertex(cx + px * w/32, cy + py * h/32);
        }
        endShape(CLOSE);
    };
    
    // Draw selection border and handles
    this.drawSelection = function(clipart) {
        if (!clipart || !clipart.selected) return;
        
        push();
        stroke(0, 150, 255);
        strokeWeight(2);
        noFill();
        
        // Selection border
        rect(clipart.x - 2, clipart.y - 2, clipart.width + 4, clipart.height + 4);
        
        // Resize handles
        fill(0, 150, 255);
        var handleSize = 8;
        
        // Corner handles
        rect(clipart.x - handleSize/2, clipart.y - handleSize/2, handleSize, handleSize);
        rect(clipart.x + clipart.width - handleSize/2, clipart.y - handleSize/2, handleSize, handleSize);
        rect(clipart.x - handleSize/2, clipart.y + clipart.height - handleSize/2, handleSize, handleSize);
        rect(clipart.x + clipart.width - handleSize/2, clipart.y + clipart.height - handleSize/2, handleSize, handleSize);
        
        pop();
    };
    
    // Check if point is inside clipart
    this.isPointInClipart = function(x, y, clipart) {
        return x >= clipart.x && x <= clipart.x + clipart.width &&
               y >= clipart.y && y <= clipart.y + clipart.height;
    };
    
    // Check if point is on resize handle
    this.getResizeHandle = function(x, y, clipart) {
        if (!clipart.selected) return null;
        
        var handleSize = 8;
        var handles = [
            {name: 'nw', x: clipart.x, y: clipart.y},
            {name: 'ne', x: clipart.x + clipart.width, y: clipart.y},
            {name: 'sw', x: clipart.x, y: clipart.y + clipart.height},
            {name: 'se', x: clipart.x + clipart.width, y: clipart.y + clipart.height}
        ];
        
        for (var i = 0; i < handles.length; i++) {
            var handle = handles[i];
            if (x >= handle.x - handleSize/2 && x <= handle.x + handleSize/2 &&
                y >= handle.y - handleSize/2 && y <= handle.y + handleSize/2) {
                return handle.name;
            }
        }
        return null;
    };
    
    // Find clipart at position
    this.findClipartAt = function(x, y) {
        // Check from top to bottom (reverse order)
        for (var i = this.placedCliparts.length - 1; i >= 0; i--) {
            if (this.isPointInClipart(x, y, this.placedCliparts[i])) {
                return this.placedCliparts[i];
            }
        }
        return null;
    };
    
    // Delete selected clipart
    this.deleteSelected = function() {
        if (this.selectedClipart) {
            var index = this.placedCliparts.indexOf(this.selectedClipart);
            if (index > -1) {
                this.placedCliparts.splice(index, 1);
                this.selectedClipart = null;
                console.log("Deleted selected clipart");
                return true;
            }
        }
        return false;
    };
    
    // Main draw function
    this.draw = function() {
        
    };
    
    // Mouse pressed handler
    this.mousePressed = function() {
        if (mouseX < 0 || mouseX > width || mouseY < 0 || mouseY > height) return;
        
        // Check for resize handles first (if a clipart is selected)
        if (this.selectedClipart) {
            this.resizeHandle = this.getResizeHandle(mouseX, mouseY, this.selectedClipart);
            if (this.resizeHandle) {
                this.isResizing = true;
                return;
            }
        }
        
        // Check for clipart selection/dragging
        var clickedClipart = this.findClipartAt(mouseX, mouseY);
        
        if (clickedClipart) {
            // Deselect all
            for (var i = 0; i < this.placedCliparts.length; i++) {
                this.placedCliparts[i].selected = false;
            }
            
            // Select clicked clipart
            clickedClipart.selected = true;
            this.selectedClipart = clickedClipart;
            
            // Start dragging
            this.isDragging = true;
            this.dragOffset.x = mouseX - clickedClipart.x;
            this.dragOffset.y = mouseY - clickedClipart.y;
        } else {
            // If we have a selected clipart type and clicked on empty canvas, place it
            if (this.currentClipartType) {
                var clipartData = null;
                for (var i = 0; i < this.clipartLibrary.length; i++) {
                    if (this.clipartLibrary[i].name === this.currentClipartType) {
                        clipartData = this.clipartLibrary[i];
                        break;
                    }
                }
                var size = clipartData ? clipartData.defaultSize : 60;
                this.placeClipart(this.currentClipartType, mouseX - size/2, mouseY - size/2);
                return;
            }
            
            // Otherwise, deselect all
            for (var i = 0; i < this.placedCliparts.length; i++) {
                this.placedCliparts[i].selected = false;
            }
            this.selectedClipart = null;
        }
    };
    
    // Mouse dragged handler
    this.mouseDragged = function() {
        if (this.isResizing && this.selectedClipart && this.resizeHandle) {
            // Handle resizing
            var minSize = 20;
            
            if (this.resizeHandle === 'se') {
                this.selectedClipart.width = Math.max(minSize, mouseX - this.selectedClipart.x);
                this.selectedClipart.height = Math.max(minSize, mouseY - this.selectedClipart.y);
            } else if (this.resizeHandle === 'nw') {
                var newWidth = Math.max(minSize, this.selectedClipart.x + this.selectedClipart.width - mouseX);
                var newHeight = Math.max(minSize, this.selectedClipart.y + this.selectedClipart.height - mouseY);
                this.selectedClipart.x = this.selectedClipart.x + this.selectedClipart.width - newWidth;
                this.selectedClipart.y = this.selectedClipart.y + this.selectedClipart.height - newHeight;
                this.selectedClipart.width = newWidth;
                this.selectedClipart.height = newHeight;
            } else if (this.resizeHandle === 'ne') {
                this.selectedClipart.width = Math.max(minSize, mouseX - this.selectedClipart.x);
                var newHeight = Math.max(minSize, this.selectedClipart.y + this.selectedClipart.height - mouseY);
                this.selectedClipart.y = this.selectedClipart.y + this.selectedClipart.height - newHeight;
                this.selectedClipart.height = newHeight;
            } else if (this.resizeHandle === 'sw') {
                var newWidth = Math.max(minSize, this.selectedClipart.x + this.selectedClipart.width - mouseX);
                this.selectedClipart.x = this.selectedClipart.x + this.selectedClipart.width - newWidth;
                this.selectedClipart.width = newWidth;
                this.selectedClipart.height = Math.max(minSize, mouseY - this.selectedClipart.y);
            }
        } else if (this.isDragging && this.selectedClipart) {
            // Handle dragging
            this.selectedClipart.x = mouseX - this.dragOffset.x;
            this.selectedClipart.y = mouseY - this.dragOffset.y;
            
            // Keep within canvas bounds
            this.selectedClipart.x = Math.max(0, Math.min(width - this.selectedClipart.width, this.selectedClipart.x));
            this.selectedClipart.y = Math.max(0, Math.min(height - this.selectedClipart.height, this.selectedClipart.y));
        }
    };
    
    // Mouse released handler
    this.mouseReleased = function() {
        this.isDragging = false;
        this.isResizing = false;
        this.resizeHandle = null;
    };
    
    // Enter clipart selection mode
    this.selectClipartType = function(clipartType) {
        this.currentClipartType = clipartType;
        console.log("Selected clipart type:", clipartType);
        
        // Clear any selected placed clipart when selecting a new type to place
        if (this.selectedClipart) {
            this.selectedClipart.selected = false;
            this.selectedClipart = null;
        }
        
        // Ensure all placed cliparts are unselected
        for (var i = 0; i < this.placedCliparts.length; i++) {
            this.placedCliparts[i].selected = false;
        }
    };
    
    // Populate options panel
    this.populateOptions = function() {
        console.log("Populating clipart tool options");
        
        // Clear existing controls
        var optionsContainer = select('.controls-section');
        if (!optionsContainer) {
            console.error("Options container not found");
            return;
        }

        // Clear existing clipart-specific content using p5.js selectAll
        var existingClipartGroups = selectAll('.clipart-selection-group, .clipart-instructions');
        for (var i = 0; i < existingClipartGroups.length; i++) {
            existingClipartGroups[i].remove();
        }

        // Add clipart selection section
        var clipartGroup = createDiv();
        clipartGroup.class('control-group clipart-selection-group');

        var clipartLabel = createElement('label');
        clipartLabel.html('<i class="fas fa-images"></i> Select Clipart');
        clipartLabel.class('clipart-label');

        var clipartGrid = createDiv();
        clipartGrid.class('clipart-grid');
        clipartGrid.id('clipartGrid');

        // Add clipart options
        for (var i = 0; i < this.clipartLibrary.length; i++) {
            var clipart = this.clipartLibrary[i];
            var clipartItem = createDiv();
            clipartItem.class('clipart-item');
            clipartItem.attribute('data-clipart', clipart.name);

            // Create preview div
            var preview = createDiv();
            preview.class('clipart-preview');
            preview.html(clipart.svg);

            // Create label
            var nameLabel = createDiv(clipart.name);
            nameLabel.class('clipart-name');

            clipartItem.child(preview);
            clipartItem.child(nameLabel);
            clipartGrid.child(clipartItem);

            // Add click handler using closure to capture clipart name
            (function(clipartName, itemElement) {
                itemElement.mouseClicked(function() {
                    console.log("Clipart clicked:", clipartName);
                    
                    // Remove active class from all items
                    var allItems = selectAll('.clipart-item');
                    for (var j = 0; j < allItems.length; j++) {
                        allItems[j].removeClass('active');
                    }

                    // Add active class to clicked item
                    itemElement.addClass('active');

                    // Select clipart type for direct placement
                    self.selectClipartType(clipartName);
                });
            })(clipart.name, clipartItem);
        }

        clipartGroup.child(clipartLabel);
        clipartGroup.child(clipartGrid);
        optionsContainer.child(clipartGroup);
        
        // Add instructions
        var instructionsGroup = createDiv();
        instructionsGroup.class('control-group clipart-instructions');
        
        var instructionsLabel = createElement('label');
        instructionsLabel.html('<i class="fas fa-info-circle"></i> Instructions');
        instructionsLabel.class('instructions-label');
        
        var instructions = createDiv();
        instructions.class('clipart-instructions-text');
        instructions.html(`
            <p>• Click a clipart to select it</p>
            <p>• Click on canvas to place</p>
            <p>• Drag to move clipart</p>
            <p>• Use corner handles to resize</p>
            <p>• Press Delete to remove selected</p>
        `);
        
        instructionsGroup.child(instructionsLabel);
        instructionsGroup.child(instructions);
        optionsContainer.child(instructionsGroup);
        
        // Ensure no clipart is selected by default - reset states
        this.currentClipartType = null;
        this.selectedClipart = null;
        
        
        setTimeout(function() {
            var allItems = selectAll('.clipart-item');
            for (var j = 0; j < allItems.length; j++) {
                allItems[j].removeClass('active');
            }
            console.log("Cleared all active clipart selections");
        }, 100);

        console.log("Clipart tool options populated successfully");
    };
    
    // Unselect tool
    this.unselectTool = function() {
        console.log("Clipart tool being unselected");
        
        // Clear selection states
        this.currentClipartType = null;
        if (this.selectedClipart) {
            this.selectedClipart.selected = false;
            this.selectedClipart = null;
        }
        for (var i = 0; i < this.placedCliparts.length; i++) {
            this.placedCliparts[i].selected = false;
        }
        
        // Clear any active UI states
        var allItems = selectAll('.clipart-item');
        for (var j = 0; j < allItems.length; j++) {
            allItems[j].removeClass('active');
        }

        // Clear clipart-specific options using p5.js selectAll
        var clipartGroups = selectAll('.clipart-selection-group, .clipart-instructions');
        for (var i = 0; i < clipartGroups.length; i++) {
            clipartGroups[i].remove();
        }

        console.log("Clipart tool unselected - all states cleared");
    };
    
    // Key pressed handler
    this.keyPressed = function() {
        // Escape key clears current selection
        if (keyCode === 27) { // ESC
            this.currentClipartType = null;
            // Remove active class from all items
            var allItems = selectAll('.clipart-item');
            for (var j = 0; j < allItems.length; j++) {
                allItems[j].removeClass('active');
            }
            return false;
        }
        return true;
    };
}