//Magnifier Tool with adjustable zoom 
function MagnifierTool() {
    this.name = "magnifier";
    this.icon = "assets/magnifier.jpg";
    
    // Magnifier settings
    this.magnificationLevel = 2;
    this.magnifierSize = 100;
    this.isActive = false;
    this.magnifierX = 0;
    this.magnifierY = 0;
    
    // Cached canvas image to prevent feedback loops
    this.canvasSnapshot = null;
    this.snapshotValid = false;
    
    // Overlay canvas for magnifier rendering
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
            this.overlayCanvas.style.zIndex = '1000';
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
    
    // Draw method - now only handles non-active state
    this.draw = function() {
        // Handle magnifier rendering using overlay canvas
        if (this.isActive && mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
            this.magnifierX = mouseX;
            this.magnifierY = mouseY;
            
            // Initialize overlay if needed
            this.initializeOverlay();
            
            // Clear overlay canvas
            if (this.overlayContext) {
                this.overlayContext.clearRect(0, 0, width, height);
            }
            
            // Take snapshot if needed
            if (!this.snapshotValid) {
                this.takeCanvasSnapshot();
            }
            
            // Draw magnifier on overlay
            this.drawMagnifierOverlay();
        } else if (this.overlayCanvas) {
            // Clear overlay when not active
            if (this.overlayContext) {
                this.overlayContext.clearRect(0, 0, width, height);
            }
        }
    };
    
    // Take a snapshot of the current canvas state
    this.takeCanvasSnapshot = function() {
        try {
            // Create a graphics buffer to store canvas state
            this.canvasSnapshot = createGraphics(width, height);
            this.canvasSnapshot.copy(canvas, 0, 0, width, height, 0, 0, width, height);
            this.snapshotValid = true;
        } catch(e) {
            console.error("Error taking canvas snapshot:", e);
            this.canvasSnapshot = null;
        }
    };
    
    // Invalidate snapshot when canvas changes
    this.invalidateSnapshot = function() {
        this.snapshotValid = false;
    };
    
    this.drawMagnifierOverlay = function() {
        if (!this.overlayContext || !this.canvasSnapshot) {
            return;
        }
        
        var ctx = this.overlayContext;
        
        // Calculate source area
        var sourceRadius = this.magnifierSize / (2 * this.magnificationLevel);
        var sourceX = Math.max(0, Math.min(this.magnifierX - sourceRadius, width - sourceRadius * 2));
        var sourceY = Math.max(0, Math.min(this.magnifierY - sourceRadius, height - sourceRadius * 2));
        
        // Save context state
        ctx.save();
        
        // Draw magnifier background circle
        ctx.fillStyle = 'white';
        ctx.strokeStyle = '#3c3c3c';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(this.magnifierX, this.magnifierY, this.magnifierSize / 2, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
        
        // Create clipping mask for circular magnifier view
        ctx.save();
        ctx.beginPath();
        ctx.arc(this.magnifierX, this.magnifierY, (this.magnifierSize - 6) / 2, 0, 2 * Math.PI);
        ctx.clip();
        
       
        try {
            var magnifiedSize = sourceRadius * 2 * this.magnificationLevel;
            var offsetX = this.magnifierX - magnifiedSize / 2;
            var offsetY = this.magnifierY - magnifiedSize / 2;
            
            // Get image data from p5 canvas
            var p5Canvas = document.querySelector('canvas');
            if (p5Canvas) {
                ctx.drawImage(p5Canvas,
                    sourceX, sourceY, sourceRadius * 2, sourceRadius * 2,
                    offsetX, offsetY, magnifiedSize, magnifiedSize);
            }
        } catch(e) {
            console.error("Error drawing magnified content:", e);
        }
        
        ctx.restore();
        
        // Draw magnifier border
        ctx.fillStyle = 'transparent';
        ctx.strokeStyle = '#787878';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.magnifierX, this.magnifierY, (this.magnifierSize - 3) / 2, 0, 2 * Math.PI);
        ctx.stroke();
        
        // Draw magnifier handle
        var handleAngle = Math.PI / 4;
        var handleRadius = this.magnifierSize / 2;
        var handleStartX = this.magnifierX + (handleRadius - 2) * Math.cos(handleAngle);
        var handleStartY = this.magnifierY + (handleRadius - 2) * Math.sin(handleAngle);
        var handleEndX = handleStartX + 20 * Math.cos(handleAngle);
        var handleEndY = handleStartY + 20 * Math.sin(handleAngle);
        
        ctx.strokeStyle = '#505050';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(handleStartX, handleStartY);
        ctx.lineTo(handleEndX, handleEndY);
        ctx.stroke();
        
        // Handle grip
        ctx.fillStyle = '#3c3c3c';
        ctx.beginPath();
        ctx.arc(handleEndX, handleEndY, 4, 0, 2 * Math.PI);
        ctx.fill();
        
        // Draw crosshair
        ctx.strokeStyle = 'rgba(255, 0, 0, 0.8)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(this.magnifierX - 8, this.magnifierY);
        ctx.lineTo(this.magnifierX + 8, this.magnifierY);
        ctx.moveTo(this.magnifierX, this.magnifierY - 8);
        ctx.lineTo(this.magnifierX, this.magnifierY + 8);
        ctx.stroke();
        
        // Draw zoom indicator
        this.drawZoomIndicatorOverlay(ctx);
        
        ctx.restore();
    };
    
    this.drawZoomIndicatorOverlay = function(ctx) {
        var indicatorY = this.magnifierY + this.magnifierSize / 2 + 25;
        var zoomText = this.magnificationLevel.toFixed(1) + "x";
        
        // Set font
        ctx.font = '11px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Measure text
        var textMetrics = ctx.measureText(zoomText);
        var textW = textMetrics.width;
        var padding = 6;
        
        // Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(this.magnifierX - textW/2 - padding, indicatorY - 7, textW + padding * 2, 14);
        
        // Text
        ctx.fillStyle = 'white';
        ctx.fillText(zoomText, this.magnifierX, indicatorY);
    };
    
    this.drawMagnifier = function() {
        if (!this.canvasSnapshot) {
            return;
        }
        
        push();
        
        // Calculate source area
        var sourceRadius = this.magnifierSize / (2 * this.magnificationLevel);
        var sourceX = constrain(this.magnifierX - sourceRadius, 0, width - sourceRadius * 2);
        var sourceY = constrain(this.magnifierY - sourceRadius, 0, height - sourceRadius * 2);
        
        // Draw magnifier background circle
        fill(255, 255, 255);
        stroke(60, 60, 60);
        strokeWeight(3);
        circle(this.magnifierX, this.magnifierY, this.magnifierSize);
        
        // Create clipping mask for circular magnifier view
        drawingContext.save();
        drawingContext.beginPath();
        drawingContext.arc(this.magnifierX, this.magnifierY, (this.magnifierSize - 6) / 2, 0, 2 * Math.PI);
        drawingContext.clip();
        
        // Draw magnified content from snapshot
        var magnifiedSize = sourceRadius * 2 * this.magnificationLevel;
        var offsetX = this.magnifierX - magnifiedSize / 2;
        var offsetY = this.magnifierY - magnifiedSize / 2;
        
        try {
            // Draw the magnified portion using the snapshot
            image(this.canvasSnapshot, 
                  offsetX, offsetY, magnifiedSize, magnifiedSize,
                  sourceX, sourceY, sourceRadius * 2, sourceRadius * 2);
        } catch(e) {
            console.error("Error drawing magnified content:", e);
        }
        
        drawingContext.restore();
        
        // Draw magnifier border
        noFill();
        stroke(120, 120, 120);
        strokeWeight(2);
        circle(this.magnifierX, this.magnifierY, this.magnifierSize - 3);
        
        // Draw magnifier handle
        var handleAngle = PI / 4;
        var handleRadius = this.magnifierSize / 2;
        var handleStartX = this.magnifierX + (handleRadius - 2) * cos(handleAngle);
        var handleStartY = this.magnifierY + (handleRadius - 2) * sin(handleAngle);
        var handleEndX = handleStartX + 20 * cos(handleAngle);
        var handleEndY = handleStartY + 20 * sin(handleAngle);
        
        stroke(80, 80, 80);
        strokeWeight(4);
        line(handleStartX, handleStartY, handleEndX, handleEndY);
        
        // Handle grip
        fill(60, 60, 60);
        noStroke();
        circle(handleEndX, handleEndY, 8);
        
        // Draw crosshair
        stroke(255, 0, 0, 200);
        strokeWeight(1);
        line(this.magnifierX - 8, this.magnifierY, this.magnifierX + 8, this.magnifierY);
        line(this.magnifierX, this.magnifierY - 8, this.magnifierX, this.magnifierY + 8);
        
        // Draw zoom indicator
        this.drawZoomIndicator();
        
        pop();
    };
    
    this.drawZoomIndicator = function() {
        var indicatorY = this.magnifierY + this.magnifierSize / 2 + 25;
        var zoomText = this.magnificationLevel.toFixed(1) + "x";
        
        // Background
        fill(0, 0, 0, 180);
        noStroke();
        textSize(11);
        var textW = textWidth(zoomText);
        var padding = 6;
        rect(this.magnifierX - textW/2 - padding, indicatorY - 7, textW + padding * 2, 14, 3);
        
        // Text
        fill(255);
        textAlign(CENTER, CENTER);
        text(zoomText, this.magnifierX, indicatorY);
    };
    
    this.mousePressed = function() {
        if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
            this.isActive = !this.isActive;
            
            if (this.isActive) {
                noCursor();
                this.takeCanvasSnapshot();
                console.log("Magnifier activated");
                
                // Visual feedback
                var toolElement = select("#" + this.name + "sideBarItem");
                if (toolElement) {
                    toolElement.addClass('magnifier-active');
                }
            } else {
                cursor(ARROW);
                console.log("Magnifier deactivated");
                
                var toolElement = select("#" + this.name + "sideBarItem");
                if (toolElement) {
                    toolElement.removeClass('magnifier-active');
                }
            }
        }
    };
    
    this.mouseMoved = function() {
        if (this.isActive && mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
            this.magnifierX = mouseX;
            this.magnifierY = mouseY;
        }
    };
    
    this.unselectTool = function() {
        this.isActive = false;
        cursor(ARROW);
        
        // Clean up overlay canvas
        this.removeOverlay();
        
        var toolElement = select("#" + this.name + "sideBarItem");
        if (toolElement) {
            toolElement.removeClass('magnifier-active');
        }
        
        this.removeOptions();
        console.log("Magnifier tool unselected");
    };
    
    this.populateOptions = function() {
        console.log("Populating magnifier options");
        
        this.removeOptions();
        
        var optionsArea = select('.controls-section');
        if (!optionsArea) {
            console.error("Options area not found");
            return;
        }
        
        var magControlHTML = `
            <div class="control-group magnifier-control" id="magnifierControls">
                <label><i class="fas fa-search-plus"></i> Magnification Level</label>
                <div class="slider-container">
                    <input type="range" id="magnificationLevel" class="slider" min="1.5" max="5" step="0.1" value="${this.magnificationLevel}">
                    <span id="magnificationValue" class="slider-value">${this.magnificationLevel.toFixed(1)}x</span>
                </div>
            </div>
        `;
        
        var sizeControlHTML = `
            <div class="control-group magnifier-control">
                <label><i class="fas fa-expand-arrows-alt"></i> Magnifier Size</label>
                <div class="slider-container">
                    <input type="range" id="magnifierSizeSlider" class="slider" min="50" max="200" step="5" value="${this.magnifierSize}">
                    <span id="magnifierSizeValue" class="slider-value">${this.magnifierSize}px</span>
                </div>
            </div>
        `;
        
        var instructionsHTML = `
            <div class="control-group magnifier-control magnifier-instructions">
                <div class="instructions-text">
                    <i class="fas fa-info-circle"></i> 
                    Click to activate/deactivate magnifier. Use +/- keys for zoom control.
                </div>
            </div>
        `;
        
        optionsArea.elt.insertAdjacentHTML('beforeend', magControlHTML);
        optionsArea.elt.insertAdjacentHTML('beforeend', sizeControlHTML);
        optionsArea.elt.insertAdjacentHTML('beforeend', instructionsHTML);
        
        // Set up event handlers
        setTimeout(function() {
            self.setupControlHandlers();
        }, 100);
        
        // Auto-scroll to show magnifier controls 
        setTimeout(function() {
            self.scrollToMagnifierControls();
        }, 300);
    };
    
    // Method called when tool is selected/clicked
    this.onToolSelected = function() {
        console.log("Magnifier tool selected - triggering scroll");
        
        // Single scroll attempt with same timing 
        setTimeout(function() {
            self.scrollToMagnifierControls();
        }, 150);
    };
    
    // Auto-scroll to show magnifier controls
    this.scrollToMagnifierControls = function() {
        console.log('Scrolling to show magnifier controls...');
        
        setTimeout(function() {
            try {
                var magnifierControls = document.getElementById('magnifierControls');
                if (magnifierControls) {
                    // Simple, single scroll method 
                    magnifierControls.scrollIntoView({ 
                        behavior: 'smooth', 
                        block: 'end'
                    });
                    console.log('Scrolled to magnifier controls');
                } else {
                    console.log('Magnifier controls element not found');
                }
            } catch (e) {
                console.log('Scroll error:', e);
            }
        }, 200);
    };
    
    this.setupControlHandlers = function() {
        var magLevelSlider = document.getElementById('magnificationLevel');
        var magLevelValue = document.getElementById('magnificationValue');
        
        if (magLevelSlider && magLevelValue) {
            magLevelSlider.addEventListener('input', function() {
                self.magnificationLevel = parseFloat(this.value);
                magLevelValue.textContent = self.magnificationLevel.toFixed(1) + 'x';
            });
        }
        
        var magSizeSlider = document.getElementById('magnifierSizeSlider');
        var magSizeValue = document.getElementById('magnifierSizeValue');
        
        if (magSizeSlider && magSizeValue) {
            magSizeSlider.addEventListener('input', function() {
                self.magnifierSize = parseInt(this.value);
                magSizeValue.textContent = self.magnifierSize + 'px';
            });
        }
    };
    
    this.removeOptions = function() {
        var existingControls = document.querySelectorAll('.magnifier-control');
        existingControls.forEach(function(control) {
            if (control.parentNode) {
                control.parentNode.removeChild(control);
            }
        });
    };
    
    this.setMagnificationLevel = function(level) {
        this.magnificationLevel = constrain(level, 1.5, 5);
        
        var slider = document.getElementById('magnificationLevel');
        var valueDisplay = document.getElementById('magnificationValue');
        if (slider && valueDisplay) {
            slider.value = this.magnificationLevel;
            valueDisplay.textContent = this.magnificationLevel.toFixed(1) + 'x';
        }
    };
    
    this.setMagnifierSize = function(size) {
        this.magnifierSize = constrain(size, 50, 200);
        
        var slider = document.getElementById('magnifierSizeSlider');
        var valueDisplay = document.getElementById('magnifierSizeValue');
        if (slider && valueDisplay) {
            slider.value = this.magnifierSize;
            valueDisplay.textContent = this.magnifierSize + 'px';
        }
    };
    
    this.keyPressed = function() {
        if (!toolbox || !toolbox.selectedTool || toolbox.selectedTool.name !== this.name) {
            return;
        }
        
        if (keyCode === 32) { // Spacebar
            this.isActive = !this.isActive;
            if (this.isActive) {
                noCursor();
                this.takeCanvasSnapshot();
            } else {
                cursor(ARROW);
            }
            return false;
        }
        
        if (key === '+' || key === '=') {
            this.setMagnificationLevel(this.magnificationLevel + 0.1);
            return false;
        }
        
        if (key === '-') {
            this.setMagnificationLevel(this.magnificationLevel - 0.1);
            return false;
        }
        
        if (key === 'r' || key === 'R') {
            this.setMagnificationLevel(2);
            this.setMagnifierSize(100);
            return false;
        }
    };
}