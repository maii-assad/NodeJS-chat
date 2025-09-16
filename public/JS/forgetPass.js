document.getElementById("forgotPasswordForm").addEventListener("submit", async (e) => { e.preventDefault();
    const email = document.getElementById("email").value;

    try {
        const res = await fetch('/send-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        });

        const data = await res.json();

        if (data.message === "OTP sent successfully") {
            localStorage.setItem("email", email)
            window.location.href = "/new-password"
        } else {
            alert(data.message)
        }
    } catch (err) {
        alert("Error: " + err.message)
    }
});
