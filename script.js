const form = document.getElementById("expense-form");
const list = document.getElementById("expense-list");
const balanceEl = document.getElementById("balance");
const insightsEl = document.getElementById("insights");
const progressBar = document.getElementById("progress-bar");

let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let initialBalance = JSON.parse(localStorage.getItem("initialBalance")) || 0;
let myChart = null;

// Initialize
document.getElementById('date-input').valueAsDate = new Date();

window.setBalance = function () {
    const input = document.getElementById("initial-balance").value;
    if (input <= 0) return alert("Please enter a valid budget");
    initialBalance = +input;
    localStorage.setItem("initialBalance", initialBalance);
    updateUI();
}

// 1. Update the Logout function
window.logout = function() {
    if(confirm("Sign out? Your data is saved locally on this browser.")) {
        // Redirect to landing page
        window.location.href = "index.html";
    }
}



function updateUI() {
    const searchTerm = document.getElementById("search").value.toLowerCase();
    list.innerHTML = "";
    
    let totalExpense = 0;
    let categoryMap = {};

    const filteredExpenses = expenses.filter(exp => 
        exp.desc.toLowerCase().includes(searchTerm) || 
        exp.category.toLowerCase().includes(searchTerm)
    );

    expenses.forEach(exp => {
        totalExpense += exp.amount;
        categoryMap[exp.category] = (categoryMap[exp.category] || 0) + exp.amount;
    });

    filteredExpenses.reverse().forEach((exp, index) => {
        const li = document.createElement("li");
        li.innerHTML = `
            <div>
                <strong>${exp.desc}</strong><br>
                <small style="opacity:0.6">${exp.date} • ${exp.category}</small>
            </div>
            <div class="exp-amt">
                ₹${exp.amount}
                <button onclick="deleteExpense(${expenses.length - 1 - index})">✕</button>
            </div>
        `;
        list.appendChild(li);
    });

    const remaining = initialBalance - totalExpense;
    balanceEl.innerText = "₹" + remaining;

    updateProgressBar(totalExpense);
    updateChart(categoryMap);
    generateInsights(totalExpense, categoryMap, remaining);
    
    localStorage.setItem("expenses", JSON.stringify(expenses));
}

function updateProgressBar(total) {
    const percentage = initialBalance > 0 ? (total / initialBalance) * 100 : 0;
    progressBar.style.width = Math.min(percentage, 100) + "%";
    
    if (percentage > 90) progressBar.style.backgroundColor = "#ef4444";
    else if (percentage > 70) progressBar.style.backgroundColor = "#f59e0b";
    else progressBar.style.backgroundColor = "#22c55e";
}

function updateChart(categoryMap) {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    const labels = Object.keys(categoryMap);
    const data = Object.values(categoryMap);

    if (myChart) myChart.destroy();
    
    if (labels.length === 0) return;

    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: ['#22c55e', '#3b82f6', '#ec4899', '#f59e0b', '#a855f7'],
                borderWidth: 0
            }]
        },
        options: {
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: getComputedStyle(document.body).getPropertyValue('--text') }
                }
            }
        }
    });
}

function generateInsights(total, categoryMap, remaining) {
    let maxCategory = Object.keys(categoryMap).reduce((a, b) => categoryMap[a] > categoryMap[b] ? a : b, "None");

    insightsEl.innerHTML = `
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top:10px;">
            <div class="card" style="padding:10px; text-align:center;">
                <small>Total Spent</small><br><strong>₹${total}</strong>
            </div>
            <div class="card" style="padding:10px; text-align:center;">
                <small>Highest On</small><br><strong>${maxCategory}</strong>
            </div>
        </div>
        ${remaining < 0 ? '<p style="color:#ef4444; text-align:center; margin-top:10px;">⚠️ Budget Exceeded!</p>' : ''}
    `;
}

form.addEventListener("submit", (e) => {
    e.preventDefault();
    const desc = document.getElementById("desc").value;
    const amount = +document.getElementById("amount").value;
    const category = document.getElementById("category").value;
    const date = document.getElementById("date-input").value;

    expenses.push({ desc, amount, category, date });
    form.reset();
    document.getElementById('date-input').valueAsDate = new Date();
    updateUI();
});

function deleteExpense(index) {
    expenses.splice(index, 1);
    updateUI();
}

function toggleTheme() {
    document.body.classList.toggle("light");
    const btn = document.querySelector(".theme-toggle");
    btn.innerText = document.body.classList.contains("light") ? "🌙" : "☀️";
    updateUI();
}

function exportCSV() {
    let csv = "Description,Amount,Category,Date\n";
    expenses.forEach(exp => {
        csv += `${exp.desc},${exp.amount},${exp.category},${exp.date}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'expenses.csv';
    a.click();
}

// 2. Add this at the bottom of the file or inside an init function 
// to display the name on load
function displayUserName() {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    const nameDisplay = document.getElementById("user-name");
    
    if (storedUser && storedUser.name) {
        nameDisplay.innerText = storedUser.name;
    }
}

// Call it immediately
displayUserName();

// Initial Load
updateUI();