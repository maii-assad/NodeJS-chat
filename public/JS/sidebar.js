document.getElementById("search_btn").addEventListener("click", () => {
    const searchedFriend = document.getElementById("search_input").value.trim()
    if (!searchedFriend) return

    const searchedBox = document.querySelector(".searched_friend")
    const addFriendBtn = document.querySelector("#add_friend")
    const chatFriendBtn = document.querySelector("#chat_friend")

    searchedBox.style.display = "block";
    document.getElementById("searched_friend").textContent = searchedFriend;

    // Reset buttons
    addFriendBtn.style.display = "none";
    chatFriendBtn.style.display = "none"

    const friends = [...document.querySelectorAll(".friend_name")].map(f => f.textContent)

    if (!friends.includes(searchedFriend)) {
        addFriendBtn.style.display = "block"
        addFriendBtn.onclick = () => {
            addFriend(searchedFriend)
            searchedBox.style.display = "none"
        }
    } else {
        chatFriendBtn.style.display = "block"
        chatFriendBtn.onclick = () => {
            openChatRoom(searchedFriend)
            searchedBox.style.display = "none"
        }
    }
});

function addFriend(friendName) {
    fetch("/users/add-friend", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ friendName }),
    })
        .then(res => res.json())
        .then((data) => {
            if (data.message.includes("added")) {
                alert("✅ Friend added successfully")
                document.getElementById("add_friend").style.display = "none"
            } else {
                alert("⚠️ " + data.message)
            }
        })
}

function openChatRoom(friend) {
    document.querySelector(".chat_room").style.display = "block"
    document.querySelector("h2>span#user").textContent = friend

    const sendBtn = document.getElementById("sendBtn")
    sendBtn.onclick = () => {
        const message = document.getElementById("message").value.trim()
        if (!message) return

        socket.emit("private-message", { to: friend, message })
        addMessage(`You ➡️ ${friend}: ${message}`)
        document.getElementById("message").value = ""
    }
}
