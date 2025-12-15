const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Reservation = require('../models/Reservation');

// Helper to validate time format (12h AM/PM)
const isValidTimeFormat = (time) => {
    const regex = /^(0[1-9]|1[0-2]):[0-5][0-9] (AM|PM)$/;
    return regex.test(time);
};

// @route   GET api/reservas
// @desc    Obtener todas las reservas (del usuario)
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const reservations = await Reservation.find({ user: req.user.id });
        res.json(reservations);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Error en el servidor');
    }
});

// @route   GET api/reservas/disponibilidad
// @desc    Consultar disponibilidad de salas por fecha
// @access  Private
router.get('/disponibilidad', auth, async (req, res) => {
    const { date, room } = req.query;

    if (!date) {
        return res.status(400).json({ msg: 'Se requiere el parámetro date (YYYY-MM-DD)' });
    }

    try {
        // Build query
        const query = { date, status: 'active' };
        if (room) {
            query.room = room;
        }

        // Find existing reservations for that date/room
        const reservations = await Reservation.find(query).select('room startTime endTime');

        // Define all available rooms
        const allRooms = ['Sala 1', 'Sala 2', 'Sala 3', 'Sala 4', 'Sala 5'];

        // Define all time slots (9 AM to 9 PM)
        const allSlots = [
            '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
            '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM',
            '05:00 PM', '06:00 PM', '07:00 PM', '08:00 PM'
        ];

        // Build availability response
        const availability = {};
        const roomsToCheck = room ? [room] : allRooms;

        for (const r of roomsToCheck) {
            const roomReservations = reservations.filter(res => res.room === r);
            const occupiedSlots = roomReservations.map(res => res.startTime);
            availability[r] = {
                occupiedSlots,
                availableSlots: allSlots.filter(slot => !occupiedSlots.includes(slot))
            };
        }

        res.json({
            date,
            availability
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Error en el servidor');
    }
});

// @route   POST api/reservas
// @desc    Crear una reserva
// @access  Private
router.post('/', auth, async (req, res) => {
    const { room, date, startTime, endTime, purpose } = req.body;

    // Validación 1: Formato de hora (12h AM/PM)
    // "a. Cambio solicitado 1: ... solo el formato de 12 horas con AM/PM (ej. "03:30 PM")."
    if (!isValidTimeFormat(startTime) || !isValidTimeFormat(endTime)) {
        return res.status(400).json({
            msg: 'Formato de hora inválido. Debe ser HH:mm AM/PM (ej. 03:30 PM).'
        });
    }

    // Validación 2: Restricción de domingos
    // "b. Cambio solicitado 2: ... no se permitirán reservas los días domingos."
    // Asumiendo formato de fecha YYYY-MM-DD
    const reservationDate = new Date(date + 'T00:00:00'); // Append time to force local date context avoids UTC shift issues usually
    if (reservationDate.getDay() === 0) {
        return res.status(400).json({
            msg: 'No se permiten reservas los domingos'
        });
    }

    try {
        const newReservation = new Reservation({
            user: req.user.id,
            room,
            date,
            startTime,
            endTime,
            purpose // Added new field
        });

        const reservation = await newReservation.save();
        res.json(reservation);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Error en el servidor');
    }
});

// @route   PUT api/reservas/:id
// @desc    Actualizar una reserva
// @access  Private
router.put('/:id', auth, async (req, res) => {
    const { room, date, startTime, endTime, purpose } = req.body;

    try {
        let reservation = await Reservation.findById(req.params.id);

        if (!reservation) {
            return res.status(404).json({ msg: 'Reserva no encontrada' });
        }

        // Asegurar que el usuario sea el dueño de la reserva
        if (reservation.user.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'No autorizado para modificar esta reserva' });
        }

        // Validar formato de hora si se proporciona
        if (startTime && !isValidTimeFormat(startTime)) {
            return res.status(400).json({
                msg: 'Formato de hora inválido. Debe ser HH:mm AM/PM (ej. 03:30 PM).'
            });
        }
        if (endTime && !isValidTimeFormat(endTime)) {
            return res.status(400).json({
                msg: 'Formato de hora inválido. Debe ser HH:mm AM/PM (ej. 03:30 PM).'
            });
        }

        // Validar restricción de domingos si se cambia la fecha
        if (date) {
            const reservationDate = new Date(date + 'T00:00:00');
            if (reservationDate.getDay() === 0) {
                return res.status(400).json({
                    msg: 'No se permiten reservas los domingos'
                });
            }
        }

        // Actualizar campos
        if (room) reservation.room = room;
        if (date) reservation.date = date;
        if (startTime) reservation.startTime = startTime;
        if (endTime) reservation.endTime = endTime;
        if (purpose) reservation.purpose = purpose;

        await reservation.save();
        res.json(reservation);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Error en el servidor');
    }
});

// @route   DELETE api/reservas/:id
// @desc    Cancelar una reserva
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        let reservation = await Reservation.findById(req.params.id);

        if (!reservation) {
            return res.status(404).json({ msg: 'Reserva no encontrada' });
        }

        // Asegurar que el usuario sea el dueño de la reserva
        if (reservation.user.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'No autorizado para eliminar esta reserva' });
        }

        await Reservation.findByIdAndDelete(req.params.id);

        res.json({ msg: 'Reserva eliminada' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Error en el servidor');
    }
});

module.exports = router;
