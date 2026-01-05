require('dotenv').config();
// Trigger restart
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const nodemailer = require('nodemailer'); // Added

// Import Models
const Student = require('./models/Student');
const Admin = require('./models/Admin');
const Notice = require('./models/Notice');

const app = express();
const PORT = process.env.PORT || 5000;
const SECRET_KEY = process.env.SECRET_KEY || 'star-tuition-fallback-secret';

// Email Transporter (Configure in .env)
const transporter = nodemailer.createTransport({
    service: 'gmail', // or 'smtp.ethereal.email' for testing
    auth: {
        user: process.env.EMAIL_USER, // e.g. 'star.tuition.official@gmail.com'
        pass: process.env.EMAIL_PASS  // App Password
    }
});

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/star-tuition')
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error('MongoDB connection error:', err));

// Middleware to verify token
const verifyToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];
    if (!token) return res.status(403).json({ message: 'No token provided' });

    jwt.verify(token, SECRET_KEY, (err, decoded) => {
        if (err) return res.status(401).json({ message: 'Unauthorized' });
        req.user = decoded;
        next();
    });
};

// ================= AUTH ROUTES =================
app.post('/api/auth/login', async (req, res) => {
    const { id, password, role } = req.body;

    try {
        if (role === 'admin') {
            const admin = await Admin.findOne({ username: id });
            if (admin && bcrypt.compareSync(password, admin.password)) {
                const token = jwt.sign({ id: admin.username, role: 'admin' }, SECRET_KEY, { expiresIn: '2h' });
                return res.json({ token, role: 'admin', user: { name: 'Admin' } });
            }
        } else {
            const student = await Student.findOne({ id: id });
            if (student && bcrypt.compareSync(password, student.password)) {
                const token = jwt.sign({ id: student.id, role: 'student' }, SECRET_KEY, { expiresIn: '2h' });
                const { password, ...userWithoutPassword } = student.toObject();
                return res.json({ token, role: 'student', user: userWithoutPassword });
            }
        }
        return res.status(401).json({ message: 'Invalid credentials' });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// ================= STUDENT MANAGEMENT ROUTES =================

// Get ALL Students (Admin)
app.get('/api/students', verifyToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });
    try {
        const students = await Student.find({}, '-password');
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching students' });
    }
});

// Create Student (Admin)
app.post('/api/students', verifyToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });

    const { name, class: className, batch, subjects, password } = req.body;

    if (!name || !password) {
        return res.status(400).json({ message: 'Name and Password are required' });
    }

    try {
        const lastStudent = await Student.findOne().sort({ id: -1 });
        let newId = 'ST001';

        if (lastStudent && lastStudent.id) {
            const lastNum = parseInt(lastStudent.id.replace('ST', ''));
            const num = lastNum + 1;
            newId = `ST${num.toString().padStart(3, '0')}`;
        }

        console.log(`Creating student ${newId}`);
        const hashedPassword = bcrypt.hashSync(password, 10);

        const newStudent = new Student({
            id: newId,
            password: hashedPassword,
            name,
            class: className,
            batch,
            subjects,
            profilePicture: req.body.profilePicture || '',
            attendance: 0,
            results: [],
            notes: [],
            answerSheets: []
        });

        await newStudent.save();
        const { password: _, ...studentInfo } = newStudent.toObject();
        res.status(201).json({ message: 'Student created successfully', student: studentInfo });
    } catch (error) {
        console.error('Create student error:', error);
        res.status(500).json({ message: 'Error creating student', error: error.message });
    }
});

