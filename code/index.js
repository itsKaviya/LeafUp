const http = require('node:http');

const hostname = '127.0.0.1';
const port = 3000;

const server = http.createServer((req, res) => {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain');
  res.end('Hello, World!\n');
});

server.listen(port, hostname, () => {
  console.log(`Server running at http://${hostname}:${port}/`);
});

const express = require('express');
const path = require('path');
const mongoose = require('mongoose'); // Mongoose for MongoDB
const bcrypt = require('bcryptjs'); // For password hashing
const app = express();
const PORT = 3000;

// --- MONGODB CONNECTION CONFIGURATION ---
// IMPORTANT: Replace the connection string with your actual MongoDB URI.
// If running locally, it's often similar to the string below.
const MONGO_URI = 'mongodb://localhost:27017/leafup_db'; 

mongoose.connect(MONGO_URI, {
    // These options are standard recommendations for Mongoose 6+
    // useNewUrlParser: true, // No longer necessary in Mongoose 6+
    // useUnifiedTopology: true, // No longer necessary in Mongoose 6+
})
.then(() => console.log('Connected to MongoDB!'))
.catch(err => console.error('Error connecting to MongoDB:', err));


// --- DEFINE MONGODB SCHEMA (User Model) ---
const userSchema = new mongoose.Schema({
    role: { type: String, required: true, default: 'Student' },
    email: { type: String, required: true, unique: true },
    password_hash: { type: String, required: true },
    first_name: { type: String },
    last_name: { type: String },
    grade_level: { type: String },
    age: { type: Number },
    school_name: { type: String },
    parent_email: { type: String },
    created_at: { type: Date, default: Date.now }
});

// Pre-save hook to hash password before saving (optional but common)
// userSchema.pre('save', async function(next) {
//     if (this.isModified('password_hash')) {
//         this.password_hash = await bcrypt.hash(this.password_hash, 10);
//     }
//     next();
// });

const User = mongoose.model('User', userSchema);


// --- MIDDLEWARE ---
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json()); 
app.use(express.urlencoded({ extended: true })); 


// -------------------------------------------------------------
// A. SIGN-UP LOGIC (Insert New User into MongoDB)
// -------------------------------------------------------------
app.post('/signup', async (req, res) => {
    const { 
        'first-name': firstName, 
        'last-name': lastName,
        'signup-email': email, 
        'signup-password': password, 
        'grade-level': gradeLevel,
        age,
        'school-name': schoolName,
        'parent-email': parentEmail
    } = req.body;
    
    // Determine the role (You can get this from a hidden input or active tab state)
    const role = req.body.role || 'Student'; 

    if (!email || !password) {
        return res.status(400).send('Please fill in all required fields (Email and Password).');
    }

    try {
        // 1. Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).send('Email already registered. Please sign in.');
        }

        // 2. Hash the password securely
        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        // 3. Create a new User document
        const newUser = new User({
            role: role,
            email: email,
            password_hash: password_hash, // Store the hash
            first_name: firstName,
            last_name: lastName,
            grade_level: gradeLevel,
            age: age,
            school_name: schoolName,
            parent_email: parentEmail
        });

        // 4. Save user to MongoDB
        await newUser.save();
            
        console.log("New user created:", email);
        
        // **Success:** Redirect to the dashboard
        res.redirect('/dashboard');

    } catch (error) {
        console.error("Registration error:", error);
        res.status(500).send('An internal server error occurred during registration.');
    }
});


// -------------------------------------------------------------
// B. SIGN-IN LOGIC (Verify Credentials against MongoDB)
// -------------------------------------------------------------
app.post('/signin', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).send('Please enter both email and password.');
    }

    try {
        // 1. Find user by email
        const user = await User.findOne({ email });

        if (!user) {
            // User not found
            return res.status(401).send('Invalid email or password.');
        }

        // 2. Compare the plain password with the stored hash
        const isMatch = await bcrypt.compare(password, user.password_hash);

        if (isMatch) {
            console.log("Sign-in successful for:", email);
            
            // **Success:** Redirect to the dashboard, including the role
            return res.redirect(`/dashboard?role=${user.role}`);
        } else {
            // Password does not match
            return res.status(401).send('Invalid email or password.');
        }

    } catch (error) {
        console.error("Sign-in error:", error);
        res.status(500).send('An internal server error occurred during sign-in.');
    }
});


// -------------------------------------------------------------
// C. ROUTE HANDLERS (Unchanged)
// -------------------------------------------------------------

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/dashboard', (req, res) => {
    // This is where you'd normally check for an active session/token
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});


// Start the server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});