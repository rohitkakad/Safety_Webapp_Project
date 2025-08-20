document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.querySelector('.nav-links');
    const editProfileBtn = document.getElementById('editProfileBtn');
    const editProfileModal = document.getElementById('editProfileModal');
    const closeEditProfileModal = document.getElementById('closeEditProfileModal');
    const cancelEditProfile = document.getElementById('cancelEditProfile');
    const profileForm = document.getElementById('profileForm');
    const changePasswordBtn = document.getElementById('changePasswordBtn');
    const changePasswordModal = document.getElementById('changePasswordModal');
    const closeChangePasswordModal = document.getElementById('closeChangePasswordModal');
    const cancelChangePassword = document.getElementById('cancelChangePassword');
    const passwordForm = document.getElementById('passwordForm');
    const newPassword = document.getElementById('newPassword');
    const toggleCurrentPassword = document.getElementById('toggleCurrentPassword');
    const toggleNewPassword = document.getElementById('toggleNewPassword');
    const toggleConfirmNewPassword = document.getElementById('toggleConfirmNewPassword');
    const addEmergencyContactBtn = document.getElementById('addEmergencyContactBtn');
    const addContactModal = document.getElementById('addContactModal');
    const closeAddContactModal = document.getElementById('closeAddContactModal');
    const cancelAddContact = document.getElementById('cancelAddContact');
    const contactForm = document.getElementById('contactForm');
    const emergencyBtn = document.getElementById('emergencyBtn');
    const editAvatarBtn = document.getElementById('editAvatarBtn');
    const alertRadius = document.getElementById('alertRadius');
    const radiusValue = document.getElementById('radiusValue');
    const editSectionBtns = document.querySelectorAll('.edit-section-btn');

    // Mobile Navigation Toggle
    navToggle.addEventListener('click', function() {
        navLinks.classList.toggle('active');
    });

    // Edit Profile Modal
    editProfileBtn.addEventListener('click', function() {
        // In a real app, you would populate the form with current user data
        populateProfileForm();
        editProfileModal.style.display = 'flex';
    });

    closeEditProfileModal.addEventListener('click', function() {
        editProfileModal.style.display = 'none';
    });

    cancelEditProfile.addEventListener('click', function() {
        editProfileModal.style.display = 'none';
    });

    // Profile Form Submission
    profileForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // In a real app, you would send this data to your backend
        console.log('Profile form submitted:', {
            fullName: document.getElementById('editFullName').value,
            email: document.getElementById('editEmail').value,
            phone: document.getElementById('editPhone').value,
            dob: document.getElementById('editDob').value,
            gender: document.getElementById('editGender').value,
            address: document.getElementById('editAddress').value
        });
        
        // Simulate API call
        simulateProfileUpdate();
    });

    // Change Password Modal
    changePasswordBtn.addEventListener('click', function() {
        changePasswordModal.style.display = 'flex';
    });

    closeChangePasswordModal.addEventListener('click', function() {
        changePasswordModal.style.display = 'none';
    });

    cancelChangePassword.addEventListener('click', function() {
        changePasswordModal.style.display = 'none';
    });

    // Password Form Submission
    passwordForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmNewPassword = document.getElementById('confirmNewPassword').value;
        
        if (newPassword !== confirmNewPassword) {
            alert('New passwords do not match!');
            return;
        }
        
        // In a real app, you would validate and send this to your backend
        console.log('Password change requested');
        
        // Simulate API call
        simulatePasswordChange();
    });

    // Password Strength Checker
    newPassword.addEventListener('input', function() {
        checkPasswordStrength(this.value);
    });

    // Toggle Password Visibility
    toggleCurrentPassword.addEventListener('click', function() {
        togglePasswordVisibility(document.getElementById('currentPassword'), this);
    });

    toggleNewPassword.addEventListener('click', function() {
        togglePasswordVisibility(document.getElementById('newPassword'), this);
    });

    toggleConfirmNewPassword.addEventListener('click', function() {
        togglePasswordVisibility(document.getElementById('confirmNewPassword'), this);
    });

    // Add Emergency Contact Modal
    addEmergencyContactBtn.addEventListener('click', function() {
        addContactModal.style.display = 'flex';
    });

    closeAddContactModal.addEventListener('click', function() {
        addContactModal.style.display = 'none';
    });

    cancelAddContact.addEventListener('click', function() {
        addContactModal.style.display = 'none';
    });

    // Contact Form Submission
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const contactName = document.getElementById('contactName').value;
        const contactPhone = document.getElementById('contactPhone').value;
        const contactRelation = document.getElementById('contactRelation').value;
        const isPrimary = document.getElementById('primaryContact').checked;
        
        // In a real app, you would add this to your backend
        console.log('New emergency contact:', {
            name: contactName,
            phone: contactPhone,
            relation: contactRelation,
            isPrimary: isPrimary
        });
        
        // Simulate adding contact
        simulateAddContact(contactName, contactPhone, contactRelation, isPrimary);
    });

    // Emergency Button
    emergencyBtn.addEventListener('click', function() {
        // In a real app, this would trigger emergency protocols
        if (confirm('Are you sure you want to trigger an emergency alert?')) {
            alert('Emergency alert sent to your contacts!');
            // Here you would actually send the alert to your backend
        }
    });

    // Edit Avatar Button
    editAvatarBtn.addEventListener('click', function() {
        // In a real app, this would open a file picker to upload a new avatar
        alert('Avatar upload functionality would go here');
    });

    // Alert Radius Slider
    alertRadius.addEventListener('input', function() {
        radiusValue.textContent = `${this.value} km`;
    });

    // Section Edit Buttons
    editSectionBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const section = this.getAttribute('data-section');
            alert(`Edit functionality for ${section} would go here`);
        });
    });

    // Helper Functions
    function populateProfileForm() {
        // In a real app, you would fetch this data from your backend
        document.getElementById('editFullName').value = 'John Doe';
        document.getElementById('editEmail').value = 'john.doe@example.com';
        document.getElementById('editCountryCode').value = '+91';
        document.getElementById('editPhone').value = '9876543210';
        document.getElementById('editDob').value = '1990-01-15';
        document.getElementById('editGender').value = 'male';
        document.getElementById('editAddress').value = '123 Safety Street, Secure City, 560001';
    }

    function simulateProfileUpdate() {
        // Show loading state
        const submitBtn = profileForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
        
        // Simulate API call
        setTimeout(() => {
            // Update the displayed profile info
            document.getElementById('profileName').textContent = document.getElementById('editFullName').value;
            document.getElementById('profileEmail').textContent = document.getElementById('editEmail').value;
            document.getElementById('profilePhone').textContent = `${document.getElementById('editCountryCode').value} ${document.getElementById('editPhone').value}`;
            document.getElementById('infoFullName').textContent = document.getElementById('editFullName').value;
            document.getElementById('infoDob').textContent = formatDate(document.getElementById('editDob').value);
            document.getElementById('infoGender').textContent = document.getElementById('editGender').options[document.getElementById('editGender').selectedIndex].text;
            document.getElementById('infoAddress').textContent = document.getElementById('editAddress').value;
            
            // Close modal and reset button
            editProfileModal.style.display = 'none';
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
            
            // Show success message
            showToast('Profile updated successfully!');
        }, 1500);
    }

    function simulatePasswordChange() {
        // Show loading state
        const submitBtn = passwordForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Updating...';
        
        // Simulate API call
        setTimeout(() => {
            // Close modal and reset button
            changePasswordModal.style.display = 'none';
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
            
            // Clear form
            passwordForm.reset();
            
            // Show success message
            showToast('Password changed successfully!');
        }, 1500);
    }

    function simulateAddContact(name, phone, relation, isPrimary) {
        // Show loading state
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
        
        // Simulate API call
        setTimeout(() => {
            // Create new contact element
            const contactsList = document.getElementById('emergencyContactsList');
            const newContact = document.createElement('div');
            newContact.className = 'contact-card';
            newContact.innerHTML = `
                <div class="contact-info">
                    <i class="fas fa-user"></i>
                    <div>
                        <strong>${name}</strong>
                        <span>${phone}</span>
                        <small>${relation}${isPrimary ? ' • Primary Contact' : ''}</small>
                    </div>
                </div>
                <div class="contact-actions">
                    <button class="btn-icon"><i class="fas fa-edit"></i></button>
                    <button class="btn-icon"><i class="fas fa-trash"></i></button>
                </div>
            `;
            
            // Add to the top of the list if primary, otherwise to the bottom
            if (isPrimary) {
                contactsList.insertBefore(newContact, contactsList.firstChild);
            } else {
                contactsList.appendChild(newContact);
            }
            
            // Close modal and reset button
            addContactModal.style.display = 'none';
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
            
            // Clear form
            contactForm.reset();
            
            // Show success message
            showToast('Emergency contact added successfully!');
        }, 1000);
    }

    function checkPasswordStrength(password) {
        const strengthBars = document.querySelectorAll('#passwordForm .strength-bar');
        const strengthText = document.getElementById('passwordStrengthText');
        
        let strength = 0;
        
        // Check length
        if (password.length >= 8) strength += 1;
        
        // Check for number
        if (/\d/.test(password)) strength += 1;
        
        // Check for special char
        if (/[!@#$%^&*]/.test(password)) strength += 1;
        
        // Update strength meter
        strengthBars.forEach((bar, index) => {
            bar.style.backgroundColor = index < strength ? getStrengthColor(strength) : '#e0e0e0';
        });
        
        strengthText.textContent = getStrengthText(strength);
        strengthText.style.color = getStrengthColor(strength);
    }

    function getStrengthColor(strength) {
        const colors = ['#e53935', '#ff9800', '#43a047'];
        return strength > 0 ? colors[strength - 1] : '#e0e0e0';
    }

    function getStrengthText(strength) {
        const texts = ['Weak', 'Medium', 'Strong'];
        return strength > 0 ? texts[strength - 1] : '';
    }

    function togglePasswordVisibility(passwordField, toggleIcon) {
        const type = passwordField.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordField.setAttribute('type', type);
        toggleIcon.classList.toggle('fa-eye-slash');
    }

    function formatDate(dateString) {
        if (!dateString) return '';
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    }

    function showToast(message) {
        // In a real app, you would use a proper toast notification library
        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('show');
        }, 10);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }

    // Initialize the page
    initializeProfilePage();
});

function initializeProfilePage() {
    // Set initial values for demo purposes
    document.getElementById('radiusValue').textContent = '10 km';
    
    // Add event listeners for any dynamically added elements
    document.addEventListener('click', function(e) {
        // Handle contact edit buttons
        if (e.target.closest('.contact-actions .fa-edit')) {
            const contactCard = e.target.closest('.contact-card');
            alert('Edit contact functionality would go here');
        }
        
        // Handle contact delete buttons
        if (e.target.closest('.contact-actions .fa-trash')) {
            if (confirm('Are you sure you want to delete this contact?')) {
                const contactCard = e.target.closest('.contact-card');
                contactCard.remove();
                showToast('Contact deleted successfully!');
            }
        }
    });
}