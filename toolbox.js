//container object for storing the tools. Functions to add new tools and select a tool
function Toolbox() {
	var self = this;

	this.tools = [];
	this.selectedTool = null;

	var toolbarItemClick = function() {
		//remove any existing borders and selected classes
		var items = selectAll(".sideBarItem");
		for (var i = 0; i < items.length; i++) {
			items[i].style('border', '2px solid transparent');
			items[i].removeClass('selected');
			
			// Reset text color for unselected items
			var toolLabel = items[i].elt.querySelector('span');
			if (toolLabel) {
				toolLabel.style.color = '#2d3748';
			}
		}

		var toolName = this.id().split("sideBarItem")[0];
		self.selectTool(toolName);

		//call loadPixels to make sure most recent changes are saved to pixel array
		loadPixels();
	}

	//add a new tool icon to the html page
	var addToolIcon = function(icon, name) {
		var toolsContainer = select('.tools-container');
		if (!toolsContainer) {
			console.error("Tools container not found");
			return;
		}

		//create tool item container
		var sideBarItem = createDiv();
		sideBarItem.class('sideBarItem');
		sideBarItem.id(name + "sideBarItem");
		
		//create image element
		var img = createImg(icon, name + " tool");
		img.style('width', '32px');
		img.style('height', '32px');
		img.style('border-radius', '6px');
		img.style('margin-right', '10px');
		
		//create tool name label
		var toolLabel = createSpan(name.charAt(0).toUpperCase() + name.slice(1));
		toolLabel.style('font-weight', '500');
		toolLabel.style('color', '#2d3748');
		toolLabel.style('font-size', '0.9rem');
		
		//add elements to container
		sideBarItem.child(img);
		sideBarItem.child(toolLabel);
		toolsContainer.child(sideBarItem);
		
		//add click handler
		sideBarItem.mouseClicked(toolbarItemClick);
	};

	//add a tool to the tools array
	this.addTool = function(tool) {
		//check that the object tool has an icon and a name
		if (!tool.hasOwnProperty("icon") || !tool.hasOwnProperty("name")) {
			console.error("Make sure your tool has both a name and an icon");
			alert("make sure your tool has both a name and an icon");
			return;
		}
		
		this.tools.push(tool);
		addToolIcon(tool.icon, tool.name);
		
		//if no tool is selected (ie. none have been added so far)
		//make this tool the selected one.
		if (this.selectedTool == null) {
			this.selectTool(tool.name);
		}
	};

	this.selectTool = function(toolName) {
		//search through the tools for one that's name matches toolName
		for (var i = 0; i < this.tools.length; i++) {
			if (this.tools[i].name == toolName) {
				//if the tool has an unselectTool method run it.
				if (this.selectedTool != null && this.selectedTool.hasOwnProperty("unselectTool")) {
					this.selectedTool.unselectTool();
				}
				
				//select the tool and highlight it on the toolbar
				this.selectedTool = this.tools[i];
				
				//update visual selection
				var toolElement = select("#" + toolName + "sideBarItem");
				if (toolElement) {
					toolElement.style("border", "2px solid #667eea");
					toolElement.addClass('selected');
					
					//update tool label color for selected state
					var toolLabel = toolElement.elt.querySelector('span');
					if (toolLabel) {
						toolLabel.style.color = '#667eea';
					}
				}

				
				if (this.selectedTool.hasOwnProperty("populateOptions")) {
					this.selectedTool.populateOptions();
				}
				
				
				if (this.selectedTool.hasOwnProperty("selectTool")) {
					this.selectedTool.selectTool();
				}
				
				// Special handling for magnifier tool - trigger scroll to controls
				if (this.selectedTool.name === "magnifierTool" && this.selectedTool.hasOwnProperty("onToolSelected")) {
					this.selectedTool.onToolSelected();
				}
				
				//log tool selection for debugging
				console.log("Selected tool:", toolName);
				
				// Close mobile sidebar after tool selection
				if (window.innerWidth <= 768) {
					var sidebar = document.getElementById('sidebar');
					var overlay = document.getElementById('sidebarOverlay');
					var toggleIcon = document.querySelector('#sidebarToggle i');
					
					if (sidebar) {
						sidebar.classList.remove('open');
					}
					if (overlay) {
						overlay.classList.remove('active');
					}
					if (toggleIcon) {
						toggleIcon.className = 'fas fa-bars';
					}
				}
				
				break;
			}
		}
	};

	//method to get current selected tool
	this.getSelectedTool = function() {
		return this.selectedTool;
	};

	//method to get all tools
	this.getAllTools = function() {
		return this.tools;
	};

	//method to remove a tool
	this.removeTool = function(toolName) {
		for (var i = 0; i < this.tools.length; i++) {
			if (this.tools[i].name == toolName) {
				//remove from array
				this.tools.splice(i, 1);
				
				//remove from UI
				var toolElement = select("#" + toolName + "sideBarItem");
				if (toolElement) {
					toolElement.remove();
				}
				
				//if this was the selected tool, select the first available tool
				if (this.selectedTool && this.selectedTool.name == toolName) {
					this.selectedTool = null;
					if (this.tools.length > 0) {
						this.selectTool(this.tools[0].name);
					}
				}
				break;
			}
		}
	};

	//cleanup method
	this.cleanup = function() {
		//unselect current tool
		if (this.selectedTool && this.selectedTool.hasOwnProperty("unselectTool")) {
			this.selectedTool.unselectTool();
		}
		
		//remove all tool elements
		var toolElements = selectAll(".sideBarItem");
		for (var i = 0; i < toolElements.length; i++) {
			toolElements[i].remove();
		}
		
		//clear arrays
		this.tools = [];
		this.selectedTool = null;
	};
}