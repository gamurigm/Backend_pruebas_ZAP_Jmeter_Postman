const mongoose = require('mongoose');

const ReservationSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    room: {
        type: String,
        required: true
    },
    date: {
        type: String, // Format: YYYY-MM-DD
        required: true
    },
    startTime: {
        type: String, // Format: HH:MM AM/PM
        required: true
    },
    endTime: {
        type: String, // Format: HH:MM AM/PM
        required: true
    },
    purpose: {
        type: String,
        required: true // New mandatory field for Regression Test
    },
    status: {
        type: String,
        default: 'active'
    }
});

module.exports = mongoose.model('Reservation', ReservationSchema);
