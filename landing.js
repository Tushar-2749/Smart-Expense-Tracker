// Reusable Modal Function
function showModal(message, redirectUrl = null) {
    // Create modal elements if they don't exist
    let overlay = document.getElementById('modal-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'modal-overlay';
        overlay.className = 'modal-overlay';
        overlay.innerHTML = `
            <div class="modal-content">
                <p id="modal-message"></p>
                <button class="btn-primary" onclick="closeModal()">OK</button>
            </div>
        `;
        document.body.appendChild(overlay);
    }

    document.getElementById('modal-message').innerText = message;
    overlay.style.display = 'flex';

    // Store redirect info
    overlay.dataset.redirect = redirectUrl || "";
}

function closeModal() {
    const overlay = document.getElementById('modal-overlay');
    overlay.style.display = 'none';
    const redirect = overlay.dataset.redirect;
    if (redirect) window.location.href = redirect;
}

// Signup Logic
function signup() {
    const name = document.getElementById("signup-name").value; // Get name
    const email = document.getElementById("signup-email").value;
    const password = document.getElementById("signup-password").value;

    if (!name || !email || !password) {
        showModal("Please fill in all fields");
        return;
    }

    // Save name along with email and password
    localStorage.setItem("user", JSON.stringify({ name, email, password }));
    showModal("Account created successfully!", "login.html");
}

// Login Logic
function login() {
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    const storedUser = JSON.parse(localStorage.getItem("user"));

    if (storedUser && storedUser.email === email && storedUser.password === password) {
        showModal("Login successful! Welcome back.", "index1.html");
    } else {
        showModal("Invalid email or password. Try again.");
    }
}
