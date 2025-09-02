function FillBucketTool() {
    this.icon = "assets/fillbucket.jpg";
    this.name = "fillBucketTool";
    
    var self = this;
    
    // Tool state
    this.isProcessing = false;
    
    // Fill algorithm implementation using flood fill
    this.floodFill = function(x, y, targetColor, newColor) {
        if (this.isProcessing) return;
        this.isProcessing = true;
        
        // Convert coordinates to integers
        x = Math.floor(x);
        y = Math.floor(y);
        
        // Check bounds
        if (x < 0 || x >= width || y < 0 || y >= height) {
            this.isProcessing = false;
            return;
        }
        
        // Load current pixels
        loadPixels();
        
        // Get target color at click position
        var index = (y * width + x) * 4;
        var targetR = pixels[index];
        var targetG = pixels[index + 1];
        var targetB = pixels[index + 2];
        var targetA = pixels[index + 3];
        
        // Parse new color
        var newCol = color(newColor);
        var newR = red(newCol);
        var newG = green(newCol);
        var newB = blue(newCol);
        var newA = alpha(newCol);
        
        // Apply opacity
        if (typeof currentOpacity !== 'undefined') {
            newA = (currentOpacity / 100) * 255;
        }
        
        // If target color is same as new color, do nothing
        if (targetR === newR && targetG === newG && targetB === newB && targetA === newA) {
            this.isProcessing = false;
            return;
        }
        
        // Using stack-based flood fill 
        var stack = [];
        stack.push([x, y]);
        
        var pixelsToUpdate = [];
        var visited = new Set();
        
        while (stack.length > 0) {
            var current = stack.pop();
            var currentX = current[0];
            var currentY = current[1];
            
            // Check bounds
            if (currentX < 0 || currentX >= width || currentY < 0 || currentY >= height) {
                continue;
            }
            
            // Create unique key for visited tracking
            var key = currentX + "," + currentY;
            if (visited.has(key)) continue;
            visited.add(key);
            
            // Get current pixel color
            var pixelIndex = (currentY * width + currentX) * 4;
            var pixelR = pixels[pixelIndex];
            var pixelG = pixels[pixelIndex + 1];
            var pixelB = pixels[pixelIndex + 2];
            var pixelA = pixels[pixelIndex + 3];
            
            // Check if this pixel matches the target color
            var tolerance = 5; // Small tolerance for edge cases
            if (Math.abs(pixelR - targetR) <= tolerance && 
                Math.abs(pixelG - targetG) <= tolerance && 
                Math.abs(pixelB - targetB) <= tolerance && 
                Math.abs(pixelA - targetA) <= tolerance) {
                
                // Mark this pixel for update
                pixelsToUpdate.push(pixelIndex);
                
                // Add neighboring pixels to stack
                stack.push([currentX + 1, currentY]);
                stack.push([currentX - 1, currentY]);
                stack.push([currentX, currentY + 1]);
                stack.push([currentX, currentY - 1]);
            }
        }
        
        // Update all marked pixels
        for (var i = 0; i < pixelsToUpdate.length; i++) {
            var idx = pixelsToUpdate[i];
            pixels[idx] = newR;
            pixels[idx + 1] = newG;
            pixels[idx + 2] = newB;
            pixels[idx + 3] = newA;
        }
        
        // Update pixels
        updatePixels();
        this.isProcessing = false;
    };
    
    // Alternative simple fill for entire canvas
    this.fillCanvas = function(newColor) {
        if (this.isProcessing) return;
        this.isProcessing = true;
        
        push();
        
        // Apply opacity if available
        if (typeof currentOpacity !== 'undefined') {
            var fillColor = color(newColor);
            fillColor.setAlpha((currentOpacity / 100) * 255);
            background(fillColor);
        } else {
            background(newColor);
        }
        
        pop();
        this.isProcessing = false;
    };
    
    // Mouse pressed handler
    this.mousePressed = function() {
        if (!colourP || !colourP.selectedColour) return;
        
        // Check if click is within canvas bounds
        if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
            var selectedColor = colourP.selectedColour;
            
            // Show processing cursor
            cursor('wait');
            
            // Use setTimeout to allow UI update before processing
            setTimeout(function() {
                try {
                    // Always use flood fill for precise control
                    
                    loadPixels();
                    var index = (Math.floor(mouseY) * width + Math.floor(mouseX)) * 4;
                    var clickR = pixels[index];
                    var clickG = pixels[index + 1];
                    var clickB = pixels[index + 2];
                    
                    if (self.fillMode === 'smart' && clickR === 255 && clickG === 255 && clickB === 255) {
                        // Fill entire canvas for better performance on white background
                        self.fillCanvas(selectedColor);
                    } else {
                        // Use flood fill for all other cases
                        self.floodFill(mouseX, mouseY, [clickR, clickG, clickB], selectedColor);
                    }
                } catch (error) {
                    console.error("Fill bucket error:", error);
                    // Fallback to flood fill instead of canvas fill
                    try {
                        loadPixels();
                        var index = (Math.floor(mouseY) * width + Math.floor(mouseX)) * 4;
                        var clickR = pixels[index];
                        var clickG = pixels[index + 1];
                        var clickB = pixels[index + 2];
                        self.floodFill(mouseX, mouseY, [clickR, clickG, clickB], selectedColor);
                    } catch (fallbackError) {
                        console.error("Fallback fill error:", fallbackError);
                    }
                }
                
                // Reset cursor
                cursor(ARROW);
                
                // Record action for undo/redo
                if (helpers && helpers.recordAction) {
                    helpers.recordAction();
                }
                
                // Invalidate magnifier snapshot
                if (typeof invalidateMagnifierSnapshot === 'function') {
                    invalidateMagnifierSnapshot();
                }
            }, 10);
        }
    };
    
    // Draw method 
    this.draw = function() {
        // No continuous drawing required
        // The fill happens on mousePressed
    };
    
    // Populate options method
    this.populateOptions = function() {
        // Clear previous options
        select(".options").html(`
            <div class="options-header">
                <div class="options-title">
                    <i class="fas fa-fill-drip"></i>
                    Fill Bucket Options
                </div>
            </div>
            
            <div class="controls-section">
                <div class="control-group">
                    <label for="fillOpacity"><i class="fas fa-adjust"></i> Fill Opacity</label>
                    <input type="range" id="fillOpacity" name="fillOpacity" min="10" max="100" value="${currentOpacity || 100}" class="slider">
                    <span id="fillOpacityValue">${currentOpacity || 100}%</span>
                </div>
                
                <div class="fill-options">
                    <div class="fill-mode-group">
                        <label><i class="fas fa-info-circle"></i> Fill Mode</label>
                        <div class="fill-mode-buttons">
                            <button id="smartFillBtn" class="fill-mode-btn" title="Smart fill - detects large areas">
                                <i class="fas fa-magic"></i>
                                Smart Fill
                            </button>
                            <button id="precisionFillBtn" class="fill-mode-btn active" title="Precision fill - flood fill algorithm">
                                <i class="fas fa-crosshairs"></i>
                                Precision Fill
                            </button>
                        </div>
                    </div>
                </div>
                
                <div class="fill-instructions">
                    <p><i class="fas fa-mouse-pointer"></i> Click anywhere on the canvas to fill with selected color</p>
                    <p><i class="fas fa-palette"></i> Choose color from palette below</p>
                </div>
            </div>
            
            <div class="action-buttons">
                <button id="fillEntireCanvas" class="btn btn-warning">
                    <i class="fas fa-fill"></i>
                    Fill Entire Canvas
                </button>
                <button id="clearCanvas" class="btn btn-danger">
                    <i class="fas fa-eraser"></i>
                    Clear Canvas
                </button>
                <button id="saveImage" class="btn btn-primary">
                    <i class="fas fa-download"></i>
                    Save Image
                </button>
            </div>
            
            <div class="colourPalette" id="colourPalette">
                <!-- Color swatches will be dynamically added -->
            </div>
        `);
        
        // Re-initialize color palette
        if (colourP && colourP.loadColours) {
            colourP.loadColours();
        }
        
        // Set up opacity control
        var opacitySlider = select('#fillOpacity');
        var opacityValue = select('#fillOpacityValue');
        
        if (opacitySlider && opacityValue) {
            opacitySlider.input(function() {
                currentOpacity = parseInt(this.value());
                opacityValue.html(currentOpacity + '%');
            });
        }
        
        // Set up fill mode buttons
        var smartFillBtn = select('#smartFillBtn');
        var precisionFillBtn = select('#precisionFillBtn');
        
        if (smartFillBtn && precisionFillBtn) {
            smartFillBtn.mouseClicked(function() {
                smartFillBtn.addClass('active');
                precisionFillBtn.removeClass('active');
                self.fillMode = 'smart';
            });
            
            precisionFillBtn.mouseClicked(function() {
                precisionFillBtn.addClass('active');
                smartFillBtn.removeClass('active');
                self.fillMode = 'precision';
            });
        }
        
        // Set precision fill as default and update UI
        this.fillMode = 'precision';
        if (precisionFillBtn && smartFillBtn) {
            precisionFillBtn.addClass('active');
            smartFillBtn.removeClass('active');
        }
        
        // Set up action buttons
        var fillEntireBtn = select('#fillEntireCanvas');
        var clearBtn = select('#clearCanvas');
        var saveBtn = select('#saveImage');
        
        if (fillEntireBtn) {
            fillEntireBtn.mouseClicked(function() {
                if (colourP && colourP.selectedColour) {
                    self.fillCanvas(colourP.selectedColour);
                    if (helpers && helpers.recordAction) {
                        helpers.recordAction();
                    }
                    if (typeof invalidateMagnifierSnapshot === 'function') {
                        invalidateMagnifierSnapshot();
                    }
                }
            });
        }
        
        if (clearBtn) {
            clearBtn.mouseClicked(function() {
                background(255);
                if (helpers && helpers.recordAction) {
                    helpers.recordAction();
                }
                if (typeof invalidateMagnifierSnapshot === 'function') {
                    invalidateMagnifierSnapshot();
                }
            });
        }
        
        if (saveBtn) {
            saveBtn.mouseClicked(function() {
                if (helpers && helpers.saveImage) {
                    helpers.saveImage();
                }
            });
        }
    };
    
    // Unselect tool method
    this.unselectTool = function() {
        // Reset cursor when tool is unselected
        cursor(ARROW);
        
        // Restore original options
        if (typeof initializeUIControls === 'function') {
            // Restore default options panel content
            select(".options").html(`
                <div class="options-header">
                    <div class="options-title">
                        <i class="fas fa-sliders-h"></i>
                        Controls
                    </div>
                </div>
                
                <div class="controls-section">
                    <div class="control-group">
                        <label for="brushSize"><i class="fas fa-paint-brush"></i> Brush Size</label>
                        <input type="range" id="brushSize" name="brushSize" min="1" max="50" value="${currentBrushSize || 5}" class="slider">
                        <span id="brushSizeValue">${currentBrushSize || 5}</span>
                    </div>
                    
                    <div class="control-group">
                        <label for="opacity"><i class="fas fa-adjust"></i> Opacity</label>
                        <input type="range" id="opacity" name="opacity" min="10" max="100" value="${currentOpacity || 100}" class="slider">
                        <span id="opacityValue">${currentOpacity || 100}%</span>
                    </div>
                </div>
                
                <div class="action-buttons">
                    <button id="clearCanvas" class="btn btn-warning">
                        <i class="fas fa-eraser"></i>
                        Clear Canvas
                    </button>
                    <button id="saveImage" class="btn btn-primary">
                        <i class="fas fa-download"></i>
                        Save Image
                    </button>
                </div>
                
                <div class="colourPalette" id="colourPalette">
                    <!-- Color swatches will be dynamically added -->
                </div>
            `);
            
            // Re-initialize controls
            setTimeout(initializeUIControls, 100);
            
            // Re-load color palette
            if (colourP && colourP.loadColours) {
                setTimeout(function() {
                    colourP.loadColours();
                }, 150);
            }
        }
    };
    
    // Initialize fill mode 
    this.fillMode = 'precision';
}
