// =============================================
//  Campus Paws - script.js
//  One JavaScript file for all five pages.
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

// ----- Reports received by the authorities -----
// Each report has a number, date, dog, place, problem, urgency, status,
// who reported it, who is handling it, and a photo or a video.
const caseReports = [
    { no: "CP-106", date: "1 Dec 2026, 9:40 AM", dog: "Dog 7", location: "B Block", problem: "Sick", urgency: "High",
      status: "Open", reporter: "Karthik M", assignedTo: "Not assigned yet",
      description: "Vomited twice near the B Block entrance since morning and is lying down, not moving much.",
      update: "Waiting for a volunteer to check.", media: "photo", src: "images/dog7.jpg" },
    { no: "CP-105", date: "28 Nov 2026, 2:30 PM", dog: "Dog 3", location: "Grand Stairs", problem: "Injured", urgency: "Low",
      status: "In Progress", reporter: "Rahul K", assignedTo: "Animal Care Club",
      description: "Small cut on the right ear, probably from a fight with another dog.",
      update: "Cleaned and medicine applied. Checking again in two days.", media: "photo", src: "images/dog3.jpg" },
    { no: "CP-104", date: "26 Nov 2026, 10:20 AM", dog: "Dog 1", location: "Cafe Mingos", problem: "Sick", urgency: "Medium",
      status: "Resolved", reporter: "Meghana P", assignedTo: "Campus Vet",
      description: "Scratching a lot and has bald patches on the back.",
      update: "Treated with medicated shampoo on 26 Nov. Skin is healing.", media: "photo", src: "images/dog1.jpg" },
    { no: "CP-103", date: "23 Nov 2026, 11:59 AM", dog: "Unknown", location: "Library MM Foods", problem: "Injured", urgency: "High",
      status: "In Progress", reporter: "Rehan N", assignedTo: "Animal Care Club",
      description: "The dog at MM Foods near the library has an open wound on its right hind leg.",
      update: "Volunteers have seen the wound and are trying to get the dog to the vet for cleaning and dressing.",
      media: "video", src: "videos/report2.mp4" },
    { no: "CP-102", date: "21 Nov 2026, 4:30 PM", dog: "Dog 2", location: "Cafe Mingos", problem: "Other", urgency: "Medium",
      status: "In Progress", reporter: "Rehan N", assignedTo: "Animal Care Club",
      description: "A female dog near Cafe Mingos keeps clenching and unclenching her jaw (a crunching movement). Not sure if it is a problem, so it should be checked.",
      update: "Volunteers are watching her while she eats. A vet check has been asked for.",
      media: "video", src: "videos/report1.mp4" },
    { no: "CP-101", date: "18 Nov 2026, 8:50 AM", dog: "Dog 5", location: "Library MM Foods", problem: "Other", urgency: "Low",
      status: "Resolved", reporter: "Arjun N", assignedTo: "Campus Security Office",
      description: "Sleeps in the middle of the road near the library and vehicles have to stop suddenly.",
      update: "Security guards made a resting spot with a mat next to the road.", media: "photo", src: "images/dog5.jpg" }
];

// reports sent from the "Report a Problem" form are added to the list too
function getAllReports() {
    const fromForm = getReports().map((r, i) => ({
        no: `CP-${107 + i}`, date: "Just now", dog: r.dog, location: r.location, problem: r.problem,
        urgency: r.urgency, status: "Open", reporter: r.reporter, assignedTo: "Not assigned yet",
        description: r.description, update: "Waiting for a volunteer to check.", media: "photo", src: r.photo
    }));
    // spread: newest first, and a copy of each report so the original list never changes
    const all = [...fromForm, ...caseReports].map(r => ({ ...r }));

    // apply any status changed by the authorities
    const changes = getStatusChanges();
    all.forEach(r => {
        if (changes[r.no] !== undefined) {
            r.status = changes[r.no];
        }
    });
    return all;
}

// status changes are saved as an object like { "CP-104": "Resolved" }
function getStatusChanges() {
    const data = localStorage.getItem("campusPawsStatus");
    return data === null ? {} : JSON.parse(data);
}

// a dog "Needs Care" if it has a report that is not resolved yet
function getStatus(dog) {
    const activeDogs = getAllReports()
        .filter(r => r.status !== "Resolved")
        .map(r => r.dog);
    return activeDogs.includes(dog.id) ? "Needs Care" : "Healthy";
}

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

// colour of the status badge
function statusColour(status) {
    switch (status) {
        case "Open":
            return "bg-danger";
        case "In Progress":
            return "bg-primary";
        default:
            return "bg-success";
    }
}

