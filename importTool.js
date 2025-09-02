// Import Tool 
function ImportTool() {
    this.name = "importTool";
    this.icon = "assets/import.jpg";
    
    // Current imported images array
    this.importedImages = [];
    this.selectedImage = null;
    this.isDragging = false;
    this.isResizing = false;
    this.dragOffset = { x: 0, y: 0 };
    this.resizeHandle = null;
    
    // File input element
    this.fileInput = null;
    
    // Initialize the tool
    this.init = function() {
        console.log("Initializing ImportTool...");
        let self = this;
        
        let htmlInput = document.createElement('input');
        htmlInput.type = 'file';
        htmlInput.accept = 'image/*';
        htmlInput.style.display = 'none';
        document.body.appendChild(htmlInput);
        
        htmlInput.addEventListener('change', function(e) {
            console.log("🔥 HTML file input change event triggered!");
            let file = e.target.files[0];
            console.log("Selected file via HTML input:", file);
            if (file) {
                self.handleFile(file);
            }
        });
        
        // Store both inputs
        this.htmlFileInput = htmlInput;
        
        
        try {
            this.fileInput = createFileInput(function(file) {
                console.log("🔥 P5.js file input callback triggered!");
                console.log("File object:", file);
                if (file) {
                    self.handleFile(file);
                }
            });
            this.fileInput.hide();
            this.fileInput.attribute('accept', 'image/*');
            console.log("P5.js file input created successfully");
        } catch (error) {
            console.error("Error creating p5.js file input:", error);
        }
        
        console.log("ImportTool initialized successfully");
    };
    
    // Handle file selection
    this.handleFile = function(file) {
        console.log("🔥 handleFile called!");
        console.log("File parameter:", file);
        console.log("File type check:", file && file.type);
        console.log("Is image?", file && file.type && file.type.startsWith('image/'));
        
        let self = this;
        
        if (file && file.type && file.type.startsWith('image/')) {
            console.log("✅ Valid image file detected, processing:", file.name);
            self.loadImageFromFile(file);
        } else {
            console.log("❌ File is not an image or is invalid");
            console.log("File details:", {
                exists: !!file,
                type: file ? file.type : "undefined",
                name: file ? file.name : "undefined"
            });
        }
    };
    
    // Load image from file
    this.loadImageFromFile = function(file) {
        console.log("Loading image from file:", file.name, "Type:", file.type, "Size:", file.size);
        let reader = new FileReader();
        let self = this;
        
        reader.onload = function(e) {
            console.log("File read successfully, data URL length:", e.target.result.length);
            
            // Use p5.js loadImage function
            loadImage(e.target.result, 
                function(img) {
                    console.log("✅ p5.js image loaded successfully!", "Dimensions:", img.width + "x" + img.height);
                    
                    // Create image object with manipulation properties
                    let importedImg = {
                        image: img,
                        x: 50,
                        y: 50,
                        width: Math.min(img.width, 200), // Smaller initial size for testing
                        height: Math.min(img.height, 200),
                        originalWidth: img.width,
                        originalHeight: img.height,
                        aspectRatio: img.width / img.height,
                        id: 'img_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
                        selected: true // Auto-select newly imported image
                    };
                    
                    // Maintain aspect ratio
                    if (importedImg.width > 200) {
                        importedImg.width = 200;
                        importedImg.height = importedImg.width / importedImg.aspectRatio;
                    }
                    if (importedImg.height > 200) {
                        importedImg.height = 200;
                        importedImg.width = importedImg.height * importedImg.aspectRatio;
                    }
                    
                    // Deselect other images
                    for (let existingImg of self.importedImages) {
                        existingImg.selected = false;
                    }
                    
                    self.importedImages.push(importedImg);
                    self.selectedImage = importedImg;
                    
                    console.log("✅ Image added to importedImages array. Total images:", self.importedImages.length);
                    console.log("Image details:", {
                        x: importedImg.x, 
                        y: importedImg.y, 
                        width: importedImg.width, 
                        height: importedImg.height
                    });
                    
                    // Force canvas to redraw
                    if (typeof redraw === 'function') {
                        redraw();
                    }
                    
                    
                    setTimeout(function() {
                        console.log("Forcing background redraw...");
                        if (typeof background === 'function') {
                            
                        }
                    }, 100);
                }, 
                function(error) {
                    console.error("❌ Failed to load image with p5.js loadImage:", error);
                }
            );
        };
        
        reader.onerror = function(error) {
            console.error("❌ Error reading file:", error);
        };
        
        reader.readAsDataURL(file);
    };
    
    // Redraw canvas with all imported images
    this.redrawCanvas = function() {
        
    };
    
    // Draw method called in main draw loop
    this.draw = function() {
        
        if (this.importedImages.length > 0) {
            console.log("ImportTool.draw() called with", this.importedImages.length, "images");
        }
        
        // Draw all imported images
        for (let i = 0; i < this.importedImages.length; i++) {
            let img = this.importedImages[i];
            
            push();
            
            // Draw the image
            if (img.image) {
                try {
                    console.log("Drawing image at", img.x, img.y, img.width, img.height);
                    image(img.image, img.x, img.y, img.width, img.height);
                    
                    // Draw a red border around the image for debugging
                    stroke(255, 0, 0);
                    strokeWeight(2);
                    noFill();
                    rect(img.x, img.y, img.width, img.height);
                    
                } catch(e) {
                    console.error("Error drawing image:", e);
                }
            } else {
                console.warn("Image object is null for imported image", i);
            }
            
            // Draw selection border and resize handles 
            if (img.selected) {
                this.drawSelectionBorder(img);
                this.drawResizeHandles(img);
            }
            
            pop();
        }
    };
    
    // Draw selection border
    this.drawSelectionBorder = function(img) {
        push();
        stroke(100, 150, 255);
        strokeWeight(2);
        noFill();
        rect(img.x - 2, img.y - 2, img.width + 4, img.height + 4);
        pop();
    };
    
    // Draw resize handles
    this.drawResizeHandles = function(img) {
        push();
        fill(100, 150, 255);
        stroke(255);
        strokeWeight(1);
        
        let handleSize = 8;
        
        // Corner handles
        rect(img.x - handleSize/2, img.y - handleSize/2, handleSize, handleSize); // Top-left
        rect(img.x + img.width - handleSize/2, img.y - handleSize/2, handleSize, handleSize); // Top-right
        rect(img.x - handleSize/2, img.y + img.height - handleSize/2, handleSize, handleSize); // Bottom-left
        rect(img.x + img.width - handleSize/2, img.y + img.height - handleSize/2, handleSize, handleSize); // Bottom-right
        
        // Edge handles
        rect(img.x + img.width/2 - handleSize/2, img.y - handleSize/2, handleSize, handleSize); // Top
        rect(img.x + img.width/2 - handleSize/2, img.y + img.height - handleSize/2, handleSize, handleSize); // Bottom
        rect(img.x - handleSize/2, img.y + img.height/2 - handleSize/2, handleSize, handleSize); // Left
        rect(img.x + img.width - handleSize/2, img.y + img.height/2 - handleSize/2, handleSize, handleSize); // Right
        
        pop();
    };
    
    // Check which resize handle is being clicked
    this.getResizeHandle = function(img, x, y) {
        let handleSize = 8;
        let handles = [
            { name: 'nw', x: img.x, y: img.y }, // Top-left
            { name: 'ne', x: img.x + img.width, y: img.y }, // Top-right
            { name: 'sw', x: img.x, y: img.y + img.height }, // Bottom-left
            { name: 'se', x: img.x + img.width, y: img.y + img.height }, // Bottom-right
            { name: 'n', x: img.x + img.width/2, y: img.y }, // Top
            { name: 's', x: img.x + img.width/2, y: img.y + img.height }, // Bottom
            { name: 'w', x: img.x, y: img.y + img.height/2 }, // Left
            { name: 'e', x: img.x + img.width, y: img.y + img.height/2 } // Right
        ];
        
        for (let handle of handles) {
            if (x >= handle.x - handleSize/2 && x <= handle.x + handleSize/2 &&
                y >= handle.y - handleSize/2 && y <= handle.y + handleSize/2) {
                return handle.name;
            }
        }
        return null;
    };
    
    // Check if point is inside image
    this.isPointInImage = function(img, x, y) {
        return x >= img.x && x <= img.x + img.width &&
               y >= img.y && y <= img.y + img.height;
    };
    
    // Mouse pressed handler
    this.mousePressed = function() {
        if (mouseX < 0 || mouseX > width || mouseY < 0 || mouseY > height) return;
        
        // Check if clicking on any image 
        let clickedImage = null;
        for (let i = this.importedImages.length - 1; i >= 0; i--) {
            let img = this.importedImages[i];
            
            // Check resize handles first
            if (img.selected) {
                let handle = this.getResizeHandle(img, mouseX, mouseY);
                if (handle) {
                    this.isResizing = true;
                    this.resizeHandle = handle;
                    this.selectedImage = img;
                    return;
                }
            }
            
            // Check if clicking inside image
            if (this.isPointInImage(img, mouseX, mouseY)) {
                clickedImage = img;
                break;
            }
        }
        
        // Deselect all images first
        for (let img of this.importedImages) {
            img.selected = false;
        }
        
        // Select clicked image and start dragging
        if (clickedImage) {
            clickedImage.selected = true;
            this.selectedImage = clickedImage;
            this.isDragging = true;
            this.dragOffset.x = mouseX - clickedImage.x;
            this.dragOffset.y = mouseY - clickedImage.y;
            
            // Move selected image to front
            let index = this.importedImages.indexOf(clickedImage);
            this.importedImages.splice(index, 1);
            this.importedImages.push(clickedImage);
        } else {
            this.selectedImage = null;
        }
    };
    
    // Mouse dragged handler
    this.mouseDragged = function() {
        if (this.selectedImage) {
            if (this.isResizing && this.resizeHandle) {
                this.handleResize();
            } else if (this.isDragging) {
                // Update image position
                this.selectedImage.x = mouseX - this.dragOffset.x;
                this.selectedImage.y = mouseY - this.dragOffset.y;
                
                // Keep image within canvas bounds
                this.selectedImage.x = Math.max(0, Math.min(this.selectedImage.x, width - this.selectedImage.width));
                this.selectedImage.y = Math.max(0, Math.min(this.selectedImage.y, height - this.selectedImage.height));
            }
        }
    };
    
    // Handle resizing
    this.handleResize = function() {
        let img = this.selectedImage;
        let startX = img.x;
        let startY = img.y;
        let startWidth = img.width;
        let startHeight = img.height;
        
        let deltaX = mouseX - pmouseX;
        let deltaY = mouseY - pmouseY;
        
        switch (this.resizeHandle) {
            case 'nw': // Top-left
                img.x += deltaX;
                img.y += deltaY;
                img.width -= deltaX;
                img.height -= deltaY;
                break;
            case 'ne': // Top-right
                img.y += deltaY;
                img.width += deltaX;
                img.height -= deltaY;
                break;
            case 'sw': // Bottom-left
                img.x += deltaX;
                img.width -= deltaX;
                img.height += deltaY;
                break;
            case 'se': // Bottom-right
                img.width += deltaX;
                img.height += deltaY;
                break;
            case 'n': // Top
                img.y += deltaY;
                img.height -= deltaY;
                break;
            case 's': // Bottom
                img.height += deltaY;
                break;
            case 'w': // Left
                img.x += deltaX;
                img.width -= deltaX;
                break;
            case 'e': // Right
                img.width += deltaX;
                break;
        }
        
        // Maintain minimum size
        let minSize = 20;
        if (img.width < minSize) {
            img.width = minSize;
            img.x = startX + startWidth - minSize;
        }
        if (img.height < minSize) {
            img.height = minSize;
            img.y = startY + startHeight - minSize;
        }
        
        // Keep within canvas bounds
        if (img.x < 0) {
            img.width += img.x;
            img.x = 0;
        }
        if (img.y < 0) {
            img.height += img.y;
            img.y = 0;
        }
        if (img.x + img.width > width) {
            img.width = width - img.x;
        }
        if (img.y + img.height > height) {
            img.height = height - img.y;
        }
    };
    
    // Mouse released handler
    this.mouseReleased = function() {
        this.isDragging = false;
        this.isResizing = false;
        this.resizeHandle = null;
    };
    
    // Populate options area with import controls
    this.populateOptions = function() {
        console.log("Populating import tool options...");
        let optionsContainer = select(".options");
        let self = this;
        
        if (optionsContainer) {
            // Add import controls section
            let importSection = createDiv();
            importSection.class('import-controls-section');
            
            let importTitle = createP('Image Import');
            importTitle.class('import-section-title');
            importSection.child(importTitle);
            
            // Import button
            let importBtn = createButton('Import Images');
            importBtn.class('btn btn-primary import-btn');
            importBtn.mousePressed(function() {
                console.log("Import button clicked, triggering file input...");
                
                // Try HTML file input first
                if (self.htmlFileInput) {
                    console.log("Using HTML file input...");
                    self.htmlFileInput.click();
                } else if (self.fileInput && self.fileInput.elt) {
                    console.log("Using P5.js file input...");
                    self.fileInput.elt.click();
                } else {
                    console.error("❌ No file input available!");
                }
            });
            importSection.child(importBtn);
            
            // Delete selected button
            let deleteBtn = createButton('Delete Selected');
            deleteBtn.class('btn btn-warning import-btn');
            deleteBtn.mousePressed(function() {
                console.log("Delete selected button clicked");
                self.deleteSelected();
            });
            importSection.child(deleteBtn);
            
            // Clear all button
            let clearBtn = createButton('Clear All Images');
            clearBtn.class('btn btn-danger import-btn');
            clearBtn.mousePressed(function() {
                console.log("Clear all button clicked");
                self.clearAllImages();
            });
            importSection.child(clearBtn);
            
            optionsContainer.child(importSection);
            console.log("Import controls added to options panel");
        }
    };
    
    // Delete selected image
    this.deleteSelected = function() {
        if (this.selectedImage) {
            let index = this.importedImages.indexOf(this.selectedImage);
            if (index > -1) {
                this.importedImages.splice(index, 1);
                this.selectedImage = null;
            }
        }
    };
    
    // Clear all imported images
    this.clearAllImages = function() {
        this.importedImages = [];
        this.selectedImage = null;
    };
    
    // Clean up when tool is unselected
    this.unselectTool = function() {
        // Remove import controls from options
        let importSection = select('.import-controls-section');
        if (importSection) {
            importSection.remove();
        }
        
        // Deselect all images
        for (let img of this.importedImages) {
            img.selected = false;
        }
        this.selectedImage = null;
    };
    
    // Initialize the tool when created
    this.init();
}