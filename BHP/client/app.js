// Get selected BHK value
function getBHKValue() {
    var uiBHK = document.getElementsByName("uiBHK");
    for (var i = 0; i < uiBHK.length; i++) {
        if (uiBHK[i].checked) return parseInt(uiBHK[i].value);
    }
    return -1;
}

// Get selected Bathroom value
function getBathValue() {
    var uiBathrooms = document.getElementsByName("uiBathrooms");
    for (var i = 0; i < uiBathrooms.length; i++) {
        if (uiBathrooms[i].checked) return parseInt(uiBathrooms[i].value);
    }
    return -1;
}

function onClickedEstimatePrice() {
    // 1) Read values from the page
    var sqft = document.getElementById("uiSqft").value.trim();
    var bhk = getBHKValue();
    var bath = getBathValue();
    var location = document.getElementById("uiLocations").value;
    var estPrice = document.getElementById("uiEstimatedPrice");

    // 2) Basic validation
    if (!sqft || bhk < 0 || bath < 0 || !location) {
        estPrice.innerHTML = "<h2>Please fill all fields correctly!</h2>";
        return;
    }

    // 3) Build JSON body exactly like Postman
    var postData = {
        total_sqft: sqft,      // string is fine, Flask will float() it
        location: location,
        bhk: bhk,
        bath: bath
    };

    console.log("➡️ Sending JSON to server:", postData);

    // 4) Send JSON → backend
    fetch("https://estate-price-prediction-1.onrender.com/predict_home_price", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(postData)
    })
    .then(async function(response) {
        console.log("⬅️ Raw response object:", response);

        // Read raw text first so we can see what Flask actually sent
        var text = await response.text();
        console.log("⬅️ Raw response text:", text);

        if (!response.ok) {
            throw new Error("HTTP error " + response.status + ": " + text);
        }

        // Try to parse JSON from the raw text
        var data;
        try {
            data = JSON.parse(text);
        } catch (e) {
            throw new Error("Response is not valid JSON: " + text);
        }

        console.log("⬅️ Parsed JSON:", data);

        // 5) Show the result on the page
        if (data && typeof data.estimated_price !== "undefined") {
            estPrice.innerHTML = "<h2>" + data.estimated_price + " Lakh</h2>";
        } else {
            estPrice.innerHTML = "<h2>Error: estimated_price not found</h2>";
        }
    })
    .catch(function(error) {
        console.error("❌ Fetch / JSON error:", error);
        // Show the actual error message on page to debug:
        estPrice.innerHTML = "<h2>" + error.message + "</h2>";
    });
}



// Load location names on page load
function onPageLoad() {
    fetch("https://estate-price-prediction-1.onrender.com/get_location_names")
        .then(response => response.json())
        .then(data => {
            var uiLocations = document.getElementById("uiLocations");
            uiLocations.innerHTML = '<option value="" disabled selected>Choose a Location</option>';
            data.locations.forEach(loc => {
                var opt = new Option(loc, loc);
                uiLocations.appendChild(opt);
            });
        });

    // Attach button click event (instead of using onclick in HTML)
    document.querySelector(".submit").addEventListener("click", onClickedEstimatePrice);
}

window.onload = onPageLoad;
