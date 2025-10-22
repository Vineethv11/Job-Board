const BASE = 'http://localhost:4000';
let token = localStorage.getItem('accessToken') || null;

// ✅ Redirect to login if user tries to open jobs.html without login
if (window.location.pathname.includes("jobs.html") && !token) {
  window.location.href = "login.html";
}

async function register() {
  const body = {
    name: document.getElementById('name').value,
    email: document.getElementById('email').value,
    password: document.getElementById('password').value,
  };

  const res = await fetch(`${BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    alert(`Register failed: ${text}`);
    return;
  }

  alert('Registered Successfully!');
  window.location.href = "login.html"; // ✅ redirect to login
}

async function login() {
  const body = {
    email: document.getElementById('loginEmail').value,
    password: document.getElementById('loginPass').value,
  };

  const res = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    alert('Login failed: ' + text);
    return;
  }

  const data = await res.json();
  token = data.accessToken;

  if (token) {
    localStorage.setItem('accessToken', token);
    alert('Logged in Successfully!');
    window.location.href = "jobs.html"; // ✅ redirect to jobs page
  }
}

function logout() {
  token = null;
  localStorage.removeItem('accessToken');
  alert("Logged out");
  window.location.href = "login.html"; // ✅ redirect to login
}

async function createJob() {
  if (!token) return alert("Login first!");

  const body = {
    title: document.getElementById('title').value,
    company: document.getElementById('company').value,
    location: document.getElementById('location').value,
    description: document.getElementById('desc').value,
  };

  const res = await fetch(`${BASE}/api/jobs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    alert('Create job failed: ' + text);
    return;
  }

  alert('Job Added!');
  loadJobs();
}

async function loadJobs() {
  const res = await fetch(`${BASE}/api/jobs`);

  if (!res.ok) {
    document.getElementById('jobs').innerText = 'Failed to load jobs';
    return;
  }

  const jobs = await res.json();
  document.getElementById("jobs").innerHTML = jobs
    .map(
      (j) => `
      <div class="job">
        <b>${j.title}</b> at ${j.company}<br/>
        <i>${j.location}</i><br/>
        <p>${j.description}</p>
      </div>`
    )
    .join("");
}
