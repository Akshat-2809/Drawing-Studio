//Displays and handles the colour palette.
function ColourPalette() {
	//a list of web colour strings
	this.colours = ["black", "silver", "gray", "white", "maroon", "red", "purple",
		"orange", "pink", "fuchsia", "green", "lime", "olive", "yellow", "navy",
		"blue", "teal", "aqua", "#8B4513", "#FF6347", "#4682B4", "#9ACD32", 
		"#FF1493", "#00CED1", "#FFD700", "#DC143C", "#32CD32", "#FF69B4"
	];
	//make the start colour be black
	this.selectedColour = "black";

	var self = this;

	var colourClick = function() {
		//remove the old border from all swatches
		var allSwatches = selectAll(".colourSwatches");
		for (var i = 0; i < allSwatches.length; i++) {
			allSwatches[i].removeClass("selected");
			allSwatches[i].style("border", "3px solid transparent");
		}

		//get the new colour from the id of the clicked element
		var c = this.id().split("Swatch")[0];
		
		// Convert the safe ID back to the actual color value
		var actualColor = self.getColorFromSafeId(c);

		//set the selected colour and fill and stroke
		self.selectedColour = actualColor;
		fill(actualColor);
		stroke(actualColor);

		//add selected class and border to the clicked swatch
		this.addClass("selected");
		this.style("border", "3px solid #667eea");
		this.style("box-shadow", "0 0 0 3px rgba(102, 126, 234, 0.3)");
	}

	// Helper function to create safe IDs from color values
	this.createSafeId = function(color) {
		
		return color.replace("#", "hex").replace(/[^a-zA-Z0-9]/g, "");
	};

	// Helper function to get actual color from safe ID
	this.getColorFromSafeId = function(safeId) {
		for (var i = 0; i < this.colours.length; i++) {
			if (this.createSafeId(this.colours[i]) === safeId) {
				return this.colours[i];
			}
		}
		return safeId; // fallback
	};

	//load in the colours
	this.loadColours = function() {
		//set the fill and stroke properties to be black at the start of the programme
		//running
		fill(this.colours[0]);
		stroke(this.colours[0]);

		//for each colour create a new div in the html for the colourSwatches
		for (var i = 0; i < this.colours.length; i++) {
			var safeColorId = this.createSafeId(this.colours[i]);
			var colourID = safeColorId + "Swatch";

			//using p5.dom add the swatch to the palette and set its background colour
			//to be the colour value.
			var colourSwatch = createDiv();
			colourSwatch.class('colourSwatches');
			colourSwatch.id(colourID);

			select(".colourPalette").child(colourSwatch);
			select("#" + colourID).style("background-color", this.colours[i]);
			colourSwatch.mouseClicked(colourClick);
		}

		//set the first swatch as selected by default
		var firstSwatch = select(".colourSwatches");
		if (firstSwatch) {
			firstSwatch.addClass("selected");
			firstSwatch.style("border", "3px solid #667eea");
			firstSwatch.style("box-shadow", "0 0 0 3px rgba(102, 126, 234, 0.3)");
		}
	};
	
	//call the loadColours function now it is declared
	this.loadColours();

	//method to get current selected color with opacity
	this.getCurrentColor = function() {
		return this.selectedColour;
	};

	//method to set color programmatically
	this.setColor = function(colorValue) {
		this.selectedColour = colorValue;
		fill(colorValue);
		stroke(colorValue);
		
		//update visual selection
		var allSwatches = selectAll(".colourSwatches");
		for (var i = 0; i < allSwatches.length; i++) {
			allSwatches[i].removeClass("selected");
			allSwatches[i].style("border", "3px solid transparent");
		}
		
		var safeColorId = this.createSafeId(colorValue);
		var targetSwatch = select("#" + safeColorId + "Swatch");
		if (targetSwatch) {
			targetSwatch.addClass("selected");
			targetSwatch.style("border", "3px solid #667eea");
			targetSwatch.style("box-shadow", "0 0 0 3px rgba(102, 126, 234, 0.3)");
		}
	};
}