// Bulk Create Students (Admin)
app.post('/api/students/bulk', verifyToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });

    const { students } = req.body; // Expects array of objects
    if (!students || !Array.isArray(students) || students.length === 0) {
        return res.status(400).json({ message: 'No student data provided' });
    }

    const createdStudents = [];
    const failedStudents = [];
    const credentials = []; // For CSV generation

    try {
        // Find last ID for auto-increment start
        let lastStudent = await Student.findOne().sort({ id: -1 });
        let lastNum = 0;
        if (lastStudent && lastStudent.id) {
            lastNum = parseInt(lastStudent.id.replace('ST', ''));
        }

        for (const s of students) {
            if (!s.name) {
                failedStudents.push({ ...s, reason: 'Name missing' });
                continue;
            }

            // Generate ID
            lastNum++;
            const newId = `ST${lastNum.toString().padStart(3, '0')}`;

            // Generate Password (auto if missing)
            const plainPassword = s.password || Math.random().toString(36).slice(-8);
            const hashedPassword = bcrypt.hashSync(plainPassword, 10);

            // Create object
            const newStudent = new Student({
                id: newId,
                password: hashedPassword,
                name: s.name,
                email: s.email || '', // Save email
                class: s.class || '',
                batch: s.batch || '',
                subjects: s.subjects ? s.subjects.split(',').map(sub => sub.trim()) : [],
                profilePicture: '',
                attendance: 0,
                results: [],
                notes: [],
                answerSheets: []
            });

            try {
                await newStudent.save();
                createdStudents.push(newStudent);
                credentials.push({ id: newId, name: s.name, password: plainPassword });

                // Send Welcome Email
                if (s.email && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
                    const mailOptions = {
                        from: process.env.EMAIL_USER,
                        to: s.email,
                        subject: 'Welcome to Star Tuition - Your Login Credentials',
                        text: `
Hello ${s.name},

Welcome to Star Tuition! Here are your login details for the Student Portal:

User ID: ${newId}
Password: ${plainPassword}

Please log in at the student portal and change your password if you wish.

Best regards,
Star Tuition Team
                        `
                    };
                    transporter.sendMail(mailOptions).catch(err => console.error(`Failed to send email to ${s.email}:`, err));
                }
            } catch (err) {

                failedStudents.push({ ...s, reason: err.message });
                // If ID duplicate error (unlikely due to serial), we might just fail this one.
                // But in loop, if we fail, we should probably not increment lastNum? 
                // Actually, if save fails, next loop will reuse same lastNum if we don't be careful.
                // But here we incremented lastNum locally. So next iteration uses next ID. 
                // MongoDB unique index on ID would prevent dupe.
            }
        }

        // Generate Credentials CSV
        let csvContent = 'Student ID,Name,Password\n';
        credentials.forEach(c => {
            csvContent += `${c.id},${c.name},${c.password}\n`;
        });

        res.json({
            message: 'Bulk processing complete',
            count: createdStudents.length,
            failed: failedStudents.length,
            credentialsCsv: csvContent
        });

    } catch (error) {
        console.error('Bulk upload error:', error);
        res.status(500).json({ message: 'Server error during bulk upload' });
    }
});

// Update Student (Admin - mostly for Password Reset)
app.put('/api/students/:id', verifyToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });
    const { password } = req.body;

    try {
        const student = await Student.findOne({ id: req.params.id });
        if (!student) return res.status(404).json({ message: 'Student not found' });

        if (password) {
            student.password = bcrypt.hashSync(password, 10);
        }

        if (req.body.profilePicture !== undefined) {
            student.profilePicture = req.body.profilePicture;
        }

        // We can add other field updates here later if needed

        await student.save();
        res.json({ message: 'Student updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating student' });
    }
});

// Contact Endpoint (Public)
app.post('/api/contact', async (req, res) => {
    const { name, email, message, phone, studentClass, subject } = req.body;

    if (!name || !message) {
        return res.status(400).json({ message: 'Name and Message are required' });
    }

    try {
        const mailOptions = {
            from: process.env.EMAIL_USER, // Sender address
            to: process.env.EMAIL_ABUSE_TO || process.env.EMAIL_USER, // Receiver (Admin)
            subject: `New Admission Enquiry from ${name}`,
            text: `
                Name: ${name}
                Phone: ${phone || 'Not provided'}
                Email: ${email || 'Not provided'}
                Class: ${studentClass || 'Not specified'}
                Subject: ${subject || 'Not specified'}
                
                Message:
                ${message}
            `
        };

        // Only try to send if credentials exist
        if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
            await transporter.sendMail(mailOptions);
            res.json({ message: 'Message sent successfully!' });
        } else {
            console.log('Email credentials missing. Logged message:', mailOptions);
            res.json({ message: 'Message logged (Email not configured)' });
        }

    } catch (error) {
        console.error('Email error:', error);
        res.status(500).json({ message: 'Failed to send email' });
    }
});

