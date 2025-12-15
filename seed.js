require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');
const Reservation = require('./src/models/Reservation');

const seedData = async () => {
    try {
        // Conexión a la BD
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('🌱 Conectado a MongoDB...');

        // Limpiar base de datos
        await User.deleteMany({});
        await Reservation.deleteMany({});
        console.log('🧹 Datos anteriores eliminados.');

        // 1. Crear Usuarios
        const users = [];
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        // Usuario Admin/Test
        const user1 = await new User({
            username: 'admin',
            email: 'admin@test.com',
            password: hashedPassword
        }).save();
        users.push(user1);

        // Usuario Normal
        const user2 = await new User({
            username: 'estudiante',
            email: 'estudiante@test.com',
            password: hashedPassword
        }).save();
        users.push(user2);

        console.log(`👤 ${users.length} usuarios creados.`);

        // 2. Crear Reservas
        const reservations = [
            {
                user: user1._id,
                room: 'Sala de Conferencias',
                date: '2024-10-25',
                startTime: '08:00 AM',
                endTime: '10:00 AM',
                purpose: 'Reunión Directiva',
                status: 'active'
            },
            {
                user: user2._id,
                room: 'Sala de Estudio 1',
                date: '2024-10-26',
                startTime: '02:00 PM',
                endTime: '04:00 PM',
                purpose: 'Tesis',
                status: 'active'
            },
            {
                user: user1._id,
                room: 'Laboratorio de Cómputo',
                date: '2024-10-27',
                startTime: '09:00 AM',
                endTime: '11:00 AM',
                purpose: 'Clase Magistral',
                status: 'active'
            }
        ];

        await Reservation.insertMany(reservations);
        console.log(`📅 ${reservations.length} reservas creadas.`);

        console.log('✅ Carga de datos completada exitosamente.');
        process.exit();

    } catch (error) {
        console.error('❌ Error al cargar datos:', error);
        process.exit(1);
    }
};

seedData();
