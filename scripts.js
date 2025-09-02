var map = L.map("map").setView([17.970927, 83.533639], 14); // Centered on India with lower zoom

// OpenStreetMap base layer
var osmLayer = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
});

// Stadia Satellite layer
var Stadia_AlidadeSatellite = L.tileLayer(
  "https://tiles.stadiamaps.com/tiles/alidade_satellite/{z}/{x}/{y}{r}.{ext}",
  {
    minZoom: 0,
    maxZoom: 20,
    attribution:
      '&copy; CNES, Distribution Airbus DS, © Airbus DS, © PlanetObserver (Contains Copernicus Data) | &copy; <a href="https://www.stadiamaps.com/" target="_blank">Stadia Maps</a> &copy; <a href="https://openmaptiles.org/" target="_blank">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    ext: "jpg",
  }
);

// Terrain layer
var St = L.tileLayer(
  "https://tiles.stadiamaps.com/tiles/stamen_terrain/{z}/{x}/{y}{r}.{ext}",
  {
    minZoom: 0,
    maxZoom: 18,
    attribution:
      '&copy; <a href="https://www.stadiamaps.com/" target="_blank">Stadia Maps</a> &copy; <a href="https://www.stamen.com/" target="_blank">Stamen Design</a> &copy; <a href="https://openmaptiles.org/" target="_blank">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    ext: "png",
  }
);

// GeoServer WMS ortho photo
var orthoPhoto = L.tileLayer.wms(
  "http://localhost:8080/geoserver/chinnapally/wms",
  {
    layers: "chinnapally:Chinnipalem",
    format: "image/png",
    transparent: true,
    attribution: "GeoServer",
  }
);

var baseMaps = {
  OSM: osmLayer,
  //'Satellite': Stadia_AlidadeSatellite,
  //'Terrain': St,
  //'Ortho Photo': orthoPhoto
};

L.control.layers(baseMaps).addTo(map);

osmLayer.addTo(map); // Load OSM by def

// Event listener to display latitude and longitude of the mouse pointer
map.on("mousemove", function (e) {
  var lat = e.latlng.lat.toFixed(5); // Get latitude and round it
  var lng = e.latlng.lng.toFixed(5); // Get longitude and round it

  // Update the display div with the current lat and lng
  document.getElementById(
    "latlngDisplay"
  ).innerHTML = `Lat: ${lat}, Lng: ${lng}`;
});

// Initialize the measure tool and add it to the map on the top right
L.control
  .measure({
    position: "topright",
    primaryLengthUnit: "kilometers",
    secondaryLengthUnit: "meters",
    primaryAreaUnit: "sqmeters",
    secondaryAreaUnit: "hectares",
    activeColor: "#FF0000",
    completedColor: "#FF0000",
  })
  .addTo(map);

// Store GeoJSON layers
var geojsonLayers = {
  cadastrial: {},
  electricity: {},
  lulc: {},
  transportation: {},
  water: {},
  buildup: {},
};

// Store label layers
var labelLayers = {
  cadastrial: {},
  electricity: {},
  lulc: {},
  transportation: {},
  water: {},
  buildup: {},
};

// Simulate the folders and files
var folders = {
  cadastrial: [
    "Survey_Boundary.geojson",
    "Village_Boundary.geojson",
    "Hissa_Map.geojson",
  ],
  electricity: [
    "Railway_Electric_Mast.geojson",
    "Electric_Pole.geojson",
    "High_Tension_Line.geojson",
    "High_Tenstion_Tower.geojson",
  ],
  lulc: [
    "Barren_Land.geojson",
    "Buildup_Area.geojson",
    "Cultivation_Land.geojson",
    "Open_Area.geojson",
    "Railway_Land.geojson",
    "Under_Pass.geojson",
    "Water_Body.geojson",
    "Plantation.geojson",
  ],
  transportation: [
    "Asphalt_Road.geojson",
    "Concrete_Road.geojson",
    "Mud_Road.geojson",
    "Railway_Track.geojson",
  ],
  water: [
    "Hand_Pump.geojson",
    "Overhead_Tank.geojson",
    "Streams.geojson",
    "Well.geojson",
  ],
  buildup: [
    "Buildings.geojson",
    "Hut.geojson",
    "Misc.geojson",
    "Shed.geojson",
    "Temple.geojson",
  ], // New buildup folder
};

// Define zoom levels for labels
const labelZoomLevels = {
  Survey_Boundary: { minZoom: 14, maxZoom: 20 },
  Village_Boundary: { minZoom: 12, maxZoom: 18 },
  // Add more layers and their corresponding zoom levels as needed
};

// Define styles for each individual layer
function getLayerStyle(layerName) {
  const styles = {
    Asphalt_Road: { color: "#FF5733", weight: 2, opacity: 1 },
    Concrete_Road: { color: "#3498DB", weight: 2, opacity: 1 },
    Mud_Road: { color: "#8E44AD", weight: 2, opacity: 1 },
    Railway_Track: { color: "#2ECC71", weight: 2, opacity: 1 },
    Survey_Boundary: { color: "#FFFFE0", weight: 2, opacity: 1 },
    Village_Boundary: { color: "#D35400", weight: 2, opacity: 1 },
    Hissa_Map: { color: "#C0392B", weight: 2, opacity: 1 },
    Electric_Mast: { color: "#1ABC9C", weight: 2, opacity: 1 },
    Electric_Pole: { color: "#F1C40F", weight: 2, opacity: 1 },
    High_Tension_Line: { color: "#34495E", weight: 2, opacity: 1 },
    High_Tenstion_Tower: { color: "#9B59B6", weight: 2, opacity: 1 },
    Barren_Land: { color: "#AAB7B8", weight: 2, opacity: 1 },
    Buildup_Area: { color: "#7D3C98", weight: 2, opacity: 1 },
    Cultivation_Land: { color: "#008000", weight: 2, opacity: 1 },
    Open_Area: { color: "#F39C12", weight: 2, opacity: 1 },
    Water_Body: { color: "#2980B9", weight: 2, opacity: 1 },
    Under_Pass: { color: "#D35400", weight: 2, opacity: 1 },
    Hand_Pump: { color: "#D35400", weight: 2, opacity: 1 },
    Overhead_Tank: { color: "#D35400", weight: 2, opacity: 1 },
    Streams: { color: "#0000ff", weight: 2, opacity: 1 },
    Well: { color: "#0000ff", weight: 2, opacity: 1 },
    Buildings: { color: "#654321", weight: 2, opacity: 1 },
    //'Culvert': { color: '#0000ff', weight: 2, opacity: 1 },
    Hut: { color: "#9400D3", weight: 2, opacity: 1 },
    Misc: { color: "#D5006D", weight: 2, opacity: 1 },
    Shed: { color: "#B8860B", weight: 2, opacity: 1 },
    Temple: { color: "#0000ff", weight: 2, opacity: 1 },
    //'UC_Building': { color: '#0000ff', weight: 2, opacity: 1 },
  };

  return styles[layerName] || { color: "#000000", weight: 2, opacity: 1 };
}

