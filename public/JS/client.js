const socket = io()
const username = localStorage.getItem("username")

document.getElementById("user").textContent = username

socket.emit("register", username)

socket.on("private-message", ({ from, message }) => {
    addMessage(`${from} ➡️ You: ${message}`)
})

function addMessage(msg) {
    const chatBox = document.getElementById("chatBox")
    const messageElement = document.createElement("p")
    messageElement.textContent = msg
    chatBox.appendChild(messageElement);
}

document.getElementById("logout").addEventListener("click", async () => {
    try {
        const res = await fetch("/logout");
        const data = await res.json();

        if (data.message === "Logout successful") {
            localStorage.removeItem("username");
            window.location.href = "/login";
        } else {
            alert(data.message);
        }
    } catch (error) {
        alert("Error: " + error);
    }
});