// makes a small coloured badge
function makeBadge(text, colour) {
    const span = document.createElement("span");
    span.setAttribute("class", `badge ${colour}`);
    span.textContent = text;
    return span;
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


// =============================================
//  HOME PAGE - quick stats
// =============================================
if ($("dogCount") !== null) {
    const needCare = dogs.filter(dog => getStatus(dog) === "Needs Care");

    $("dogCount").textContent = dogs.length;
    $("reportCount").textContent = getAllReports().length;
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


// =============================================
//  REPORTS PAGE - for the campus authorities
// =============================================
if ($("detailList") !== null) {
    const statusSelect = $("statusSelect");
    const urgencySelect = $("urgencySelect");

    // count how many reports have a given status
    const countStatus = (list, status) => list.filter(r => r.status === status).length;

    function showCaseReports() {
        const all = getAllReports();

        // summary boxes always count every report
        $("totalCount").textContent = all.length;
        $("openCount").textContent = countStatus(all, "Open");
        $("progressCount").textContent = countStatus(all, "In Progress");
        $("resolvedCount").textContent = countStatus(all, "Resolved");

        // only the reports that match both filters
        const status = statusSelect.value;
        const urgency = urgencySelect.value;
        const matching = all.filter(r =>
            (status === "All" || r.status === status) &&
            (urgency === "All" || r.urgency === urgency)
        );

        $("showingText").textContent = `Showing ${matching.length} of ${all.length} reports`;

        // ---- the table ----
        const tbody = $("reportTableBody");
        tbody.innerHTML = "";
        for (const r of matching) {
            const tr = document.createElement("tr");
            for (const value of [r.no, r.date, r.dog, r.location, r.problem]) {
                const td = document.createElement("td");
                td.textContent = value;
                tr.appendChild(td);
            }
            const urgencyTd = document.createElement("td");
            urgencyTd.appendChild(makeBadge(r.urgency, urgencyColour(r.urgency)));
            const statusTd = document.createElement("td");
            statusTd.appendChild(makeBadge(r.status, statusColour(r.status)));
            tr.appendChild(urgencyTd);
            tr.appendChild(statusTd);
            tbody.appendChild(tr);
        }

        // ---- the detail cards ----
        const list = $("detailList");
        list.innerHTML = "";

        for (const r of matching) {
            const col = document.createElement("div");
            col.setAttribute("class", "col-12 col-md-6 col-lg-4");

            const card = document.createElement("div");
            card.setAttribute("class", "card report-card h-100");

            // a video (with controls) or a photo
            let media;
            if (r.media === "video") {
                media = document.createElement("video");
                media.setAttribute("controls", "");
                media.setAttribute("preload", "metadata");
                media.setAttribute("class", "card-img-top report-video");
                const source = document.createElement("source");
                source.setAttribute("src", r.src);
                source.setAttribute("type", "video/mp4");
                media.appendChild(source);
            } else {
                media = document.createElement("img");
                media.setAttribute("src", r.src);
                media.setAttribute("alt", `Photo for report ${r.no}`);
                media.setAttribute("class", "card-img-top");
            }

            const body = document.createElement("div");
            body.setAttribute("class", "card-body");

            const title = document.createElement("h5");
            title.setAttribute("class", "card-title");
            title.textContent = `${r.no} - ${r.problem}`;

            const badges = document.createElement("p");
            badges.appendChild(makeBadge(r.status, statusColour(r.status) + " me-1"));
            badges.appendChild(makeBadge(`${r.urgency} urgency`, urgencyColour(r.urgency)));

            body.appendChild(title);
            body.appendChild(badges);
            body.appendChild(makeLine("Dog", r.dog));
            body.appendChild(makeLine("Location", r.location));
            body.appendChild(makeLine("Reported by", `${r.reporter} (${r.date})`));
            body.appendChild(makeLine("Description", r.description));
            body.appendChild(makeLine("Handled by", r.assignedTo));
            body.appendChild(makeLine("Latest update", r.update));

            // buttons to change the status (not shown when already resolved)
            if (r.status !== "Resolved") {
                const buttons = document.createElement("div");
                buttons.setAttribute("class", "mt-2");
                if (r.status === "Open") {
                    buttons.appendChild(makeStatusButton(r.no, "In Progress", "btn-outline-primary"));
                }
                buttons.appendChild(makeStatusButton(r.no, "Resolved", "btn-outline-success"));
                body.appendChild(buttons);
            }

            card.appendChild(media);
            card.appendChild(body);
            col.appendChild(card);
            list.appendChild(col);
        }

        if (matching.length === 0) {
            list.innerHTML = "<p>No reports match these filters.</p>";
        }
    }

    function makeStatusButton(reportNo, newStatus, colour) {
        const btn = document.createElement("button");
        btn.setAttribute("class", `btn btn-sm ${colour} me-2`);
        btn.textContent = `Mark ${newStatus}`;
        btn.value = reportNo;                  // which report
        btn.setAttribute("name", newStatus);  // which new status
        return btn;
    }

    // event delegation: one listener handles every "Mark ..." button
    $("detailList").addEventListener("click", event => {
        if (event.target.tagName === "BUTTON") {
            const changes = getStatusChanges();
            changes[event.target.value] = event.target.name;
            localStorage.setItem("campusPawsStatus", JSON.stringify(changes));
            showCaseReports();
        }
    });

    statusSelect.addEventListener("change", showCaseReports);
    urgencySelect.addEventListener("change", showCaseReports);

    showCaseReports();
}