// Delete Student (Admin)
app.delete('/api/students/:id', verifyToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });
    try {
        await Student.findOneAndDelete({ id: req.params.id });
        res.json({ message: 'Student deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting student' });
    }
});

// Student Profile (For Student Portal)
app.get('/api/student/profile', verifyToken, async (req, res) => {
    if (req.user.role !== 'student') return res.status(403).json({ message: 'Access denied' });
    try {
        const student = await Student.findOne({ id: req.user.id });
        if (!student) return res.status(404).json({ message: 'Student not found' });
        const { password, ...userWithoutPassword } = student.toObject();
        res.json(userWithoutPassword);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// ================= NOTICE ROUTES =================

app.get('/api/notices', async (req, res) => {
    try {
        const notices = await Notice.find().sort({ createdAt: -1 });
        res.json(notices);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching notices' });
    }
});

app.post('/api/notices', verifyToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });
    const { title, type, content } = req.body;
    try {
        const newNotice = new Notice({
            title,
            type,
            content,
            date: new Date().toISOString().split('T')[0]
        });
        await newNotice.save();
        res.json(newNotice);
    } catch (error) {
        res.status(500).json({ message: 'Error creating notice' });
    }
});

app.delete('/api/notices/:id', verifyToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });
    try {
        await Notice.findByIdAndDelete(req.params.id);
        res.json({ message: 'Notice deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting notice' });
    }
});

// ================= FILE UPLOAD ROUTES =================

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ storage: storage });
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const updateStudentArray = async (studentId, arrayName, item) => {
    // Helper to find student (or ALL) and push to array
    if (studentId === 'ALL') {
        throw new Error('Cannot use updateStudentArray for ALL. Use bulk update.');
    }
    const student = await Student.findOne({ id: studentId });
    if (!student) throw new Error('Student not found');
    if (!student[arrayName]) student[arrayName] = [];
    student[arrayName].push(item);
    await student.save();
    return student;
};

// General Upload
app.post('/api/admin/upload', upload.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({ message: 'File uploaded successfully', url: fileUrl, filename: req.file.filename });
});