// Function to add labels to GeoJSON layers
function addLabelsToLayer(geoJsonLayer, labelProperty, layerName) {
  const labels = [];
  geoJsonLayer.eachLayer(function (layer) {
    const properties = layer.feature.properties;
    const centroid = layer.getBounds().getCenter(); // Get the centroid of the polygon

    // Create a divIcon with the label property as text
    const labelIcon = L.divIcon({
      className: "label-icon",
      html: `<div>${properties[labelProperty]}</div>`,
      iconSize: [5, 10],
      iconAnchor: [10, 5], // Adjust size based on your needs
    });

    // Create a marker for the label
    const labelMarker = L.marker(centroid, { icon: labelIcon });
    labels.push({ marker: labelMarker, layerName: layerName });
  });
  return labels;
}

// Function to dynamically load and create checkboxes in dropdowns
function loadGeoJSONFiles(folder) {
  const container = document.getElementById(`${folder}-layers`);
  container.innerHTML = ""; // Clear existing checkboxes
  let groupBounds = L.latLngBounds(); // To store the combined bounds of all layers

  // Create a "Select All" checkbox
  const selectAllCheckbox = document.createElement("input");
  selectAllCheckbox.type = "checkbox";
  selectAllCheckbox.id = `${folder}-select-all`;

  // This event listener ensures that all checkboxes are updated based on "Select All"
  selectAllCheckbox.addEventListener("change", () => {
    const checkboxes = container.querySelectorAll(
      `input[type="checkbox"]:not(#${folder}-select-all)`
    );
    checkboxes.forEach((checkbox) => {
      checkbox.checked = selectAllCheckbox.checked;
      updateLayerVisibility(folder, checkbox.id);
    });
  });

  const selectAllLabel = document.createElement("label");
  selectAllLabel.appendChild(selectAllCheckbox);
  selectAllLabel.appendChild(document.createTextNode("Select All"));
  container.appendChild(selectAllLabel);

  const promises = folders[folder].map((file) => {
    const layerName = file.split(".")[0];
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = layerName;
    checkbox.checked = layerName === "Village_Boundary"; // Default checked layer

    // Update individual checkbox change events
    checkbox.addEventListener("change", () => {
      updateLayerVisibility(folder, layerName);

      // If any individual checkbox is unchecked, uncheck "Select All"
      if (!checkbox.checked) {
        selectAllCheckbox.checked = false;
      } else {
        // If all individual checkboxes are checked, check "Select All"
        const allCheckboxes = container.querySelectorAll(
          `input[type="checkbox"]:not(#${folder}-select-all)`
        );
        selectAllCheckbox.checked = Array.from(allCheckboxes).every(
          (cb) => cb.checked
        );
      }

      // Zoom to the bounds of the currently checked layers
      const visibleLayers = container.querySelectorAll(
        'input[type="checkbox"]:checked:not(#' + folder + "-select-all)"
      );
      let bounds = L.latLngBounds(); // Create a new bounds object for zooming

      visibleLayers.forEach((visibleLayer) => {
        const layerBounds = geojsonLayers[folder][visibleLayer.id].getBounds();
        bounds.extend(layerBounds); // Extend bounds to include the layer's bounds
      });

      if (bounds.isValid()) {
        map.fitBounds(bounds); // Zoom to the bounds of the checked layers
      }
    });

    const label = document.createElement("label");
    label.appendChild(checkbox);
    label.appendChild(document.createTextNode(layerName));
    container.appendChild(label);

    // Load the GeoJSON layer asynchronously
    return fetch(`${folder}/${file}`)
      .then((response) => response.json())
      .then((data) => {
        // Apply the style based on the layer name
        const layerStyle = getLayerStyle(layerName);

        // Define onEachFeature to bind popups to each feature
        function onEachFeature(feature, layer) {
          let popupContent = "";

          // Hissa Map GeoJSON: Display Survey No, District, Mandal, Village Name, Owner, and Area
          if (feature.properties.Layer === "Hissa Boundary") {
            popupContent += "<b>Hissa Map Details:</b><br>";
            if (feature.properties.Hissa_No) {
              popupContent += `<b>Hissa No:</b> ${feature.properties.Hissa_No}<br>`;
            }
            if (feature.properties.District) {
              popupContent += `<b>District:</b> ${feature.properties.District}<br>`;
            }
            if (feature.properties.Mandal) {
              popupContent += `<b>Mandal:</b> ${feature.properties.Mandal}<br>`;
            }
            if (feature.properties.Village_Na) {
              popupContent += `<b>Village:</b> ${feature.properties.Village_Na}<br>`;
            }
            if (feature.properties.Owner) {
              popupContent += `<b>Owner:</b> ${feature.properties.Owner}<br>`;
            }
            if (feature.properties.O_Area) {
              popupContent += `<b>Area (Acres):</b> ${feature.properties.O_Area}<br>`;
            }
          } else if (feature.properties.hasOwnProperty("Survey_No")) {
            popupContent += "<b>Survey Details:</b><br>";
            if (feature.properties.Village_Na) {
              popupContent += `<b>Village:</b> ${feature.properties.Village_Na}<br>`;
            }
            if (feature.properties.Survey_No) {
              popupContent += `<b>Survey Number:</b> ${feature.properties.Survey_No}<br>`;
            }
            if (feature.properties.Area_Sqm) {
              popupContent += `<b>Area (sqm):</b> ${feature.properties.Area_Sqm}<br>`;
            }
          } else if (feature.properties.hasOwnProperty("Area_Sqkm")) {
            popupContent += "<b>Village Boundary Details:</b><br>";
            if (feature.properties.Village_Na) {
              popupContent += `<b>Village:</b> ${feature.properties.Village_Na}<br>`;
            }
          } else {
            popupContent += `<b>Layer:</b> ${
              feature.properties.LAYER || feature.properties.Layer
            }`;
          }

          layer.bindPopup(popupContent);
        }

        // Create the GeoJSON layer
        geojsonLayers[folder][layerName] = L.geoJSON(data, {
          style: layerStyle,
          onEachFeature: onEachFeature,
          pointToLayer: function (feature, latlng) {
            let iconUrl;
            switch (layerName) {
              case "Railway_Electric_Mast":
                iconUrl =
                  "https://cdn4.iconfinder.com/data/icons/energy-and-power-1-5/512/29-1024.png";
                break;
              case "Electric_Pole":
                iconUrl =
                  "https://cdn-icons-png.flaticon.com/512/7248/7248318.png";
                break;
              case "High_Tension_Line":
                iconUrl = "https://example.com/icons/high-tension-line.png";
                break;
              case "High_Tenstion_Tower":
                iconUrl =
                  "https://cdn1.iconfinder.com/data/icons/energy-and-construction/128/energy_construction_power_line_generation_electrical_grid_electricity_tower-512.png";
                break;
              case "Hand_Pump":
                iconUrl =
                  "https://cdn3.iconfinder.com/data/icons/oil-industry-40/504/Hand-pump-water-supply-well-512.png";
                break;
              case "Overhead_Tank":
                iconUrl =
                  "https://cdn-icons-png.flaticon.com/512/1574/1574996.png";
                break;
              default:
                iconUrl = "https://example.com/icons/default.png";
            }
            const icon = L.icon({
              iconUrl: iconUrl,
              iconSize: [24, 24],
              iconAnchor: [12, 24],
            });
            return L.marker(latlng, { icon: icon });
          },
        });

        // Update the bounds to include this layer's bounds
        const layerBounds = geojsonLayers[folder][layerName].getBounds();
        groupBounds.extend(layerBounds);

        // Add labels conditionally based on layer type
        if (layerName === "Survey_Boundary") {
          labelLayers[folder][layerName] = addLabelsToLayer(
            geojsonLayers[folder][layerName],
            "Survey_No",
            layerName
          );
        } else if (layerName === "Village_Boundary") {
          labelLayers[folder][layerName] = addLabelsToLayer(
            geojsonLayers[folder][layerName],
            "Village_Na",
            layerName
          );
        }

        // Set initial visibility based on checkbox state
        updateLayerVisibility(folder, layerName);
      })
      .catch((error) => console.error("Error loading GeoJSON: ", error));
  });

  // After all layers are loaded, fit map bounds
  Promise.all(promises).then(() => {
    if (groupBounds.isValid() && folder !== "buildup") {
      map.fitBounds(groupBounds); // Only fit bounds for other folders
    }
  });
}

