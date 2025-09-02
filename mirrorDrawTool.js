function mirrorDrawTool() {
	this.name = "mirrorDraw";
	this.icon = "assets/mirrorDraw.jpg";

	//which axis is being mirrored (x or y) x is default
	this.axis = "x";
	//line of symmetry is halfway across the screen
	this.lineOfSymmetry = width / 2;

	//this changes in the p5.dom click handler. So storing it as
	//a variable self now means we can still access this in the handler
	var self = this;

	//where was the mouse on the last time draw was called.
	//set it to -1 to begin with
	var previousMouseX = -1;
	var previousMouseY = -1;

	//mouse coordinates for the other side of the Line of symmetry.
	var previousOppositeMouseX = -1;
	var previousOppositeMouseY = -1;

	this.draw = function() {
		//display the last save state of pixels
		updatePixels();

		//do the drawing if the mouse is pressed
		if (mouseIsPressed) {
			//apply current brush settings
			push();
			
			//get current settings from global variables
			if (typeof currentBrushSize !== 'undefined') {
				strokeWeight(currentBrushSize);
			}
			
			//apply opacity if available
			if (typeof currentOpacity !== 'undefined' && colourP) {
				var currentColor = color(colourP.selectedColour);
				currentColor.setAlpha((currentOpacity / 100) * 255);
				stroke(currentColor);
			}

			//if the previous values are -1 set them to the current mouse location
			//and mirrored positions
			if (previousMouseX == -1) {
				previousMouseX = mouseX;
				previousMouseY = mouseY;
				previousOppositeMouseX = this.calculateOpposite(mouseX, "x");
				previousOppositeMouseY = this.calculateOpposite(mouseY, "y");
			}

			//if there are values in the previous locations
			//draw a line between them and the current positions
			else {
				line(previousMouseX, previousMouseY, mouseX, mouseY);
				previousMouseX = mouseX;
				previousMouseY = mouseY;

				//these are for the mirrored drawing the other side of the
				//line of symmetry
				var oX = this.calculateOpposite(mouseX, "x");
				var oY = this.calculateOpposite(mouseY, "y");
				line(previousOppositeMouseX, previousOppositeMouseY, oX, oY);
				previousOppositeMouseX = oX;
				previousOppositeMouseY = oY;
			}
			
			pop();
		}
		//if the mouse isn't pressed reset the previous values to -1
		else {
			previousMouseX = -1;
			previousMouseY = -1;

			previousOppositeMouseX = -1;
			previousOppositeMouseY = -1;
		}

		
		loadPixels();

		//push the drawing state so that we can set the stroke weight and colour
		push();
		strokeWeight(2);
		stroke(255, 0, 0, 150); // Semi-transparent red
		//draw the line of symmetry
		if (this.axis == "x") {
			line(width / 2, 0, width / 2, height);
		} else {
			line(0, height / 2, width, height / 2);
		}
		//return to the original stroke
		pop();
	};

	/*calculate an opposite coordinate the other side of the
	 *symmetry line.
	 *@param n number: location for either x or y coordinate
	 *@param a [x,y]: the axis of the coordinate (y or y)
	 *@return number: the opposite coordinate
	 */
	this.calculateOpposite = function(n, a) {
		//if the axis isn't the one being mirrored return the same
		//value
		if (a != this.axis) {
			return n;
		}

		//if n is less than the line of symmetry return a coorindate
		//that is far greater than the line of symmetry by the distance from
		//n to that line.
		if (n < this.lineOfSymmetry) {
			return this.lineOfSymmetry + (this.lineOfSymmetry - n);
		}

		//otherwise a coordinate that is smaller than the line of symmetry
		//by the distance between it and n.
		else {
			return this.lineOfSymmetry - (n - this.lineOfSymmetry);
		}
	};

	//reset function for clearing tool state
	this.reset = function() {
		previousMouseX = -1;
		previousMouseY = -1;
		previousOppositeMouseX = -1;
		previousOppositeMouseY = -1;
	};

	//when the tool is deselected update the pixels to just show the drawing and
	//hide the line of symmetry. Also clear options
	this.unselectTool = function() {
		updatePixels();
		this.reset();
		//clear options
		var optionsDiv = select(".options .mirror-options");
		if (optionsDiv) {
			optionsDiv.remove();
		}
	};

	//adds a button and click handler to the options area. When clicked
	//toggle the line of symmetry between horizontal to vertical
	this.populateOptions = function() {
		//clear any existing mirror options
		var existingOptions = select(".options .mirror-options");
		if (existingOptions) {
			existingOptions.remove();
		}

		//create options container
		var optionsContainer = createDiv();
		optionsContainer.class('mirror-options');
		optionsContainer.style('display', 'flex');
		optionsContainer.style('gap', '10px');
		optionsContainer.style('align-items', 'center');
		optionsContainer.style('margin-top', '10px');
		optionsContainer.style('padding', '10px');
		optionsContainer.style('background', '#f7fafc');
		optionsContainer.style('border-radius', '8px');
		
		//add label
		var label = createP('Mirror Direction:');
		label.style('margin', '0');
		label.style('font-weight', '600');
		label.style('color', '#2d3748');
		optionsContainer.child(label);

		//create direction button
		var directionButton = createButton(this.axis == "x" ? 'Make Horizontal' : 'Make Vertical');
		directionButton.id('directionButton');
		directionButton.class('btn btn-primary');
		directionButton.style('font-size', '0.8rem');
		directionButton.style('padding', '8px 16px');
		optionsContainer.child(directionButton);

		//add to options area
		select(".options").child(optionsContainer);

		//click handler
		directionButton.mouseClicked(function() {
			if (self.axis == "x") {
				self.axis = "y";
				self.lineOfSymmetry = height / 2;
				directionButton.html('Make Vertical');
			} else {
				self.axis = "x";
				self.lineOfSymmetry = width / 2;
				directionButton.html('Make Horizontal');
			}
		});
	};
}