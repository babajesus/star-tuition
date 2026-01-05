const bcrypt = require('bcryptjs');
const adminHash = '$2b$10$yQdTPXeQxTQeOVfEY6nMXO2m17vbwPUUh26k7ElxDI0KuiHAlASzXO';
const pass = 'adminpassword';
console.log('Admin Match:', bcrypt.compareSync(pass, adminHash));

const studentHash = '$2b$10$wxJQ9hnu4Xii1gwIjILSe.5ixSwFicrrKuFiw/FvKqg.hFhWNeOUkK';
const studentPass = 'password123';
console.log('Student Match:', bcrypt.compareSync(studentPass, studentHash));
