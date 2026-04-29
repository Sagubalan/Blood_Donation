const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const path = require('path');
const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Email configuration (use your EmailJS or SMTP service)
const transporter = nodemailer.createTransporter({
    service: 'gmail',
    auth: {
        user: 'your-email@gmail.com', // Replace with your email
        pass: 'your-app-password'     // Replace with your app password
    }
});

// In-memory storage (use MongoDB in production)
let donors = [];
let requests = [];

// Routes
app.post('/api/register', async (req, res) => {
    try {
        const donor = req.body;
        
        // Save donor
        donors.push(donor);
        
        // Send confirmation email
        const mailOptions = {
            from: 'your-email@gmail.com',
            to: donor.email,
            subject: 'Blood Donor Registration Confirmed',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #d32f2f;">🎉 Registration Successful!</h2>
                    <p>Dear <strong>${donor.fullName}</strong>,</p>
                    <p>Thank you for registering as a blood donor. Your details have been saved successfully.</p>
                    <div style="background: #f8f9fa; padding: 20px; border-radius: 10px; margin: 20px 0;">
                        <h3>Your Profile:</h3>
                        <p><strong>Blood Group:</strong> ${donor.bloodGroup}</p>
                        <p><strong>Location:</strong> ${donor.city}</p>
                        <p><strong>Status:</strong> ${donor.availability}</p>
                        <p><strong>Mobile:</strong> ${donor.mobile}</p>
                    </div>
                    <p>You will receive emergency requests when nearby patients need your blood group.</p>
                    <p style="color: #d32f2f; font-weight: bold;">You are a HERO! 💉❤️</p>
                    <hr>
                    <p style="color: #666; font-size: 12px;">
                        Blood Donor Finder System<br>
                        Save Lives, Donate Blood
                    </p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        
        res.json({ success: true, message: 'Registration successful and email sent!' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ success: false, message: 'Registration failed' });
    }
});

app.get('/api/donors', (req, res) => {
    res.json(donors);
});

app.post('/api/search', (req, res) => {
    const { bloodGroup, location } = req.body;
    const filtered = donors.filter(donor => 
        donor.bloodGroup === bloodGroup &&
        donor.availability === 'Available' &&
        (!location || donor.city.toLowerCase().includes(location.toLowerCase()))
    );
    res.json(filtered);
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});