// Function to update layer and label visibility
// Define the maximum zoom level (adjust as necessary)
const MAX_ZOOM_LEVEL = 20; // Replace with your actual maximum zoom level

// Function to update layer and label visibility
function updateLayerVisibility(folder, layerName) {
  const checkbox = document.getElementById(layerName);
  const isChecked = checkbox.checked;

  if (isChecked) {
    geojsonLayers[folder][layerName].addTo(map); // Add layer to map

    // Check if zoom level is at maximum
    if (map.getZoom() === MAX_ZOOM_LEVEL) {
      if (labelLayers[folder][layerName]) {
        labelLayers[folder][layerName].forEach(({ marker }) =>
          map.addLayer(marker)
        ); // Add labels if present
      }
    }
  } else {
    map.removeLayer(geojsonLayers[folder][layerName]); // Remove layer from map
    if (labelLayers[folder][layerName]) {
      labelLayers[folder][layerName].forEach(({ marker }) =>
        map.removeLayer(marker)
      ); // Remove labels if present
    }
  }
}

// Function to update label visibility based on zoom level and layer visibility
function updateLabelVisibility() {
  const zoom = map.getZoom();
  for (const folder in labelLayers) {
    for (const layerName in labelLayers[folder]) {
      const labels = labelLayers[folder][layerName];
      const zoomLevel = labelZoomLevels[layerName];

      // Check if the layer is visible
      const isLayerVisible = map.hasLayer(geojsonLayers[folder][layerName]);

      if (zoomLevel && zoom >= zoomLevel.minZoom && zoom <= zoomLevel.maxZoom) {
        // Only add labels if the corresponding layer is visible
        if (isLayerVisible) {
          labels.forEach(({ marker }) => map.addLayer(marker));
        }
      } else {
        // Always remove labels when zoom level is not within range
        labels.forEach(({ marker }) => map.removeLayer(marker));
      }
    }
  }
}

// Add zoom event listener to handle label visibility
map.on("zoomend", updateLabelVisibility);

// Initial call to update label visibility based on the current zoom level
updateLabelVisibility();

// Other functions like loadGeoJSONFiles remain unchanged

