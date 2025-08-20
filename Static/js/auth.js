// Registration Page Functionality
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on registration page
    if (document.getElementById('registerForm')) {
        initRegistration();
    }
    
    // Check if we're on login page
    if (document.getElementById('loginForm')) {
        initLogin();
    }
});

function initRegistration() {
    const form = document.getElementById('registerForm');
    const step1 = document.getElementById('step1');
    const step2 = document.getElementById('step2');
    const step3 = document.getElementById('step3');
    const step4 = document.getElementById('step4');
    const nextBtn = document.getElementById('nextBtn');
    const backBtn = document.getElementById('backBtn');
    const sendOtpBtn = document.getElementById('sendOtpBtn');
    const verifyOtpBtn = document.getElementById('verifyOtpBtn');
    const resendOtp = document.getElementById('resendOtp');
    const countdown = document.getElementById('countdown');
    const displayMobile = document.getElementById('displayMobile');
    const otpInputs = document.querySelectorAll('.otp-digit');
    const password = document.getElementById('password');
    const confirmPassword = document.getElementById('confirmPassword');
    const togglePassword = document.getElementById('togglePassword');
    const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');
    
    let currentStep = 1;
    let otpCooldown = false;
    let generatedOtp = generateRandomOtp(); // Generate random OTP for better demo
    
    // Show step 1 by default
    showStep(1);
    
    // Next button click (step 1 -> step 2)
    nextBtn.addEventListener('click', function() {
        if (validateStep1()) {
            currentStep = 2;
            showStep(2);
            window.scrollTo(0, 0); // Scroll to top for better UX
        }
    });
    
    // Back button click (step 2 -> step 1)
    backBtn.addEventListener('click', function() {
        currentStep = 1;
        showStep(1);
        window.scrollTo(0, 0);
    });
    
    // Send OTP button click
    sendOtpBtn.addEventListener('click', function() {
        if (validateStep2()) {
            // In a real app, this would send OTP to the user's mobile
            const mobile = document.getElementById('mobile').value;
            console.log("Sending OTP to mobile:", document.getElementById('countryCode').value + mobile);
            
            // Show OTP step
            currentStep = 3;
            showStep(3);
            
            // Display mobile number in OTP verification
            const countryCode = document.getElementById('countryCode').value;
            displayMobile.textContent = `${countryCode} ${mobile}`;
            
            // Start OTP cooldown
            startOtpCooldown();
            
            // Focus first OTP input
            setTimeout(() => otpInputs[0].focus(), 100);
        }
    });
    
    // Verify OTP button click
    verifyOtpBtn.addEventListener('click', function() {
        const enteredOtp = Array.from(otpInputs).map(input => input.value).join('');
        
        if (enteredOtp.length !== 6) {
            showOtpError('Please enter complete OTP');
            return;
        }
        
        if (enteredOtp !== generatedOtp) {
            showOtpError('Invalid OTP. Please try again.');
            return;
        }
        
        clearOtpError();
        
        // OTP verified - proceed with registration
        simulateRegistration();
    });
    
    // Resend OTP click
    resendOtp.addEventListener('click', function() {
        if (!otpCooldown) {
            // In a real app, this would resend OTP
            console.log("Resending OTP...");
            generatedOtp = generateRandomOtp(); // New OTP for demo
            clearOtpError();
            
            // Clear OTP inputs
            otpInputs.forEach(input => input.value = '');
            
            // Focus first OTP input
            otpInputs[0].focus();
            
            // Start cooldown
            startOtpCooldown();
        }
    });
    
    // Toggle password visibility
    togglePassword.addEventListener('click', function() {
        togglePasswordVisibility(password, this);
    });
    
    toggleConfirmPassword.addEventListener('click', function() {
        togglePasswordVisibility(confirmPassword, this);
    });
    
    // Password strength checker
    password.addEventListener('input', function() {
        checkPasswordStrength(this.value);
    });
    
    // OTP input handling
    otpInputs.forEach((input, index) => {
        input.addEventListener('input', function(e) {
            if (this.value.length === 1) {
                if (index < otpInputs.length - 1) {
                    otpInputs[index + 1].focus();
                }
            }
            
            clearOtpError();
            
            // Auto submit if last digit entered
            if (index === otpInputs.length - 1 && this.value.length === 1) {
                verifyOtpBtn.click();
            }
        });
        
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Backspace' && this.value.length === 0) {
                if (index > 0) {
                    otpInputs[index - 1].focus();
                }
            }
        });
        
        // Paste OTP handler
        input.addEventListener('paste', function(e) {
            e.preventDefault();
            const pasteData = e.clipboardData.getData('text').trim();
            if (/^\d{6}$/.test(pasteData)) {
                for (let i = 0; i < 6; i++) {
                    if (otpInputs[i]) {
                        otpInputs[i].value = pasteData[i];
                    }
                }
                verifyOtpBtn.click();
            }
        });
    });
    
    // Helper functions
    function showStep(step) {
        // Hide all steps
        [step1, step2, step3, step4].forEach(step => step.classList.remove('active'));
        
        // Show current step
        document.getElementById(`step${step}`).classList.add('active');
        currentStep = step;
    }
    
    function validateStep1() {
        let isValid = true;
        
        // Validate full name
        const fullName = document.getElementById('fullName').value.trim();
        if (fullName === '') {
            showError('nameError', 'Full name is required');
            isValid = false;
        } else {
            clearError('nameError');
        }
        
        // Validate mobile number
        const mobile = document.getElementById('mobile').value.trim();
        if (mobile === '') {
            showError('mobileError', 'Mobile number is required');
            isValid = false;
        } else if (!/^\d{10}$/.test(mobile)) {
            showError('mobileError', 'Enter a valid 10-digit mobile number');
            isValid = false;
        } else {
            clearError('mobileError');
        }
        
        // Validate email if provided
        const email = document.getElementById('email').value.trim();
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showError('emailError', 'Enter a valid email address');
            isValid = false;
        } else {
            clearError('emailError');
        }
        
        // Validate user type
        const userType = document.getElementById('userType').value;
        if (userType === '') {
            showError('typeError', 'Please select your user type');
            isValid = false;
        } else {
            clearError('typeError');
        }
        
        return isValid;
    }
    
    function validateStep2() {
        let isValid = true;
        
        // Validate password
        const pass = password.value;
        if (pass === '') {
            showError('passwordError', 'Password is required');
            isValid = false;
        } else if (pass.length < 8) {
            showError('passwordError', 'Password must be at least 8 characters');
            isValid = false;
        } else if (!/\d/.test(pass)) {
            showError('passwordError', 'Password must contain at least 1 number');
            isValid = false;
        } else if (!/[!@#$%^&*]/.test(pass)) {
            showError('passwordError', 'Password must contain at least 1 special character');
            isValid = false;
        } else {
            clearError('passwordError');
        }
        
        // Validate confirm password
        const confirmPass = confirmPassword.value;
        if (confirmPass === '') {
            showError('confirmError', 'Please confirm your password');
            isValid = false;
        } else if (confirmPass !== pass) {
            showError('confirmError', 'Passwords do not match');
            isValid = false;
        } else {
            clearError('confirmError');
        }
        
        return isValid;
    }
    
    function checkPasswordStrength(password) {
        const strengthBars = document.querySelectorAll('.strength-bar');
        const strengthText = document.getElementById('strengthText');
        const lengthRule = document.getElementById('length-rule');
        const numberRule = document.getElementById('number-rule');
        const specialRule = document.getElementById('special-rule');
        
        let strength = 0;
        
        // Check length
        if (password.length >= 8) {
            strength += 1;
            lengthRule.classList.add('valid');
        } else {
            lengthRule.classList.remove('valid');
        }
        
        // Check for number
        if (/\d/.test(password)) {
            strength += 1;
            numberRule.classList.add('valid');
        } else {
            numberRule.classList.remove('valid');
        }
        
        // Check for special char
        if (/[!@#$%^&*]/.test(password)) {
            strength += 1;
            specialRule.classList.add('valid');
        } else {
            specialRule.classList.remove('valid');
        }
        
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
    
    function startOtpCooldown() {
        otpCooldown = true;
        let seconds = 30;
        
        updateCountdown();
        
        const timer = setInterval(() => {
            seconds--;
            updateCountdown();
            
            if (seconds <= 0) {
                clearInterval(timer);
                otpCooldown = false;
                countdown.textContent = '';
                resendOtp.style.color = '';
                resendOtp.style.cursor = '';
            }
        }, 1000);
        
        function updateCountdown() {
            countdown.textContent = `(${seconds}s)`;
            resendOtp.style.color = '#999';
            resendOtp.style.cursor = 'not-allowed';
        }
    }
    
    function simulateRegistration() {
        // Show loading state
        verifyOtpBtn.disabled = true;
        verifyOtpBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        
        // Simulate API call delay
        setTimeout(() => {
            // Registration successful
            currentStep = 4;
            showStep(4);
            
            // In a real app, you would submit the form here
            // form.submit();
        }, 1500);
    }
    
    function togglePasswordVisibility(passwordField, toggleIcon) {
        const type = passwordField.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordField.setAttribute('type', type);
        toggleIcon.classList.toggle('fa-eye-slash');
    }
    
    function generateRandomOtp() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }
    
    function showError(elementId, message) {
        document.getElementById(elementId).textContent = message;
    }
    
    function clearError(elementId) {
        document.getElementById(elementId).textContent = '';
    }
    
    function showOtpError(message) {
        document.getElementById('otpError').textContent = message;
    }
    
    function clearOtpError() {
        document.getElementById('otpError').textContent = '';
    }
}

function initLogin() {
    const form = document.getElementById('loginForm');
    if (!form) return;
    
    const passwordTab = document.getElementById('passwordTab');
    const otpTab = document.getElementById('otpTab');
    const passwordLogin = document.getElementById('passwordLogin');
    const otpLogin = document.getElementById('otpLogin');
    const loginBtn = document.getElementById('loginBtn');
    const loginSpinner = document.getElementById('loginSpinner');
    const sendLoginOtpBtn = document.getElementById('sendLoginOtpBtn');
    const verifyLoginOtpBtn = document.getElementById('verifyLoginOtpBtn');
    const resendLoginOtp = document.getElementById('resendLoginOtp');
    const loginCountdown = document.getElementById('loginCountdown');
    const displayOtpMobile = document.getElementById('displayOtpMobile');
    const loginOtpInputs = document.querySelectorAll('#loginOtpVerification .otp-digit');
    const toggleLoginPassword = document.getElementById('toggleLoginPassword');
    const errorModal = document.getElementById('errorModal');
    const modalOkBtn = document.getElementById('modalOkBtn');
    
    let loginOtpCooldown = false;
    let generatedLoginOtp = generateRandomOtp();
    
    // Set up login method tabs
    passwordTab.addEventListener('click', function() {
        passwordTab.classList.add('active');
        otpTab.classList.remove('active');
        passwordLogin.classList.add('active');
        otpLogin.classList.remove('active');
    });
    
    otpTab.addEventListener('click', function() {
        otpTab.classList.add('active');
        passwordTab.classList.remove('active');
        otpLogin.classList.add('active');
        passwordLogin.classList.remove('active');
    });
    
    // Toggle password visibility
    toggleLoginPassword.addEventListener('click', function() {
        togglePasswordVisibility(document.getElementById('loginPassword'), this);
    });
    
    // Password login form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const loginId = document.getElementById('loginId').value.trim();
        const password = document.getElementById('loginPassword').value;
        
        // Validate inputs
        if (loginId === '') {
            showModalError('Login Error', 'Please enter your mobile number or email');
            return;
        }
        
        if (password === '') {
            showModalError('Login Error', 'Please enter your password');
            return;
        }
        
        // Show loading state
        loginBtn.disabled = true;
        loginSpinner.style.display = 'inline-block';
        
        // Simulate API call
        setTimeout(() => {
            // Mock responses for demo
            if ((loginId === 'admin@example.com' || loginId === '1234567890') && password === 'Admin@123') {
                console.log("Admin login successful");
                window.location.href = "admin-dashboard.html";
            } else if ((loginId === 'user@example.com' || loginId === '9876543210') && password === 'User@123') {
                console.log("User login successful");
                window.location.href = "safety-map.html";
            } else {
                showModalError('Login Failed', 'Invalid credentials. Please try again.');
            }
            
            loginBtn.disabled = false;
            loginSpinner.style.display = 'none';
        }, 1500);
    });
    
    // Send OTP for login
    sendLoginOtpBtn.addEventListener('click', function() {
        const mobile = document.getElementById('otpMobile').value.trim();
        const countryCode = document.getElementById('otpCountryCode').value;
        
        if (mobile === '') {
            document.getElementById('otpMobileError').textContent = 'Mobile number is required';
            return;
        }
        
        if (!/^\d{10}$/.test(mobile)) {
            document.getElementById('otpMobileError').textContent = 'Enter a valid 10-digit mobile number';
            return;
        }
        
        document.getElementById('otpMobileError').textContent = '';
        
        // In a real app, this would send OTP to the user's mobile
        console.log("Sending login OTP to:", countryCode + mobile);
        
        // Show OTP verification section
        document.getElementById('loginOtpVerification').style.display = 'block';
        displayOtpMobile.textContent = `${countryCode} ${mobile}`;
        
        // Start OTP cooldown
        startLoginOtpCooldown();
        
        // Focus first OTP input
        setTimeout(() => loginOtpInputs[0].focus(), 100);
    });
    
    // Verify OTP for login
    verifyLoginOtpBtn.addEventListener('click', function() {
        const enteredOtp = Array.from(loginOtpInputs).map(input => input.value).join('');
        
        if (enteredOtp.length !== 6) {
            document.getElementById('loginOtpError').textContent = 'Please enter complete OTP';
            return;
        }
        
        if (enteredOtp !== generatedLoginOtp) {
            document.getElementById('loginOtpError').textContent = 'Invalid OTP. Please try again.';
            return;
        }
        
        document.getElementById('loginOtpError').textContent = '';
        
        // Show loading state
        verifyLoginOtpBtn.disabled = true;
        verifyLoginOtpBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verifying...';
        
        // Simulate API call
        setTimeout(() => {
            console.log("OTP verified. Logging in...");
            window.location.href = "safety-map.html";
        }, 1500);
    });
    
    // Resend OTP for login
    resendLoginOtp.addEventListener('click', function() {
        if (!loginOtpCooldown) {
            console.log("Resending login OTP...");
            generatedLoginOtp = generateRandomOtp();
            document.getElementById('loginOtpError').textContent = '';
            
            // Clear OTP inputs
            loginOtpInputs.forEach(input => input.value = '');
            
            // Focus first OTP input
            loginOtpInputs[0].focus();
            
            // Start cooldown
            startLoginOtpCooldown();
        }
    });
    
    // OTP input handling
    loginOtpInputs.forEach((input, index) => {
        input.addEventListener('input', function() {
            if (this.value.length === 1) {
                if (index < loginOtpInputs.length - 1) {
                    loginOtpInputs[index + 1].focus();
                } else {
                    verifyLoginOtpBtn.click();
                }
            }
            
            document.getElementById('loginOtpError').textContent = '';
        });
        
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Backspace' && this.value.length === 0) {
                if (index > 0) {
                    loginOtpInputs[index - 1].focus();
                }
            }
        });
        
        // Paste OTP handler
        input.addEventListener('paste', function(e) {
            e.preventDefault();
            const pasteData = e.clipboardData.getData('text').trim();
            if (/^\d{6}$/.test(pasteData)) {
                for (let i = 0; i < 6; i++) {
                    if (loginOtpInputs[i]) {
                        loginOtpInputs[i].value = pasteData[i];
                    }
                }
                verifyLoginOtpBtn.click();
            }
        });
    });
    
    // Modal OK button
    modalOkBtn.addEventListener('click', function() {
        errorModal.style.display = 'none';
    });
    
    function startLoginOtpCooldown() {
        loginOtpCooldown = true;
        let seconds = 30;
        
        updateCountdown();
        
        const timer = setInterval(() => {
            seconds--;
            updateCountdown();
            
            if (seconds <= 0) {
                clearInterval(timer);
                loginOtpCooldown = false;
                loginCountdown.textContent = '';
                resendLoginOtp.style.color = '';
                resendLoginOtp.style.cursor = '';
            }
        }, 1000);
        
        function updateCountdown() {
            loginCountdown.textContent = `(${seconds}s)`;
            resendLoginOtp.style.color = '#999';
            resendLoginOtp.style.cursor = 'not-allowed';
        }
    }
    
    function showModalError(title, message) {
        document.getElementById('errorTitle').textContent = title;
        document.getElementById('errorMessage').textContent = message;
        errorModal.style.display = 'block';
    }
    
    function togglePasswordVisibility(passwordField, toggleIcon) {
        const type = passwordField.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordField.setAttribute('type', type);
        toggleIcon.classList.toggle('fa-eye-slash');
    }
    
    function generateRandomOtp() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }
}