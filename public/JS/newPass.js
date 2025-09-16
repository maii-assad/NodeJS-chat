document.getElementById('newPasswordForm').addEventListener('submit', async (e) => { e.preventDefault();
    const otp = document.getElementById('otp').value
    const newPassword = document.getElementById('newPassword').value
    const confirmPassword = document.getElementById('confirmPassword').value
    
    // check password before validation
    if (!otp || !newPassword || !confirmPassword) {
        return alert("All fields are required")
    }
    if (newPassword !== confirmPassword) {
        return alert("Passwords do not match")
    }
    if (newPassword.length < 8) {
        return alert("Password must be at least 8 characters long")
    }

    try {
        const res = await fetch('/new-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, otp, newPassword, confirmPassword })
        });

        const data = await res.json()

        if (data.message === "Password updated successfully") {
            localStorage.removeItem('email')
            window.location.href = "/login"
        } else {
            alert(data.message)
        }
    } catch (err) {
        alert("Something went wrong: " + err.message)
    }
})