// Toggle dropdown visibility on button click
document.querySelectorAll(".dropbtn").forEach((button) => {
  button.addEventListener("click", function () {
    this.classList.toggle("active");
    const content = this.nextElementSibling;
    content.style.display =
      content.style.display === "block" ? "none" : "block";
  });
});

// Load all layers
loadGeoJSONFiles("cadastrial");
loadGeoJSONFiles("electricity");
loadGeoJSONFiles("lulc");
loadGeoJSONFiles("transportation");
loadGeoJSONFiles("water");
loadGeoJSONFiles("buildup");

// Global variable to store the loaded GeoJSON data
let hissaGeoJsonData;

// Function to extract unique owners from the GeoJSON
// Function to extract unique owners from the GeoJSON and format names
function getUniqueOwners(geojsonData) {
  const owners = new Set();
  geojsonData.features.forEach((feature) => {
    if (feature.properties.Owner) {
      owners.add(feature.properties.Owner); // Use original case for filtering
    }
  });
  return Array.from(owners);
}

// Helper function to convert a string to title case for display purposes
function toTitleCase(str) {
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// Global variable to store the filtered layer
let filteredLayer = null; // Global variable for the filtered layer

// Function to populate the dropdown with owner names and add search functionality
// Global variable to store the selected owners
let selectedOwners = [];
//let selectedOwnersforprediction = [];

function populateOwnerDropdown(owners) {
  const ownerDropdownContainer = document.getElementById(
    "ownerDropdownContainer"
  );
  ownerDropdownContainer.innerHTML = ""; // Clear existing content

  // Create a container for the search box and buttons
  const searchContainer = document.createElement("div");
  searchContainer.style.display = "flex";
  searchContainer.style.alignItems = "center";
  searchContainer.style.marginBottom = "10px"; // Add some space below

  // Add search box
  const searchBox = document.createElement("input");
  searchBox.type = "text";
  searchBox.placeholder = "Search Owner...";
  searchBox.id = "ownerSearchBox";
  searchContainer.appendChild(searchBox);

  // Add open/close buttons beside the search box
  const buttonContainer = document.createElement("div");
  buttonContainer.style.display = "flex";
  buttonContainer.style.marginLeft = "10px";

  const openButton = document.createElement("button");
  openButton.textContent = "show";
  openButton.id = "openDropdown";
  openButton.style.marginRight = "5px"; // Add space between buttons
  openButton.addEventListener("click", function () {
    suggestionList.style.display = "block"; // Show suggestions
    openButton.style.display = "none"; // Hide "Open Suggestions"
    closeButton.style.display = "inline-block"; // Show "Close Suggestions"
  });

  const closeButton = document.createElement("button");
  closeButton.textContent = "Close";
  closeButton.id = "closeDropdown";
  closeButton.style.marginRight = "5px"; // Add space between buttons
  closeButton.style.display = "none"; // Hide "Close Suggestions" initially
  closeButton.addEventListener("click", function () {
    suggestionList.style.display = "none"; // Hide suggestions
    closeButton.style.display = "none"; // Hide "Close Suggestions"
    openButton.style.display = "inline-block"; // Show "Open Suggestions"
  });

  buttonContainer.appendChild(openButton);
  buttonContainer.appendChild(closeButton);
  searchContainer.appendChild(buttonContainer);

  // Append searchContainer to the main dropdown container
  ownerDropdownContainer.appendChild(searchContainer);

  // Add a <ul> for displaying suggestions
  const suggestionList = document.createElement("ul");
  suggestionList.id = "suggestionList";
  suggestionList.style.display = "none"; // Hide suggestions by default
  ownerDropdownContainer.appendChild(suggestionList);

  // Function to update suggestions based on search input
  function updateSuggestions(searchTerm) {
    suggestionList.innerHTML = ""; // Clear current suggestions

    // Filter owners based on search term (keep original case for filtering)
    const filteredOwners = owners.filter((owner) =>
      owner.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Show filtered owners as suggestions (in title case for display)
    filteredOwners.forEach((owner) => {
      const listItem = document.createElement("li");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.value = owner;
      checkbox.id = owner;
      checkbox.addEventListener("change", function () {
        if (this.checked) {
          selectedOwners.push(owner);
        } else {
          selectedOwners = selectedOwners.filter((o) => o !== owner);
        }
        filterByOwners(selectedOwners); // Filter based on selected owners
      });

      const label = document.createElement("label");
      label.setAttribute("for", owner);
      label.textContent = toTitleCase(owner);

      listItem.appendChild(checkbox);
      listItem.appendChild(label);
      suggestionList.appendChild(listItem);
    });

    // If no results, show "No matches found"
    if (filteredOwners.length === 0) {
      const noResultItem = document.createElement("li");
      noResultItem.textContent = "No matches found";
      suggestionList.appendChild(noResultItem);
    }
  }

  // Event listener for live search
  searchBox.addEventListener("input", function () {
    const searchTerm = this.value;
    updateSuggestions(searchTerm); // Update suggestions as the user types
  });

  // Initial population of suggestions (with all owners)
  updateSuggestions("");
}

// Initialize the dropdown and populate suggestions
initializeHissaMapDropdown();

// this is the added function to make the closed buttons to work properly...........................................................................................................
//this is where i have added the prediction data exit and close

// ---- Prediction Dropdown (using select instead of checkboxes) ----
//.........................................................................
//.........................................................................
//.........................................................................
const ownerColors = [
  "#000000",
  "#ADD8E6",
  "#00008B",
  "#006400",
  "#90EE90",
  "#FFC0CB",
  "#800080",
];
let nearbyOwnerLayers = [];

// Global array to keep track of permanently highlighted layers
let highlightedNearbyOwnerLayers = [];

let geojsonData = null;

fetch("prediction/Hissa_Map_with_RoadFocused_forecasts_new.geojson")
  .then((res) => res.json())
  .then((data) => {
    geojsonData = data;
    populatePredictDropdown(); // same function you already have
  })
  .catch((err) => console.error("Error loading GeoJSON:", err));

// --- Prediction UI Logic ---
let selectedOwner = null;
let selectedLand = null;
let chartInstance = null;
let highlightedLandLayer = null; // store the highlighted layer

function populatePredictDropdown() {
  const container = document.getElementById("predictAreaDropdownContainer");
  container.innerHTML = "";

  // Create a container for search + buttons
  const searchContainer = document.createElement("div");
  searchContainer.style.display = "flex";
  searchContainer.style.alignItems = "center";
  searchContainer.style.marginBottom = "10px";

  // Search box
  const searchBox = document.createElement("input");
  searchBox.type = "text";
  searchBox.placeholder = "Search Owner...";
  searchBox.id = "predictSearchBox";
  searchContainer.appendChild(searchBox);

  // Button container
  const buttonContainer = document.createElement("div");
  buttonContainer.style.display = "flex";
  buttonContainer.style.marginLeft = "10px";

  // Open button
  const openButton = document.createElement("button");
  openButton.textContent = "Show";
  openButton.style.marginRight = "5px";

  // Close button
  const closeButton = document.createElement("button");
  closeButton.textContent = "Close";
  closeButton.style.marginRight = "5px";
  closeButton.style.display = "none"; // hidden by default

  buttonContainer.appendChild(openButton);
  buttonContainer.appendChild(closeButton);
  searchContainer.appendChild(buttonContainer);

  container.appendChild(searchContainer);

  // Suggestion list
  const suggestionList = document.createElement("ul");
  suggestionList.id = "predictSuggestionList";
  suggestionList.style.display = "none"; // hidden by default
  container.appendChild(suggestionList);

  // Show/Close toggle
  openButton.addEventListener("click", () => {
    suggestionList.style.display = "block";
    openButton.style.display = "none";
    closeButton.style.display = "inline-block";
  });

  closeButton.addEventListener("click", () => {
    suggestionList.style.display = "none";
    closeButton.style.display = "none";
    openButton.style.display = "inline-block";
  });

  // Function to update suggestions
  function updateSuggestions(term) {
    suggestionList.innerHTML = "";
    function getUniqueOwners() {
      const ownerSet = new Set();
      geojsonData.features.forEach((f) => {
        if (f.properties.Owner) {
          ownerSet.add(f.properties.Owner);
        }
      });
      return Array.from(ownerSet).map((name) => ({ name }));
    }

    const allOwners = getUniqueOwners();
    const filtered = allOwners.filter((o) =>
      o.name.toLowerCase().includes(term.toLowerCase())
    );

    filtered.forEach((owner) => {
      const li = document.createElement("li");
      li.textContent = owner.name;
      li.style.cursor = "pointer";
      li.addEventListener("click", () => {
        selectedOwner = owner;
        searchBox.value = owner.name;
        suggestionList.style.display = "none"; // hide after selection
        closeButton.style.display = "none";
        openButton.style.display = "inline-block";
        populateLandDropdown(owner);
      });
      suggestionList.appendChild(li);
    });
  }

  // Live search
  searchBox.addEventListener("input", () => {
    updateSuggestions(searchBox.value);
  });

  // Initial (empty search shows all)
  updateSuggestions("");
}

function displayPredictOwnerSummaryTable(filteredFeatures) {
  const ownerSummaryContainer = document
    .getElementById("predictOwnerSummaryContainer")
    .querySelector("tbody");

  ownerSummaryContainer.innerHTML = ""; // Clear old rows

  filteredFeatures.forEach((feature) => {
    const owner = feature.properties.Owner || "N/A";
    const hissaNo = feature.properties.Hissa_No || "N/A";
    const area = parseFloat(feature.properties.RoR_AreaAC) || 0;

    // Add Owner Name row
    let ownerRow = document.createElement("tr");
    ownerRow.innerHTML = `<td>Owner Name</td><td>${owner}</td>`;
    ownerSummaryContainer.appendChild(ownerRow);

    // Add Hissa No row
    let hissaRow = document.createElement("tr");
    hissaRow.innerHTML = `<td>Hissa No</td><td>${hissaNo}</td>`;
    ownerSummaryContainer.appendChild(hissaRow);

    // Add Area row
    let areaRow = document.createElement("tr");
    areaRow.innerHTML = `<td>Area</td><td>${area.toFixed(2)} Acres</td>`;
    ownerSummaryContainer.appendChild(areaRow);
  });
}

function populateLandDropdown(owner) {
  const container = document.getElementById("predictAreaDropdownContainer");

  // Clear old land dropdown if exists
  const old = document.getElementById("landDropdown");
  if (old) old.remove();

  const landSelect = document.createElement("select");
  landSelect.id = "landDropdown";

  const defaultOption = document.createElement("option");
  defaultOption.textContent = "Select Land";
  defaultOption.disabled = true;
  defaultOption.selected = true;
  landSelect.appendChild(defaultOption);

  // Find all lands for this owner
  const lands = geojsonData.features.filter(
    (f) => f.properties.Owner === owner.name
  );

  lands.forEach((f) => {
    const option = document.createElement("option");
    option.value = f.properties.Hissa_No; // unique ID
    option.textContent = `Hissa ${f.properties.Hissa_No}`;
    landSelect.appendChild(option);
  });

  // When land is selected
  landSelect.addEventListener("change", () => {
    const selectedFeature = lands.find(
      (f) => f.properties.Hissa_No === landSelect.value
    );

    if (selectedFeature) {
      // ✅ Show summary table only for this land
      displayPredictOwnerSummaryTable([selectedFeature]);

      // ✅ Continue with prediction chart
      selectedLand = {
        name: `Hissa ${selectedFeature.properties.Hissa_No}`,
        area: selectedFeature.properties.RoR_AreaAC,
        predictions: Object.fromEntries(
          selectedFeature.properties.yearly_data.map((y) => [
            y.year,
            y.rate_per_sq_m,
          ])
        ),
      };

      renderPredictionChart(selectedLand);

      if (highlightedLandLayer) {
        map.removeLayer(highlightedLandLayer);
      }

      highlightedLandLayer = L.geoJSON(selectedFeature, {
        style: {
          color: "#00ff40ff", // border color
          weight: 3,
          opacity: 0.9,
          fillColor: "#FFD580", // fill color
          fillOpacity: 0.4,
        },
      }).addTo(map);

      // Zoom to the land
      map.fitBounds(highlightedLandLayer.getBounds());
    }
  });

  container.appendChild(landSelect);
}

function renderPredictionChart(land) {
  const ctx = document.getElementById("predictOwnerChart").getContext("2d");
  if (chartInstance) chartInstance.destroy();

  const years = Object.keys(land.predictions);
  const prices = Object.values(land.predictions);

  // --- Catmull-Rom Spline Interpolation for smooth curve ---
  function interpolate(points, numPoints = 20) {
    let result = [];
    for (let i = 0; i < points.length - 1; i++) {
      let p0 = points[i === 0 ? i : i - 1];
      let p1 = points[i];
      let p2 = points[i + 1];
      let p3 = points[i + 2 < points.length ? i + 2 : i + 1];

      for (let t = 0; t < 1; t += 1 / numPoints) {
        let tt = t * t;
        let ttt = tt * t;

        let q1 = -ttt + 2 * tt - t;
        let q2 = 3 * ttt - 5 * tt + 2;
        let q3 = -3 * ttt + 4 * tt + t;
        let q4 = ttt - tt;

        let x = 0.5 * (p0[0] * q1 + p1[0] * q2 + p2[0] * q3 + p3[0] * q4);
        let y = 0.5 * (p0[1] * q1 + p1[1] * q2 + p2[1] * q3 + p3[1] * q4);

        result.push({ x, y });
      }
    }
    return result;
  }

  // Prepare raw points
  const rawPoints = years.map((year, i) => [i, prices[i]]);
  const smoothPoints = interpolate(rawPoints, 20);

  // Map to chart.js format
  const smoothData = smoothPoints.map((p) => ({
    x: years[Math.round(p.x)] || years[years.length - 1],
    y: p.y,
  }));

  // --- Find sudden max hike & drop between consecutive years ---
  let maxHikeVal = -Infinity;
  let maxDropVal = Infinity;
  let maxHikeYear = "";
  let maxDropYear = "";

  for (let i = 0; i < prices.length - 1; i++) {
    let change = prices[i + 1] - prices[i];
    if (change > maxHikeVal) {
      maxHikeVal = change;
      maxHikeYear = years[i] + " → " + years[i + 1];
    }
    if (change < maxDropVal) {
      maxDropVal = change;
      maxDropYear = years[i] + " → " + years[i + 1];
    }
  }

  // Labels with 2 decimal places
  let maxHikeLabel = maxHikeVal.toFixed(2);
  let maxDropLabel = maxDropVal.toFixed(2);

  // --- Register annotation plugin ---
  Chart.register(window["chartjs-plugin-annotation"]);

  chartInstance = new Chart(ctx, {
    data: {
      labels: years,
      datasets: [
        {
          type: "bar",
          label: land.name + " Predictions",
          data: prices,
          backgroundColor: "rgba(75, 192, 192, 0.5)",
          borderColor: "rgba(75, 192, 192, 1)",
          borderWidth: 1,
        },
        {
          type: "line",
          label: "Best Fit Curve",
          data: smoothData,
          borderColor: "rgba(255, 99, 132, 1)",
          borderWidth: 2,
          fill: false,
          tension: 0.4,
          pointRadius: 3, // 🔹 smaller visible points
          pointHoverRadius: 6, // enlarge on hover
          pointBackgroundColor: "rgba(255, 99, 132, 1)",
          parsing: false, // interpret {x,y} directly
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        tooltip: {
          callbacks: {
            label: function (context) {
              let year = context.raw.x ?? context.label;
              let value = context.raw.y ?? context.raw;
              return "Year: " + year + ", ₹" + Number(value).toFixed(2);
            },
          },
        },
        legend: {
          display: true,
        },
        annotation: {
          annotations: {
            maxHike: {
              type: "point",
              xValue: years[years.indexOf(maxHikeYear.split(" → ")[1])],
              yValue: prices[years.indexOf(maxHikeYear.split(" → ")[1])],
              backgroundColor: "green",
              radius: 6,
              label: {
                content: "Max Hike (" + maxHikeYear + "): ₹" + maxHikeLabel,
                enabled: true,
                position: "top",
              },
            },
            maxDrop: {
              type: "point",
              xValue: years[years.indexOf(maxDropYear.split(" → ")[1])],
              yValue: prices[years.indexOf(maxDropYear.split(" → ")[1])],
              backgroundColor: "red",
              radius: 6,
              label: {
                content: "Max Drop (" + maxDropYear + "): ₹" + maxDropLabel,
                enabled: true,
                position: "bottom",
              },
            },
          },
        },
      },
      scales: {
        x: {
          title: {
            display: true,
            text: "Years",
          },
        },
        y: {
          title: {
            display: true,
            text: "Cost per sq m",
          },
          ticks: {
            callback: function (value) {
              return "₹" + Number(value).toFixed(2);
            },
          },
        },
      },
      onClick: (e, elements) => {
        if (elements.length > 0) {
          const index = elements[0].index;
          const year = years[index];
          const price = prices[index];
          showComparisonTable(land, year, price);
        }
      },
    },
  });
}


function showComparisonTable(land, year, price) {
  // Remove old table if exists
  let oldTable = document.getElementById("predictionDetails");
  if (oldTable) oldTable.remove();

  const container = document.getElementById("predict-container");

  const table = document.createElement("table");
  table.id = "predictionDetails";
  table.border = "1";
  table.style.marginTop = "15px";

  const header = document.createElement("tr");
  header.innerHTML = "<th>Year</th><th>Price</th>";
  table.appendChild(header);

  const row2025 = document.createElement("tr");
  row2025.innerHTML = `<td>1975</td><td>₹${(
    4046.86 *
    land.area *
    land.predictions[1975]
  ).toFixed(2)}</td>`;
  table.appendChild(row2025);

  const rowSelected = document.createElement("tr");
  rowSelected.innerHTML = `<td>${year}</td><td>₹${(
    4046.86 *
    land.area *
    price
  ).toFixed(2)}</td>`;
  table.appendChild(rowSelected);

  container.appendChild(table);
}

// --- Init ---
populatePredictDropdown();

// Function to display the summary table of properties and the total area for the selected owner
// Function to update the summary table for multiple owners with selected owner names
function displayOwnerSummaryTable(filteredFeatures) {
  const ownerSummaryContainer = document
    .getElementById("ownerSummaryContainer")
    .querySelector("tbody");
  ownerSummaryContainer.innerHTML = ""; // Clear the summary container

  // Get the unique names of the selected owners
  const selectedOwners = Array.from(
    new Set(filteredFeatures.map((feature) => feature.properties.Owner))
  );

  // Calculate total area for the selected owners
  const totalAreaForSelectedOwners = filteredFeatures.reduce(
    (total, feature) => {
      return total + (parseFloat(feature.properties.RoR_AreaAC) || 0);
    },
    0
  );

  // Calculate the total area of all features (all owners)
  const totalAreaAllOwners = hissaGeoJsonData.features.reduce(
    (total, feature) => {
      return total + (parseFloat(feature.properties.RoR_AreaAC) || 0);
    },
    0
  );

  // Calculate area of all other owners combined
  const othersTotalArea = totalAreaAllOwners - totalAreaForSelectedOwners;

  // Create and append rows for the summary
  const ownerRow = createSummaryRow(
    "Selected Owners",
    selectedOwners.join(", ")
  ); // Display the names of selected owners
  const totalAreaRow = createSummaryRow(
    "Total Area",
    `${totalAreaForSelectedOwners.toFixed(2)} Acres`
  );
  ownerSummaryContainer.appendChild(ownerRow);
  ownerSummaryContainer.appendChild(totalAreaRow);

  // Call the function to render the comparison chart
  renderOwnerComparisonChart(totalAreaForSelectedOwners, othersTotalArea);
}

// Function to create a summary row
function createSummaryRow(label, value) {
  const row = document.createElement("tr");
  const labelCell = document.createElement("td");
  labelCell.textContent = label;
  const valueCell = document.createElement("td");
  valueCell.textContent = value;
  row.appendChild(labelCell);
  row.appendChild(valueCell);
  return row;
}

// Function to render the comparison chart using Chart.js
function renderOwnerComparisonChart(ownerArea, othersArea) {
  const ctx = document.getElementById("ownerChart").getContext("2d");

  // Destroy previous chart if exists
  if (window.ownerChartInstance) {
    window.ownerChartInstance.destroy();
  }

  // Create a new pie chart
  window.ownerChartInstance = new Chart(ctx, {
    type: "pie",
    data: {
      labels: ["Selected Owner", "Other Owners"],
      datasets: [
        {
          label: "Property Area Comparison",
          data: [ownerArea, othersArea],
          backgroundColor: ["#FFD700", "#87CEEB"], // Gold for selected owner, blue for others
          hoverOffset: 4,
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        legend: { position: "top" },
        tooltip: {
          callbacks: {
            label: function (tooltipItem) {
              return `${tooltipItem.label}: ${tooltipItem.raw.toFixed(
                2
              )} Acres`;
            },
          },
        },
      },
    },
  });
}

// Function to display the owner names and areas near the selected owner
// Global array to keep track of nearby owner layers

// Function to display the owner names near the selected owner
function displayNearbyOwnersTable(nearbyFeatures) {
  const nearbyOwnersContainer = document
    .getElementById("nearbyOwnersContainer")
    .querySelector("tbody");
  nearbyOwnersContainer.innerHTML = ""; // Clear previous data

  // Clear existing nearby owner layers
  nearbyOwnerLayers.forEach((layer) => map.removeLayer(layer));
  nearbyOwnerLayers = []; // Reset the layers array

  // Clear highlighted nearby layers if any
  highlightedNearbyOwnerLayers.forEach((layer) => map.removeLayer(layer));
  highlightedNearbyOwnerLayers = []; // Reset highlighted layers array

  // Aggregate the nearby owner names (no area aggregation required)
  const nearbyOwnerNameMap = nearbyFeatures.reduce((acc, feature) => {
    const ownerName = feature.properties.Owner || "Unknown";
    acc[ownerName] = true; // Use a map to avoid duplicates
    return acc;
  }, {});

  // If no nearby owners found, display a message
  if (Object.keys(nearbyOwnerNameMap).length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 2; // Span across both columns
    cell.textContent = "No nearby owners found";
    row.appendChild(cell);
    nearbyOwnersContainer.appendChild(row);
    return;
  }

  // Iterate through the aggregated owner names to create table rows
  for (const owner of Object.keys(nearbyOwnerNameMap)) {
    const row = document.createElement("tr");

    // Owner name column (formatted to title case)
    const ownerCell = document.createElement("td");
    ownerCell.textContent = toTitleCase(owner); // Display in title case
    row.appendChild(ownerCell);

    // Append the row to the table body
    nearbyOwnersContainer.appendChild(row);

    // Create a nearby owner layer for highlighting
    const nearbyOwnerLayer = L.geoJSON(
      nearbyFeatures.filter((feature) => feature.properties.Owner === owner),
      {
        style: { color: "#FF4500", weight: 2, opacity: 0.7 }, // Style for highlighting
      }
    );

    // Add mouse events to highlight on hover
    row.addEventListener("mouseenter", () => {
      nearbyOwnerLayer.addTo(map); // Highlight the area
      nearbyOwnerLayers.push(nearbyOwnerLayer); // Store the layer for later removal
    });

    row.addEventListener("mouseleave", () => {
      map.removeLayer(nearbyOwnerLayer); // Remove the highlight
      nearbyOwnerLayers = nearbyOwnerLayers.filter(
        (layer) => layer !== nearbyOwnerLayer
      ); // Remove from the stored layers
    });

    // Add click event to keep the layer highlighted
    row.addEventListener("click", () => {
      // Clear previously highlighted layers
      highlightedNearbyOwnerLayers.forEach((layer) => map.removeLayer(layer));
      highlightedNearbyOwnerLayers = []; // Reset array

      // Add the clicked layer to the map and keep it highlighted
      nearbyOwnerLayer.addTo(map);
      highlightedNearbyOwnerLayers.push(nearbyOwnerLayer); // Store the layer
    });
  }
}

// Function to find nearby land parcels based on distance
function getNearbyParcels(selectedOwnerFeatures) {
  const nearbyDistance = 500; // Define threshold distance in meters
  const nearbyFeatures = [];

  hissaGeoJsonData.features.forEach((feature) => {
    selectedOwnerFeatures.forEach((selectedFeature) => {
      const distance = turf.distance(
        turf.centroid(selectedFeature),
        turf.centroid(feature),
        { units: "meters" }
      );

      // If within the threshold distance and not owned by the selected owner
      if (
        distance <= nearbyDistance &&
        feature.properties.Owner !== selectedFeature.properties.Owner
      ) {
        nearbyFeatures.push(feature);
      }
    });
  });

  return nearbyFeatures;
}

// Update filterByOwner to also find nearby owners
// Array of colors for multiple owners

// Function to filter and display data for multiple owners
function filterByOwners(ownersArray) {
  // Clear existing filtered layer if any
  if (filteredLayer) {
    map.removeLayer(filteredLayer);
  }

  if (ownersArray.length === 0) {
    return;
  }

  // Get features for the selected owners
  const selectedOwnerFeatures = hissaGeoJsonData.features.filter((feature) =>
    ownersArray.includes(feature.properties.Owner)
  );
  // Create a GeoJSON layer with popups and different colors for each owner
  filteredLayer = L.geoJSON(selectedOwnerFeatures, {
    style: function (feature) {
      // Get the index of the owner from the selected array
      const ownerIndex = ownersArray.indexOf(feature.properties.Owner);
      // Assign a color based on the index, cycling through the array if necessary
      const color = ownerColors[ownerIndex % ownerColors.length];
      return { color: color, weight: 2, opacity: 0.7 }; // Apply unique color per owner
    },
    onEachFeature: function (feature, layer) {
      // Create the popup content
      const surveyNumber = feature.properties.Hissa_No || "N/A"; // Adjust the property name as needed
      const owner = feature.properties.Owner || "Unknown";
      const area = feature.properties.Act_AreaAC || "N/A"; // Adjust the property name as needed

      // Bind the popup to the layer
      layer.bindPopup(
        `Survey Number: ${surveyNumber}<br>Owner: ${owner}<br>Area (AC): ${area}`
      );

      // Add a click event to highlight nearby parcels
      layer.on("click", function () {
        // Highlight nearby parcels when clicking on the property
        const nearbyFeatures = getNearbyParcels([feature]);
        highlightNearbyParcels(nearbyFeatures);
      });
    },
  }).addTo(map);

  // Update summary table
  displayOwnerSummaryTable(selectedOwnerFeatures);

  // Get nearby parcels for the selected owners and display
  const nearbyFeatures = getNearbyParcels(selectedOwnerFeatures);
  displayNearbyOwnersTable(nearbyFeatures);
}

// Function to highlight nearby parcels
// Function to highlight nearby parcels and add popups
// Function to highlight nearby parcels and add popups
function highlightNearbyParcels(nearbyFeatures) {
  // Clear existing nearby owner layers
  nearbyOwnerLayers.forEach((layer) => map.removeLayer(layer));
  nearbyOwnerLayers = []; // Reset the layers array

  // Iterate through nearby features and highlight them
  nearbyFeatures.forEach((feature) => {
    const nearbyLayer = L.geoJSON(feature, {
      style: { color: "#FF4500", weight: 2, opacity: 0.7 }, // Style for highlighting
      onEachFeature: function (feature, layer) {
        // Create the popup content for nearby parcels
        const surveyNumber = feature.properties.SurveyNumber || "N/A"; // Adjust the property name as needed
        const owner = feature.properties.Owner || "Unknown";

        // Bind the popup to the layer
        layer.bindPopup(function (layer) {
          let properties = layer.feature.properties;
          let surveyNumber = properties.Hissa_No;
          let owner = properties.Owner;
          let area = properties.Act_AreaAC;
          return `Survey Number: ${surveyNumber}<br>Owner: ${owner}<br>Area (AC): ${area}`;
        });
      },
    }).addTo(map);

    // Store the layer for later removal
    nearbyOwnerLayers.push(nearbyLayer);
  });
}

// Initialize Hissa map dropdown without loading the map by default
function initializeHissaMapDropdown() {
  fetch("cadastrial/Hissa_Map.geojson")
    .then((response) => response.json())
    .then((data) => {
      hissaGeoJsonData = data; // Store the data globally
      const owners = getUniqueOwners(data); // Extract unique owners
      populateOwnerDropdown(owners); // Populate dropdown

      // Set up the event listener for the owner dropdown
      const ownerDropdown = document.getElementById("ownerDropdown");
      ownerDropdown.addEventListener("change", function () {
        const selectedOwner = this.value;
        filterByOwner(selectedOwner); // Highlight land parcels for the selected owner
      });
    })
    .catch((error) => console.error("Error loading Hissa GeoJSON: ", error));
}

// Call the function to initialize the dropdown (but not the map)
initializeHissaMapDropdown();
