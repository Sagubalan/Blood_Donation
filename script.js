 // Global donors array (in production, this would be a database)
let donors = JSON.parse(localStorage.getItem('donors')) || [];
let requests = JSON.parse(localStorage.getItem('requests')) || [];

// Registration Form
const donorForm = document.getElementById('donorForm');
if (donorForm) {
    donorForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = {
            fullName: document.getElementById('fullName').value,
            age: document.getElementById('age').value,
            gender: document.getElementById('gender').value,
            bloodGroup: document.getElementById('bloodGroup').value,
            mobile: document.getElementById('mobile').value,
            email: document.getElementById('email').value,
            address: document.getElementById('address').value,
            city: document.getElementById('city').value,
            location: document.getElementById('location').value || 'Not specified',
            lastDonation: document.getElementById('lastDonation').value || 'Never',
            availability: document.getElementById('availability').value,
            medicalFitness: document.getElementById('medicalFitness').checked,
            id: Date.now().toString(),
            registeredAt: new Date().toISOString()
        };

        try {
            // Send to backend (EmailJS in production)
            const response = await fetch('http://localhost:3000/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                donors.push(formData);
                localStorage.setItem('donors', JSON.stringify(donors));
                
                showMessage('Registration successful! Confirmation email sent.', 'success');
                donorForm.reset();
            } else {
                throw new Error('Registration failed');
            }
        } catch (error) {
            // Fallback: Save locally and show EmailJS message
            donors.push(formData);
            localStorage.setItem('donors', JSON.stringify(donors));
            showMessage('Registration saved locally. Email service temporarily unavailable.', 'success');
            donorForm.reset();
        }
    });
}

// Search Form
const searchForm = document.getElementById('searchForm');
if (searchForm) {
    searchForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const bloodGroup = document.getElementById('searchBloodGroup').value;
        const location = document.getElementById('searchLocation').value.toLowerCase();
        
        const filteredDonors = donors.filter(donor => 
            donor.bloodGroup === bloodGroup &&
            (location === '' || donor.city.toLowerCase().includes(location) || donor.location.toLowerCase().includes(location)) &&
            donor.availability === 'Available'
        );
        
        displaySearchResults(filteredDonors);
    });
}

 function displaySearchResults(donors) {
    const container = document.getElementById('resultsContainer');
    const list = document.getElementById('donorsList');
    const count = document.getElementById('resultsCount');
    const noResults = document.getElementById('noResults');
    
    count.textContent = donors.length;
    
    if (donors.length === 0) {
        container.style.display = 'none';
        noResults.style.display = 'block';
        return;
    }
    
    noResults.style.display = 'none';
    container.style.display = 'block';
    
    // 🔥 WHATSAPP + CALL BUTTONS
    list.innerHTML = donors.map(donor => `
        <div class="donor-card whatsapp-card">
            <div class="donor-info">
                <h4>${donor.fullName}</h4>
                <div class="donor-meta">
                    <span><i class="fas fa-tint"></i> ${donor.bloodGroup}</span>
                    <span><i class="fas fa-map-marker-alt"></i> ${donor.city}</span>
                    <span class="donor-status status-available">${donor.availability}</span>
                </div>
            </div>
            <div class="donor-buttons">
                <!-- 📞 PHONE CALL -->
                <a href="tel:+91${donor.mobile}" class="contact-btn call-btn" title="Call ${donor.mobile}">
                    <i class="fas fa-phone"></i> Call
                </a>
                <!-- 💬 WHATSAPP BUTTON -->
                <a href="https://wa.me/91${donor.mobile}?text=Hi%20${donor.fullName}%0A%0AI%20urgently%20need%20${donor.bloodGroup}%20blood%20group%0A%0APlease%20contact%20me%%F0%9F%A5%89" 
                   class="contact-btn whatsapp-btn" target="_blank" title="WhatsApp ${donor.mobile}">
                    <i class="fab fa-whatsapp"></i> WhatsApp
                </a>
                <!-- MUST have this LINE in displaySearchResults -->
<a href="mailto:${donor.email || ''}?subject=URGENT%20Blood%20Request%20-${donor.bloodGroup}&body=Dear%20${encodeURIComponent(donor.fullName)}..." 
   class="contact-btn email-btn" title="Email ${donor.email}">
    <i class="fas fa-envelope"></i>
    <span>Email</span>
</a>
            </div>
            <div class="donor-mobile">${donor.mobile}</div>
        </div>
    `).join('');
}


// Admin Panel
function initAdmin() {
    updateAdminStats();
    loadAdminDonors();
    loadAdminRequests();
    
    // Tab functionality
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            
            this.classList.add('active');
            document.getElementById(this.dataset.tab + 'Tab').classList.add('active');
        });
    });
}

function updateAdminStats() {
    document.getElementById('totalDonors').textContent = donors.length;
    document.getElementById('activeRequests').textContent = requests.length;
    document.getElementById('availableToday').textContent = 
        donors.filter(d => d.availability === 'Available').length;
}

function loadAdminDonors() {
    const tbody = document.getElementById('adminDonorsList');
    tbody.innerHTML = donors.map(donor => `
        <tr>
            <td>${donor.fullName}</td>
            <td>${donor.bloodGroup}</td>
            <td>${donor.city}</td>
            <td>${donor.availability}</td>
            <td>${donor.mobile}</td>
            <td>
                <button class="btn btn-primary" onclick="approveDonor('${donor.id}')">
                    <i class="fas fa-check"></i> Approve
                </button>
            </td>
        </tr>
    `).join('');
}

function loadAdminRequests() {
    const tbody = document.getElementById('adminRequestsList');
    tbody.innerHTML = requests.map(req => `
        <tr>
            <td>${req.patientName}</td>
            <td>${req.bloodGroup}</td>
            <td>${req.hospitalName}</td>
            <td>${req.contact}</td>
            <td>${req.status || 'Pending'}</td>
            <td>
                <button class="btn btn-primary" onclick="resolveRequest('${req.id}')">
                    <i class="fas fa-check"></i> Resolve
                </button>
            </td>
        </tr>
    `).join('');
}

function approveDonor(id) {
    alert('Donor approved!');
}

function resolveRequest(id) {
    alert('Request resolved!');
}

// Utility Functions
function showMessage(message, type) {
    const successMsg = document.getElementById('successMessage');
    const errorMsg = document.getElementById('errorMessage');
    
    if (type === 'success') {
        successMsg.style.display = 'block';
        errorMsg.style.display = 'none';
        setTimeout(() => {
            successMsg.style.display = 'none';
        }, 5000);
    } else {
        errorMsg.textContent = message;
        errorMsg.style.display = 'block';
        successMsg.style.display = 'none';
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Navbar active link
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(link => {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        }
    });
    
    // Initialize admin if on admin page
    if (document.querySelector('.admin-section')) {
        initAdmin();
    }
});