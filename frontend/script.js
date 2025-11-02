const apiURL = "http://localhost:5000/api/pets";

// Chart instances (global)
let availableChart = null;
let adoptedChart = null;

// Helper to capitalize first letter
function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : "";
}

// Color palette for pie charts
const chartColors = [
  '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', 
  '#9966FF', '#FF9F40', '#FF6384', '#C9CBCF'
];

// Initialize pie charts
function initCharts() {
  const availableCtx = document.getElementById("availableChart").getContext("2d");
  const adoptedCtx = document.getElementById("adoptedChart").getContext("2d");

  availableChart = new Chart(availableCtx, {
    type: "pie",
    data: {
      labels: [],
      datasets: [{
        data: [],
        backgroundColor: chartColors,
      }],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "bottom",
        },
      },
    },
  });

  adoptedChart = new Chart(adoptedCtx, {
    type: "pie",
    data: {
      labels: [],
      datasets: [{
        data: [],
        backgroundColor: chartColors,
      }],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "bottom",
        },
      },
    },
  });
}

// Update pie charts with pet data
function updateCharts(pets) {
  if (!availableChart || !adoptedChart) return;
  
  // Separate available and adopted pets
  const availablePets = pets.filter(p => p.status.toLowerCase() === "available");
  const adoptedPets = pets.filter(p => p.status.toLowerCase() === "adopted");

  // Count by type for available pets
  const availableByType = {};
  availablePets.forEach(pet => {
    const type = capitalize(pet.type);
    availableByType[type] = (availableByType[type] || 0) + 1;
  });

  // Count by type for adopted pets
  const adoptedByType = {};
  adoptedPets.forEach(pet => {
    const type = capitalize(pet.type);
    adoptedByType[type] = (adoptedByType[type] || 0) + 1;
  });

  // Update Available Pets Chart
  const availableTypes = Object.keys(availableByType).sort();
  const availableCounts = availableTypes.map(type => availableByType[type]);
  
  if (availableTypes.length > 0) {
    availableChart.data.labels = availableTypes;
    availableChart.data.datasets[0].data = availableCounts;
  } else {
    availableChart.data.labels = ['No Data'];
    availableChart.data.datasets[0].data = [1];
    availableChart.data.datasets[0].backgroundColor = ['#e0e0e0'];
  }
  availableChart.update();

  // Update Adopted Pets Chart
  const adoptedTypes = Object.keys(adoptedByType).sort();
  const adoptedCounts = adoptedTypes.map(type => adoptedByType[type]);
  
  if (adoptedTypes.length > 0) {
    adoptedChart.data.labels = adoptedTypes;
    adoptedChart.data.datasets[0].data = adoptedCounts;
    adoptedChart.data.datasets[0].backgroundColor = chartColors;
  } else {
    adoptedChart.data.labels = ['No Data'];
    adoptedChart.data.datasets[0].data = [1];
    adoptedChart.data.datasets[0].backgroundColor = ['#e0e0e0'];
  }
  adoptedChart.update();
}

// Fetch all pets and group them by type
async function getPets() {
  const res = await fetch(apiURL);
  const pets = await res.json();

  // Normalize all text fields to avoid case issues
  const normalizedPets = pets.map((p) => ({
    ...p,
    type: p.type ? p.type.trim() : "Others",
    status: p.status ? p.status.trim() : "Available",
    name: p.name ? p.name.trim() : "Unnamed",
    breed: p.breed ? p.breed.trim() : "",
  }));

  // Filter by status (case-insensitive)
  const statusFilter = document.getElementById("statusFilter")?.value || "All";
  const filteredPets =
    statusFilter === "All"
      ? normalizedPets
      : normalizedPets.filter(
          (p) => p.status.toLowerCase() === statusFilter.toLowerCase()
        );

  // Update dashboard
  updateDashboard(normalizedPets);

  // Update pie charts (always show all pets)
  updateCharts(normalizedPets);

  // Group by type (case-insensitive)
  const grouped = filteredPets.reduce((acc, pet) => {
    const typeKey = capitalize(pet.type);
    acc[typeKey] = acc[typeKey] || [];
    acc[typeKey].push(pet);
    return acc;
  }, {});

  const list = document.getElementById("pet-list");
  list.innerHTML = Object.keys(grouped)
    .map(
      (type) => `
    <div class="type-section">
      <h2>${type}s</h2>
      <div class="type-group">
        ${grouped[type]
          .map(
            (p) => `
        <div class="card">
          <h3>${p.name}</h3>
          <p>Breed: ${p.breed}</p>
          <p>Age: ${p.age}</p>
          <p class="status ${
            p.status.toLowerCase() === "adopted" ? "adopted" : "available"
          }">Status: ${capitalize(p.status)}</p>
          ${
            p.adoptedDate
              ? `<p>Adopted on: ${new Date(
                  p.adoptedDate
                ).toLocaleDateString()}</p>`
              : ""
          }
          <button onclick="updatePet('${p._id}', '${p.status}')">Mark Adopted</button>
          <button onclick="editPet('${p._id}', '${p.name}', '${p.type}', '${p.age}', '${p.breed}', '${p.status}')">Edit</button>
          <button onclick="deletePet('${p._id}')">Delete</button>
        </div>`
          )
          .join("")}
      </div>
    </div>
  `
    )
    .join("");
}

