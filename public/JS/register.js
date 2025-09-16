document.getElementById("registerForm").addEventListener("submit", async (e) => { e.preventDefault();
    const firstName = document.getElementById("firstName").value
    const lastName = document.getElementById("lastName").value
    const username = document.getElementById("username").value
    const email = document.getElementById("email").value
    const password = document.getElementById("password").value

    // validation
    if (!firstName || !lastName || !username || !email || !password) {
        return alert("All fields are required")
    }
    if (password.length < 8) {
        return alert("Password must be at least 8 characters long")
    }

    try {
        const res = await fetch('/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ firstName, lastName, username, email, password, role: "user" })
        });

        const data = await res.json()

        if (data.message === "User registered successfully") {
            localStorage.setItem("username", username)
            window.location.href = "/chat"
        } else {
            alert(data.message)
        }
    } catch (err) {
        alert("Something went wrong: " + err.message)
    }
});
