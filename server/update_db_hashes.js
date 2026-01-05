const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'db.json');
const data = fs.readFileSync(dbPath, 'utf8');
const db = JSON.parse(data);

// Update Admin
const adminPass = 'adminpassword';
const adminHash = bcrypt.hashSync(adminPass, 10);
db.admins[0].password = adminHash;
console.log('Updated Admin Hash');

// Update Student
const studentPass = 'password123';
const studentHash = bcrypt.hashSync(studentPass, 10);
db.students[0].password = studentHash;
console.log('Updated Student Hash');

fs.writeFileSync(dbPath, JSON.stringify(db, null, 4));
console.log('db.json updated successfully');
