// =============================================
//  Campus Paws - script.js
//  One JavaScript file for all four pages.
//  Each part first checks if its element is on
//  the page, so the same file works everywhere.
// =============================================

// small helper to save typing document.getElementById
const $ = id => document.getElementById(id);


// ----- List of campus dogs (an array of objects) -----
// Names are not given yet, so every dog is "Unnamed" for now
const dogs = [
    { id: "Dog 1", name: "Unnamed", gender: "Female", location: "Cafe Mingos",      photo: "images/dog1.jpg" },
    { id: "Dog 2", name: "Unnamed", gender: "Female", location: "Cafe Mingos",      photo: "images/dog2.jpg" },
    { id: "Dog 3", name: "Unnamed", gender: "Female", location: "Grand Stairs",     photo: "images/dog3.jpg" },
    { id: "Dog 4", name: "Unnamed", gender: "Female", location: "Grand Stairs",     photo: "images/dog4.jpg" },
    { id: "Dog 5", name: "Unnamed", gender: "Male",   location: "Library MM Foods", photo: "images/dog5.jpg" },
    { id: "Dog 6", name: "Unnamed", gender: "Male",   location: "Big Mingos",       photo: "images/dog6.jpg" },
    { id: "Dog 7", name: "Unnamed", gender: "Male",   location: "B Block",          photo: "images/dog7.jpg" }
];


// ----- Saving and loading reports -----
// localStorage keeps the reports in the browser even after the page is closed.
// It can only store text, so JSON turns the array into text and back.
function getReports() {
    const data = localStorage.getItem("campusPawsReports");
    if (data === null) {
        return [];
    }
    return JSON.parse(data);
}

function saveReports(reports) {
    localStorage.setItem("campusPawsReports", JSON.stringify(reports));
}

// a dog "Needs Care" if at least one report is about it
function getStatus(dog) {
    const reportedDogs = getReports().map(r => r.dog);
    return reportedDogs.includes(dog.id) ? "Needs Care" : "Healthy";
}


// =============================================
//  HOME PAGE - quick stats
// =============================================
if ($("dogCount") !== null) {
    const needCare = dogs.filter(dog => getStatus(dog) === "Needs Care");

    $("dogCount").textContent = dogs.length;
    $("reportCount").textContent = getReports().length;
    $("careCount").textContent = needCare.length;
}


// =============================================
//  DOGS PAGE - cards and filters
// =============================================
if ($("dogList") !== null) {
    const locationFilter = $("locationFilter");
    const genderFilter = $("genderFilter");
    const statusFilter = $("statusFilter");

    // fill the location dropdown without repeating a place
    const locations = [];
    for (const dog of dogs) {
        if (!locations.includes(dog.location)) {
            locations.push(dog.location);
        }
    }
    locations.sort();

    locations.forEach(place => {
        const option = document.createElement("option");
        option.value = place;
        option.textContent = place;
        locationFilter.appendChild(option);
    });

    // show the dogs that match all three filters
    function showDogs() {
        const place = locationFilter.value;
        const gender = genderFilter.value;
        const status = statusFilter.value;

        const matching = dogs.filter(dog =>
            (place === "All" || dog.location === place) &&
            (gender === "All" || dog.gender === gender) &&
            (status === "All" || getStatus(dog) === status)
        );

        $("dogList").innerHTML = "";

        for (const dog of matching) {
            const { id, name, gender, location, photo } = dog;   // destructuring
            const dogStatus = getStatus(dog);
            const badge = dogStatus === "Healthy" ? "bg-success" : "bg-danger";

            // one Bootstrap column: 1 card per row on phones, 2 on tablets, 3 on laptops
            const col = document.createElement("div");
            col.setAttribute("class", "col-12 col-md-6 col-lg-4");
            col.innerHTML = `
                <div class="card dog-card h-100">
                    <img src="${photo}" class="card-img-top" alt="${id} at ${location}">
                    <div class="card-body">
                        <h5 class="card-title">${name} <small>(${id})</small></h5>
                        <p class="card-text mb-1"><b>Location:</b> ${location}</p>
                        <p class="card-text mb-1"><b>Gender:</b> ${gender}</p>
                        <p class="card-text"><b>Status:</b> <span class="badge ${badge}">${dogStatus}</span></p>
                        <a href="report.html" class="btn btn-paw btn-sm">Report Problem</a>
                    </div>
                </div>`;
            $("dogList").appendChild(col);
        }

        $("resultText").textContent = `Showing ${matching.length} of ${dogs.length} dogs`;

        if (matching.length === 0) {
            $("dogList").innerHTML = "<p>No dogs found. Try a different filter.</p>";
        }
    }

    // run showDogs again whenever a filter changes
    locationFilter.addEventListener("change", showDogs);
    genderFilter.addEventListener("change", showDogs);
    statusFilter.addEventListener("change", showDogs);

    showDogs();
}


