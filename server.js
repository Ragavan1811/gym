import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());

// Helper to generate a dummy JWT
const generateToken = (user) => {
    const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const payload = btoa(JSON.stringify({
        id: user.id || "1",
        email: user.email,
        role: user.role,
        exp: Math.floor(Date.now() / 1000) + (60 * 60 * 24) // 24 hours
    }));
    const signature = "dummy_signature";
    return `${header}.${payload}.${signature}`;
};

// Mock User Database
const users = [
    {
        id: "1",
        name: "Demo User",
        email: "kumar@demo.com",
        password: "password", // In real app, this should be hashed
        role: "member"
    }
];

// Login Endpoint
app.post('/api/users/login', (req, res) => {
    const { email, password, role } = req.body;

    // For demo purposes, accept any login if it's not the specific demo account, 
    // or check against the mock db

    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        const token = generateToken(user);
        return res.json({
            success: true,
            message: "Login successful",
            data: {
                _id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: token
            }
        });
    }

    // If not found in mock db, just allow it as a new successful login for testing
    // creating a temporary user session
    const token = generateToken({ email, role });
    res.json({
        success: true,
        message: "Login successful (Mock)",
        data: {
            _id: Date.now().toString(),
            name: "Test User",
            email: email,
            role: role || "member",
            token: token
        }
    });
});

// Register Endpoint
app.post('/api/users/register', (req, res) => {
    const { email, password, name, role } = req.body;
    const token = generateToken({ email, role });

    res.json({
        success: true,
        message: "Registration successful",
        data: {
            _id: Date.now().toString(),
            name: name,
            email: email,
            role: role || "member",
            token: token
        }
    });
});

// Mock other endpoints to avoid errors
app.post('/api/trainers/login', (req, res) => {
    const { email, role } = req.body;
    const token = generateToken({ email, role: 'trainer' });
    res.json({
        success: true,
        message: 'Trainer Login Successful',
        data: {
            _id: 'trainer1',
            name: 'Mock Trainer',
            email,
            role: 'trainer',
            token
        }
    });
});

// Mock in-memory storage for membership
let userMembership = null;

app.get('/api/membership/plans', (req, res) => {
    res.json({
        success: true,
        data: [
            { _id: '1', name: 'Basic', price: 999, duration: 30, features: ['Gym Access', 'Locker'] },
            { _id: '2', name: 'Pro', price: 1999, duration: 90, features: ['Gym Access', 'Locker', 'Trainer'] },
            { _id: '3', name: 'Elite', price: 3999, duration: 180, features: ['Gym Access', 'Locker', 'Trainer', 'Spa'] }
        ]
    });
});

app.post('/api/membership/purchase', (req, res) => {
    const { planId, paymentMethod } = req.body;

    // Update the mock storage
    userMembership = {
        _id: Date.now().toString(),
        planId,
        status: 'active', // Set to active immediately for demo
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    };

    res.json({
        success: true,
        message: 'Plan purchased successfully',
        data: userMembership
    });
});

app.get('/api/membership/current', (req, res) => {
    res.json({
        success: true,
        data: userMembership
    });
});

app.post('/api/admin/payments', (req, res) => {
    res.json({
        success: true,
        message: 'Payment recorded',
        data: {
            _id: Date.now().toString(),
            ...req.body,
            status: 'completed',
            date: new Date()
        }
    });
});

app.listen(PORT, () => {
    console.log(`Mock Backend Server running on http://localhost:${PORT}`);
});
