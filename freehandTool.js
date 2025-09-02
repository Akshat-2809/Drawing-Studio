function FreehandTool(){
	this.icon = "assets/freehand.jpg";
	this.name = "freehand";

	var previousMouseX = -1;
	var previousMouseY = -1;

	var self = this;

	this.draw = function(){
		//if the mouse is pressed
		if(mouseIsPressed){
			//apply current brush size and opacity
			push();
			
			//apply brush size
			if (typeof currentBrushSize !== 'undefined') {
				strokeWeight(currentBrushSize);
			} else {
				strokeWeight(5); // default
			}
			
			//apply opacity and color
			if (typeof currentOpacity !== 'undefined' && colourP && colourP.selectedColour) {
				var currentColor = color(colourP.selectedColour);
				currentColor.setAlpha((currentOpacity / 100) * 255);
				stroke(currentColor);
				fill(currentColor);
			} else if (colourP && colourP.selectedColour) {
				stroke(colourP.selectedColour);
				fill(colourP.selectedColour);
			}

			//check if they previousX and Y are -1. set them to the current
			//mouse X and Y if they are.
			if (previousMouseX == -1){
				previousMouseX = mouseX;
				previousMouseY = mouseY;
			}
			//if we already have values for previousX and Y we can draw a line from 
			//there to the current mouse location
			else{
				line(previousMouseX, previousMouseY, mouseX, mouseY);
				previousMouseX = mouseX;
				previousMouseY = mouseY;
			}
			
			pop();
		}
		//if the user has released the mouse we want to set the previousMouse values 
		//back to -1.
		//try and comment out these lines and see what happens!
		else{
			previousMouseX = -1;
			previousMouseY = -1;
		}
	};

	//reset function for clearing tool state
	this.reset = function() {
		previousMouseX = -1;
		previousMouseY = -1;
	};

	//unselect tool function
	this.unselectTool = function() {
		this.reset();
	};

	//populate options - could add brush-specific options here
	this.populateOptions = function() {
		//For now, freehand tool uses global brush size and opacity controls
		//Could add tool-specific options here in the future
	};
}