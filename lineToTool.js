function LineToTool(){
	this.icon = "assets/lineTo.jpg";
	this.name = "LineTo";

	var startMouseX = -1;
	var startMouseY = -1;
	var drawing = false;

	var self = this;

	this.draw = function(){
		if(mouseIsPressed){
			if(startMouseX == -1){
				startMouseX = mouseX;
				startMouseY = mouseY;
				drawing = true;
				loadPixels();
			}
			else{
				//restore the previous state
				updatePixels();
				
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
				
				//draw the preview line
				line(startMouseX, startMouseY, mouseX, mouseY);
				
				pop();
			}
		}
		else if(drawing){
			//finalize the line when mouse is released
			loadPixels();
			drawing = false;
			startMouseX = -1;
			startMouseY = -1;
		}
	};

	//reset function for clearing tool state
	this.reset = function() {
		startMouseX = -1;
		startMouseY = -1;
		drawing = false;
	};

	//unselect tool function
	this.unselectTool = function() {
		if (drawing) {
			//finalize any ongoing drawing
			loadPixels();
		}
		this.reset();
	};

	//populate options
	this.populateOptions = function() {
		//Line tool uses global brush size and opacity controls
		//Could add line-specific options like line style, arrow heads, etc.
	};
}