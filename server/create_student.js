require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Student = require('./models/Student');

const createStudent = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const newId = 'ST001';

        // Check if student exists
        const existing = await Student.findOne({ id: newId });
        if (existing) {
            console.log(`Student ${newId} already exists`);
            process.exit(0);
        }

        const hashedPassword = bcrypt.hashSync('Student@123', 10);
        const newStudent = new Student({
            id: newId,
            password: hashedPassword,
            name: 'Test Student',
            class: '10th',
            batch: 'Morning',
            subjects: ['Math', 'Science'],
            results: [],
            notes: [],
            answerSheets: []
        });

        await newStudent.save();
        console.log(`SUCCESS: Created student ${newId}`);
        process.exit(0);
    } catch (error) {
        console.error('Error creating student:', error);
        process.exit(1);
    }
};

createStudent();