// Add Result
app.post('/api/admin/add-result', verifyToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });
    const { studentId, testName, date, total, maxMarks, subjects, feedback } = req.body;

    if (!studentId || !testName || !maxMarks) return res.status(400).json({ message: 'Missing fields' });

    try {
        const percentage = Math.round((total / maxMarks) * 100);
        let grade = percentage >= 90 ? 'A+' : percentage >= 80 ? 'A' : percentage >= 70 ? 'B' : percentage >= 60 ? 'C' : 'F';

        const resultObj = {
            testName,
            date: date || new Date().toISOString().split('T')[0],
            subjects: subjects || {},
            total: parseInt(total),
            maxMarks: parseInt(maxMarks),
            percentage,
            grade,
            feedback: feedback || 'Keep working hard!'
        };

        await updateStudentArray(studentId, 'results', resultObj);
        res.json({ message: 'Result added successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add Study Note
app.post('/api/admin/add-note', verifyToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });
    const { studentId, title, subject, fileUrl } = req.body;

    if (!studentId || !title || !fileUrl) return res.status(400).json({ message: 'Missing fields' });

    try {
        const noteObj = {
            id: Date.now(),
            title,
            subject,
            date: new Date().toISOString().split('T')[0],
            url: fileUrl
        };

        if (studentId === 'ALL') {
            await Student.updateMany({}, { $push: { notes: noteObj } });
        } else {
            await updateStudentArray(studentId, 'notes', noteObj);
        }
        res.json({ message: 'Study note shared successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add Answer Sheet
app.post('/api/admin/add-answersheet', verifyToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });
    const { studentId, subject, testName, fileUrl } = req.body;

    if (!studentId || !fileUrl) return res.status(400).json({ message: 'Missing fields' });

    try {
        const sheetObj = {
            id: Date.now(),
            subject,
            testName,
            date: new Date().toISOString().split('T')[0],
            url: fileUrl,
            status: 'Checked'
        };

        await updateStudentArray(studentId, 'answerSheets', sheetObj);
        res.json({ message: 'Answer sheet returned successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ================= ATTENDANCE ROUTES =================

// Get Attendance for a specific date (and optional filters)
app.get('/api/admin/attendance', verifyToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });
    const { date, class: className, batch } = req.query;

    if (!date) return res.status(400).json({ message: 'Date is required' });

    try {
        const query = {};
        if (className) query.class = className;
        if (batch) query.batch = batch;

        const students = await Student.find(query, 'id name class batch attendanceHistory');

        // Map response to include status for the requested date
        const attendanceData = students.map(student => {
            const record = student.attendanceHistory?.find(r => r.date === date);
            return {
                id: student.id,
                name: student.name,
                class: student.class,
                batch: student.batch,
                status: record ? record.status : null // Null implies not marked yet
            };
        });

        res.json(attendanceData);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching attendance' });
    }
});

// Bulk Mark Attendance
app.post('/api/admin/attendance', verifyToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });
    const { date, records } = req.body; // records: [{ studentId: 'ST001', status: 'Present' }]

    if (!date || !records || !Array.isArray(records)) {
        return res.status(400).json({ message: 'Invalid data format' });
    }

    try {
        const bulkOps = records.map(record => {
            return {
                updateOne: {
                    filter: { id: record.studentId },
                    update: {
                        // Pull existing record for this date to avoid duplicates (naive approach)
                        // Then push new record. 
                        // A better way with Mongo 4.2+ is pipelined updates, but for simplicity:
                        // We will just $pull then $push in code logic or use $set if we modeled it as a Map.
                        // Since array filters are complex, let's use a simpler approach:
                        // We'll update the students individually for now or use a smart update.
                        // Actually, let's just push. To prevent duplicates, we should pull first.
                    }
                }
            };
        });

        // Since bulk pulling specific array element by field in one go is tricky without strict schema or $pull,
        // let's iterate and save. It's slower but safer for this scale.
        for (const record of records) {
            const student = await Student.findOne({ id: record.studentId });
            if (student) {
                // Remove existing entry for this date
                if (student.attendanceHistory) {
                    student.attendanceHistory = student.attendanceHistory.filter(h => h.date !== date);
                } else {
                    student.attendanceHistory = [];
                }

                // Add new entry
                student.attendanceHistory.push({ date, status: record.status });

                // Update aggregate attendance count (approximated as total present days)
                // Or just keep history. usage: user wants to see percentage?
                // Let's recalc percentage or count on the fly.
                // For legacy 'attendance' field (number), let's increment it if Present?
                // For consistency, let's just rely on history array for future.
                // But to support existing 'attendance' field which might be used elsewhere:
                const presentDays = student.attendanceHistory.filter(h => h.status === 'Present').length;
                const totalDays = student.attendanceHistory.length;

                // Calculate percentage (default to 100% if no days recorded yet, or 0%? User asked for 100% start)
                // "attendance should be 100% and as the student is absent the attendance should be down" -> implies 100% start.
                let percentage = 100;
                if (totalDays > 0) {
                    percentage = Math.round((presentDays / totalDays) * 100);
                }

                student.attendance = percentage;

                await student.save();
            }
        }

        res.json({ message: 'Attendance updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error saving attendance' });
    }
});

// Serve static files from the React frontend app
app.use(express.static(path.join(__dirname, '../dist')));

// Anything that doesn't match the above, send back index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../dist/index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

