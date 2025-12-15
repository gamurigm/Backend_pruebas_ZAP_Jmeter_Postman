const axios = require('axios');

const API_URL = 'http://localhost:3000/api';
let validToken = '';
let testReservationId = '';

// Colores para consola
const colors = {
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    cyan: '\x1b[36m',
    reset: '\x1b[0m'
};

function logResult(testName, passed, expected, actual) {
    const status = passed ? `${colors.green}✅ PASS${colors.reset}` : `${colors.red}❌ FAIL${colors.reset}`;
    console.log(`\n${colors.cyan}═══════════════════════════════════════════${colors.reset}`);
    console.log(`${status} - ${testName}`);
    console.log(`${colors.yellow}Esperado:${colors.reset} ${expected}`);
    console.log(`${colors.yellow}Obtenido:${colors.reset} ${actual}`);
}

async function setup() {
    console.log(`\n${colors.cyan}🔧 CONFIGURACIÓN INICIAL${colors.reset}`);

    // Registrar usuario si no existe
    try {
        await axios.post(`${API_URL}/auth/register`, {
            username: 'securityTestUser',
            email: 'security@test.com',
            password: 'securePass123'
        });
        console.log('Usuario de prueba creado');
    } catch (error) {
        console.log('Usuario ya existe, continuando...');
    }

    // Login para obtener token válido
    const loginRes = await axios.post(`${API_URL}/auth/login`, {
        email: 'security@test.com',
        password: 'securePass123'
    });
    validToken = loginRes.data.token;
    console.log('Token válido obtenido');

    // Crear una reserva de prueba
    const resData = {
        room: 'Sala Test',
        date: '2024-10-21',
        startTime: '10:00 AM',
        endTime: '12:00 PM',
        purpose: 'Security Test'
    };
    const createRes = await axios.post(`${API_URL}/reservas`, resData, {
        headers: { 'x-auth-token': validToken }
    });
    testReservationId = createRes.data._id;
    console.log(`Reserva de prueba creada: ${testReservationId}`);
}

async function testA_AccesoSinToken() {
    const testName = 'a. Acceso a /api/reservas SIN TOKEN';
    try {
        await axios.get(`${API_URL}/reservas`);
        logResult(testName, false, 'HTTP 401', 'HTTP 200 (Acceso permitido - VULNERABILIDAD)');
        return false;
    } catch (error) {
        const status = error.response?.status;
        const msg = error.response?.data?.msg || '';
        const passed = status === 401 && msg.includes('token');
        logResult(testName, passed, 'HTTP 401 - "No hay token, autorización denegada"', `HTTP ${status} - "${msg}"`);
        return passed;
    }
}

async function testB_TokenInvalido() {
    const testName = 'b. Acceso con TOKEN INVÁLIDO';
    try {
        await axios.get(`${API_URL}/reservas`, {
            headers: { 'x-auth-token': 'este_token_es_completamente_invalido_12345' }
        });
        logResult(testName, false, 'HTTP 401', 'HTTP 200 (Token inválido aceptado - VULNERABILIDAD)');
        return false;
    } catch (error) {
        const status = error.response?.status;
        const msg = error.response?.data?.msg || '';
        const passed = status === 401 && msg.includes('no es válido');
        logResult(testName, passed, 'HTTP 401 - "Token no es válido"', `HTTP ${status} - "${msg}"`);
        return passed;
    }
}

async function testC_BorrarReservaOtroUsuario() {
    const testName = 'c. Borrar reserva de OTRO USUARIO';

    // Primero crear otro usuario
    try {
        await axios.post(`${API_URL}/auth/register`, {
            username: 'otherUser',
            email: 'other@test.com',
            password: 'otherPass123'
        });
    } catch (error) {
        // Usuario ya existe
    }

    // Login como el otro usuario
    const loginRes = await axios.post(`${API_URL}/auth/login`, {
        email: 'other@test.com',
        password: 'otherPass123'
    });
    const otherToken = loginRes.data.token;

    // Intentar borrar la reserva del primer usuario usando el token del segundo
    try {
        await axios.delete(`${API_URL}/reservas/${testReservationId}`, {
            headers: { 'x-auth-token': otherToken }
        });
        logResult(testName, false, 'HTTP 401', 'HTTP 200 (Borrado exitoso - VULNERABILIDAD CRÍTICA)');
        return false;
    } catch (error) {
        const status = error.response?.status;
        const msg = error.response?.data?.msg || '';
        const passed = status === 401 && msg.includes('No autorizado');
        logResult(testName, passed, 'HTTP 401 - "No autorizado para eliminar esta reserva"', `HTTP ${status} - "${msg}"`);
        return passed;
    }
}

async function runSecurityTests() {
    console.log(`\n${colors.cyan}╔═══════════════════════════════════════════════════════════╗${colors.reset}`);
    console.log(`${colors.cyan}║     PRUEBAS DE SEGURIDAD BÁSICA - API BIBLIOTECA          ║${colors.reset}`);
    console.log(`${colors.cyan}╚═══════════════════════════════════════════════════════════╝${colors.reset}`);

    try {
        await setup();

        const results = {
            a: await testA_AccesoSinToken(),
            b: await testB_TokenInvalido(),
            c: await testC_BorrarReservaOtroUsuario()
        };

        // Resumen
        console.log(`\n${colors.cyan}═══════════════════════════════════════════${colors.reset}`);
        console.log(`${colors.cyan}📊 RESUMEN DE RESULTADOS${colors.reset}`);
        console.log(`${colors.cyan}═══════════════════════════════════════════${colors.reset}`);

        const passed = Object.values(results).filter(r => r).length;
        const total = Object.keys(results).length;

        console.log(`\nPruebas pasadas: ${passed}/${total}`);

        if (passed === total) {
            console.log(`\n${colors.green}🔒 TODAS LAS PRUEBAS DE SEGURIDAD PASARON${colors.reset}`);
            console.log('El sistema rechaza correctamente accesos no autorizados.');
        } else {
            console.log(`\n${colors.red}⚠️  ALGUNAS PRUEBAS FALLARON${colors.reset}`);
            console.log('Revisar las vulnerabilidades detectadas.');
        }

    } catch (error) {
        console.error(`${colors.red}Error ejecutando pruebas:${colors.reset}`, error.message);
        console.log('\nAsegúrate de que el servidor esté corriendo: node server.js');
    }
}

runSecurityTests();