// =============================================
//  REPORT PAGE - form, photo and report list
// =============================================
if ($("reportForm") !== null) {
    const form = $("reportForm");
    const dogSelect = $("dogName");
    const description = $("description");
    let photoData = "";

    // fill the "Which Dog" dropdown from the dogs array
    for (const dog of dogs) {
        const option = document.createElement("option");
        option.value = dog.id;
        option.textContent = `${dog.id} (${dog.location})`;
        dogSelect.appendChild(option);
    }

    // when a dog is chosen, put its usual location in the box
    dogSelect.addEventListener("change", () => {
        const chosen = dogs.find(dog => dog.id === dogSelect.value);
        if (chosen !== undefined) {
            $("location").value = chosen.location;
        }
    });

    // live character counter (maxlength="300" in the HTML stops extra typing)
    description.addEventListener("input", () => {
        $("charCount").textContent = `${description.value.length} / 300 characters`;
    });

    // ---- photo preview ----
    // FileReader reads the chosen photo, and a canvas makes it smaller
    // so that it fits in localStorage.
    $("photo").addEventListener("change", () => {
        const file = $("photo").files[0];
        if (!file) {
            clearPhoto();
            return;
        }

        const reader = new FileReader();
        reader.onload = event => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement("canvas");
                const scale = Math.min(1, 400 / img.width);
                canvas.width = img.width * scale;
                canvas.height = img.height * scale;
                canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
                photoData = canvas.toDataURL("image/jpeg", 0.7);

                $("preview").setAttribute("src", photoData);
                $("preview").style.display = "block";
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    });

    function clearPhoto() {
        photoData = "";
        $("preview").style.display = "none";
    }

    // show a Bootstrap alert under the form
    function showMessage(text, type) {
        $("formMessage").setAttribute("class", `alert alert-${type} mt-3`);
        $("formMessage").textContent = text;
    }

    // ---- form submit ----
    form.addEventListener("submit", event => {
        event.preventDefault();   // stop the page from reloading

        const reporter = $("reporterName").value.trim();
        const location = $("location").value.trim();
        const problem = $("problemType").value;
        const urgency = document.querySelector("input[name='urgency']:checked").value;
        const desc = description.value.trim();

        // form validation - the first rule that fails shows its message
        if (reporter.length < 3) {
            showMessage("Please enter your name (at least 3 letters).", "danger");
        } else if (location === "") {
            showMessage("Please enter the location.", "danger");
        } else if (problem === "") {
            showMessage("Please select the type of problem.", "danger");
        } else if (photoData === "") {
            showMessage("Please upload a photo of the dog.", "danger");
        } else if (desc.length < 10) {
            showMessage("Please describe the problem (at least 10 characters).", "danger");
        } else {
            const newReport = {
                reporter: reporter,
                dog: dogSelect.value,
                location: location,
                problem: problem,
                urgency: urgency,
                description: desc,
                photo: photoData
            };

            const reports = getReports();
            reports.unshift(newReport);   // newest report first
            saveReports(reports);

            form.reset();   // this also runs the "reset" listener below
            showMessage("Thank you! Your report has been submitted.", "success");
            showReports();
        }
    });

    // the Clear button also hides the photo and the message
    form.addEventListener("reset", () => {
        clearPhoto();
        $("charCount").textContent = "0 / 300 characters";
        $("formMessage").setAttribute("class", "");
        $("formMessage").textContent = "";
    });

    // colour of the urgency badge
    function urgencyColour(urgency) {
        switch (urgency) {
            case "High":
                return "bg-danger";
            case "Medium":
                return "bg-warning text-dark";
            default:
                return "bg-secondary";
        }
    }

    // makes one line like "Problem: Injured" - textContent is used so
    // that anything the user typed is shown as plain text, never as HTML
    function makeLine(label, value) {
        const p = document.createElement("p");
        p.setAttribute("class", "card-text mb-1");
        const b = document.createElement("b");
        b.textContent = label + ": ";
        const span = document.createElement("span");
        span.textContent = value;
        p.appendChild(b);
        p.appendChild(span);
        return p;
    }

    // ---- show all saved reports as Bootstrap cards ----
    function showReports() {
        const reports = getReports();
        const list = $("reportList");
        list.innerHTML = "";

        $("reportTotal").textContent = reports.length === 0
            ? "No reports yet."
            : `${reports.length} report(s) so far.`;

        reports.forEach((r, index) => {
            const col = document.createElement("div");
            col.setAttribute("class", "col-12 col-md-6 col-lg-4");

            const card = document.createElement("div");
            card.setAttribute("class", "card report-card h-100");

            const img = document.createElement("img");
            img.setAttribute("src", r.photo);
            img.setAttribute("class", "card-img-top");
            img.setAttribute("alt", "Photo of the reported dog");

            const body = document.createElement("div");
            body.setAttribute("class", "card-body");

            const badge = document.createElement("span");
            badge.setAttribute("class", `badge ${urgencyColour(r.urgency)} mb-2`);
            badge.textContent = `${r.urgency} urgency`;

            const by = document.createElement("p");
            by.setAttribute("class", "card-text text-muted");
            by.textContent = `Reported by ${r.reporter}`;

            const del = document.createElement("button");
            del.setAttribute("class", "btn btn-danger btn-sm");
            del.textContent = "Delete";
            del.value = index;   // remember which report this button deletes

            body.appendChild(badge);
            body.appendChild(makeLine("Dog", r.dog));
            body.appendChild(makeLine("Problem", r.problem));
            body.appendChild(makeLine("Location", r.location));
            body.appendChild(makeLine("Description", r.description));
            body.appendChild(by);
            body.appendChild(del);

            card.appendChild(img);
            card.appendChild(body);
            col.appendChild(card);
            list.appendChild(col);
        });
    }

    // event delegation: one listener on the list handles every Delete button
    $("reportList").addEventListener("click", event => {
        if (event.target.tagName === "BUTTON") {
            const index = Number(event.target.value);
            const reports = getReports();
            reports.splice(index, 1);   // remove that one report
            saveReports(reports);
            showReports();
        }
    });

    showReports();
}
