const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const mongoose = require("mongoose");
const { connectDB } = require('./config/connDB');
const { usersData } = require('./models/users')
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const session = require('express-session');
const cors = require('cors');
const { checkAuth } = require('./middleware/checkAuth');
const { SendEmailToUser } = require('./utils/mailSender');
const { otpData } = require('./models/otp');
const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());
app.use(cors())
app.use(session({
    secret: process.env.JWT_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        maxAge: 1000 * 60 * 5,
        httpOnly: true
    }
}))
app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, '/views'))
app.use(express.static(path.join(__dirname, '/public')))
connectDB();

app.get("/login", (req, res) => {
    res.render("index.ejs");
});

app.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required' })
        }
        const checkUser = await usersData.findOne({ username: username });
        if (!checkUser) {
            return res.status(400).json({ message: 'User not found' })
        }
        const isPasswordValid = await bcrypt.compare(password, checkUser.password);
        if (!isPasswordValid) {
            return res.status(400).json({ message: 'Invalid password' })
        }
        const token = jwt.sign({ firstName: checkUser.firstName, lastName: checkUser.lastName, email: checkUser.email, role: checkUser.role }, process.env.JWT_SECRET, { expiresIn: "1h" });
        console.log("JWT_SECRET:", process.env.JWT_SECRET);
        req.session.token = token;
        return res.json({ message: 'login done' })
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal server error' })
    }
})


app.get('/logout', checkAuth, (req, res) => {
    try {
        req.session.destroy(
            (err) => {
                if (err) {
                    return res.status(500).json({ message: "Error logging out" })
                }
                return res.json({ message: "Logout successful" })
            }
        )
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({ message: 'Internal server error' })
    }
})

app.get('/chat', checkAuth, async (req, res) => {
    try {
        const user = await usersData.findOne({ email: req.user.email })
        if (!user) {
            return res.status(404).send("User not found")
        }

        let friends = []; // نبدأ باراى فاضية
        if (user.friends) {
            // لو user.friends موجودة
            // هنمشي على كل مستخدم ونجيب اسمه بس
            friends = user.friends.map(f => f.name);
        }

        res.render('chat', { friends })
    } catch (err) {
        console.error(err)
        res.status(500).send("Server error")
    }
});

app.get('/forgot-password', (req, res) => {
    res.render('forgotPass.ejs')
})

app.post('/send-otp', async (req, res) => {
    try {
        const { email } = req.body
        if (!email) {
            return res.status(400).json({ message: "Email is required" })
        }

        const checkUser = await usersData.findOne({ email: email })
        if (!checkUser) {
            return res.status(400).json({ message: "email not found" })
        }

        const checkOtp = await otpData.findOne({ email: email, otp: req.body.otp })
        if (!checkOtp) {
            return res.status(400).json({ message: "Invalid or expired OTP" })
        }

        const generatedOtp = Math.floor(100000 + Math.random() * 900000)
        const addOtp = new otpData({ email: email, otp: generatedOtp.toString() })
        await addOtp.save()
        SendEmailToUser(email, "Your OTP Code", `Your OTP code is ${generatedOtp}. It is valid for 5 minutes.`)
        return res.json({ message: "OTP sent successfully" })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({ message: 'Internal server error' })
    }
})

app.get('/new-password', (req, res) => {
    res.render('newPass.ejs')
})

app.post('/new-password', async (req, res) => {
    try {
        const { email, otp, newPassword, confirmPassword } = req.body
        if (!email || !otp || !newPassword || !confirmPassword) {
            return res.status(400).json({ message: "All fields are required" })
        }

        const checkEmail = await otpData.findOne({ email: email })
        if (!checkEmail) {
            return res.status(400).json({ message: "Email not found or OTP expired" })
        }

        if (checkEmail.otp !== otp) {
            return res.status(400).json({ message: "Invalid OTP" })
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({ message: "Passwords do not match" })
        }

        const hashPassword = await bcrypt.hash(newPassword, 10)
        await usersData.updateOne({ email: email }, { password: hashPassword })
        await otpData.deleteOne({ email: email })
        return res.json({ message: "Password updated successfully" })
    }
    catch (error) {
        console.log(error)
        return res.status(500).json({ message: 'Internal server error' })
    }
})

app.all(/.*/, (req, res) => {
    res.status(404).render('404.ejs')
})



io.on("connection", (socket) => {

    socket.on("register", (username) => {
        users.set(username, socket.id);
        socket.username = username;
    });

    socket.on("private-message", ({ to, message }) => {
        io.to(to).emit("private-message", {
            from: socket.username,
            message,
        });
    });

    socket.on("disconnect", () => {
        console.log(`${socket.username} disconnected`);
    });
});

mongoose.connection.once("connected", () => {
    console.log("Connected to MongoDB...........");
    server.listen(3000, () => {
        console.log("Server running on http://localhost:3000..........");
    });

});

mongoose.connection.on("error", (err) => {
    console.log(err);
});


// postman test 
// http://localhost:3000/login
// http://localhost:3000/register
// http://localhost:3000/logout
// http://localhost:3000/chat
// http://localhost:3000/forgot-password
// http://localhost:3000/new-password

