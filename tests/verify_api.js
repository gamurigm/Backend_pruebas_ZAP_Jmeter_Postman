const axios = require('axios');

const API_URL = 'http://localhost:3000/api';
let token = '';
let userId = '';
let reservationId = '';

async function verify() {
    console.log('--- Iniciando Verificación de API ---');

    // 1. Registro
    try {
        console.log('\n1. Intentando Registrar Usuario...');
        const regRes = await axios.post(`${API_URL}/auth/register`, {
            username: 'verifyUser',
            email: 'verify@test.com',
            password: 'verifyPass123'
        });
        console.log('✅ Registro Exitoso:', regRes.data);
    } catch (error) {
        if (error.response && error.response.status === 400) {
            console.log('ℹ️ El usuario ya existe, continuando...');
        } else {
            console.error('❌ Error en Registro:', error.message);
        }
    }

    // 2. Login
    try {
        console.log('\n2. Intentando Login...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'verify@test.com',
            password: 'verifyPass123'
        });
        token = loginRes.data.token; // Guardar token
        console.log('✅ Login Exitoso. Token recibido.');
    } catch (error) {
        console.error('❌ Error en Login:', error.message);
        return;
    }

    // 3. Crear Reserva
    try {
        console.log('\n3. Intentando Crear Reserva...');
        const resData = {
            room: 'Sala de Verificación',
            date: '2024-10-21', // Lunes
            startTime: '10:00 AM',
            endTime: '12:00 PM'
        };
        const createRes = await axios.post(`${API_URL}/reservas`, resData, {
            headers: { 'x-auth-token': token }
        });
        reservationId = createRes.data._id;
        console.log('✅ Reserva Creada:', createRes.data);
    } catch (error) {
        console.error('❌ Error creando reserva:', error.response ? error.response.data : error.message);
    }

    // 4. Listar Reservas
    try {
        console.log('\n4. Intentando Listar Reservas...');
        const listRes = await axios.get(`${API_URL}/reservas`, {
            headers: { 'x-auth-token': token }
        });
        console.log('✅ Listado de Reservas:', listRes.data);
    } catch (error) {
        console.error('❌ Error listando reservas:', error.message);
    }

    console.log('\n--- Verificación Completada ---');
}

verify();
