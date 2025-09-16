const mongoose = require('mongoose');


const otpSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true
    },
    otp: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        expires: 300,
        default: Date.now
    }
})

const otpData = mongoose.model('otp', otpSchema);
module.exports = { otpData }