// Dashboard section
function updateDashboard(pets) {
  const total = pets.length;
  const available = pets.filter((p) => p.status.toLowerCase() === "available")
    .length;
  const adopted = pets.filter((p) => p.status.toLowerCase() === "adopted")
    .length;

  document.getElementById("dashboard").innerHTML = `
    <div class="dash-card total">Total Pets: ${total}</div>
    <div class="dash-card available">Available: ${available}</div>
    <div class="dash-card adopted">Adopted: ${adopted}</div>
  `;
}

// Add new pet
async function addPet() {
  const pet = {
    name: document.getElementById("name").value || "Unnamed",
    type: document.getElementById("type").value,
    age: document.getElementById("age").value,
    breed: document.getElementById("breed").value,
    status: document.getElementById("status").value || "Available",
  };

  await fetch(apiURL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(pet),
  });

  // Clear form
  document.getElementById("name").value = "";
  document.getElementById("type").value = "";
  document.getElementById("age").value = "";
  document.getElementById("breed").value = "";
  document.getElementById("status").value = "";

  getPets(); // This will automatically update the charts
}

// Mark pet as adopted
async function updatePet(id, currentStatus) {
  if (currentStatus.toLowerCase() === "adopted")
    return alert("Already adopted!");
  await fetch(`${apiURL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "Adopted" }),
  });
  getPets(); // This will automatically update the charts
}

// Edit pet
async function editPet(id, name, type, age, breed, status) {
  const newName = prompt("Enter pet name:", name) || name;
  const newType = prompt("Enter type:", type) || type;
  const newAge = prompt("Enter age:", age) || age;
  const newBreed = prompt("Enter breed:", breed) || breed;
  const newStatus = prompt("Enter status:", status) || status;

  await fetch(`${apiURL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: newName,
      type: newType,
      age: newAge,
      breed: newBreed,
      status: newStatus,
    }),
  });

  getPets(); // This will automatically update the charts
}

// Delete pet
async function deletePet(id) {
  if (!confirm("Are you sure you want to delete this pet?")) return;
  await fetch(`${apiURL}/${id}`, { method: "DELETE" });
  getPets(); // This will automatically update the charts
}

// 🌙 Dark Mode Toggle
function toggleDarkMode() {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  document.getElementById("darkToggle").textContent = isDark
    ? "☀️ Light Mode"
    : "🌙 Dark Mode";
  
  // Update chart colors for dark mode
  if (availableChart && adoptedChart) {
    const textColor = isDark ? "#f1f1f1" : "#666";
    
    availableChart.options.plugins.legend.labels.color = textColor;
    adoptedChart.options.plugins.legend.labels.color = textColor;
    
    availableChart.update();
    adoptedChart.update();
  }
}

// Keep dark mode saved
window.onload = () => {
  initCharts(); // Initialize charts first
  
  const darkMode = localStorage.getItem("darkMode");
  if (darkMode === "enabled") {
    document.body.classList.add("dark");
    document.getElementById("darkToggle").textContent = "☀️ Light Mode";
  }
  
  getPets(); // Load pets and update charts
};