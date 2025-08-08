document.addEventListener('DOMContentLoaded', function() {
    // Elementos del DOM
    const loginSection = document.getElementById('loginSection');
    const registerSection = document.getElementById('registerSection');
    const showRegister = document.getElementById('showRegister');
    const showLogin = document.getElementById('showLogin');
    
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    // Variables de estado
    let failedAttempts = 0;
    const MAX_ATTEMPTS = 5;
    const LOCKOUT_TIME = 10000; // 10 segundos en milisegundos
    
    // Mostrar/ocultar formularios
    showRegister.addEventListener('click', function() {
        loginSection.classList.add('hidden');
        registerSection.classList.remove('hidden');
        resetLoginForm();
    });
    
    showLogin.addEventListener('click', function() {
        registerSection.classList.add('hidden');
        loginSection.classList.remove('hidden');
        resetRegisterForm();
    });
    
    // Manejo del formulario de login
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const submitBtn = document.getElementById('loginSubmitBtn');
        if (submitBtn.disabled) return;
        
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;
        
        const usernameValid = validateUsername(username);
        const passwordValid = validatePassword(password);
        
        if (usernameValid && passwordValid) {
            // Verificar credenciales en localStorage
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const user = users.find(u => u.username === username && u.password === password);
            
            if (user) {
                failedAttempts = 0;
                updateLoginAttemptsInfo();
                alert(`¡Login exitoso!\nBienvenido, ${user.firstName} ${user.lastName}`);
                resetLoginForm();
            } else {
                handleFailedLoginAttempt();
                document.getElementById('loginPasswordError').textContent = 'Usuario o contraseña incorrectos';
            }
        } else {
            handleFailedLoginAttempt();
            if (!usernameValid) {
                document.getElementById('loginUsernameError').textContent = 
                    'El usuario debe contener mínimo 6 letras y 1 número';
            }
            if (!passwordValid) {
                document.getElementById('loginPasswordError').textContent = 
                    'La contraseña debe contener mínimo 1 especial, 7 alfanuméricos y 1 mayúscula';
            }
        }
    });
    
    // Manejo del formulario de registro
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const firstName = document.getElementById('registerFirstName').value;
        const lastName = document.getElementById('registerLastName').value;
        const username = document.getElementById('registerUsername').value;
        const password = document.getElementById('registerPassword').value;
        
        // Validar campos básicos
        let isValid = true;
        
        if (!firstName.trim()) {
            document.getElementById('registerFirstNameError').textContent = 'El nombre es requerido';
            isValid = false;
        } else {
            document.getElementById('registerFirstNameError').textContent = '';
        }
        
        if (!lastName.trim()) {
            document.getElementById('registerLastNameError').textContent = 'El apellido es requerido';
            isValid = false;
        } else {
            document.getElementById('registerLastNameError').textContent = '';
        }
        
        const usernameValid = validateUsername(username);
        if (!usernameValid) {
            document.getElementById('registerUsernameError').textContent = 
                'El usuario debe contener mínimo 6 letras y 1 número';
            isValid = false;
        } else {
            document.getElementById('registerUsernameError').textContent = '';
        }
        
        const passwordValid = validatePassword(password);
        if (!passwordValid) {
            document.getElementById('registerPasswordError').textContent = 
                'La contraseña debe contener mínimo 1 especial, 7 alfanuméricos y 1 mayúscula';
            isValid = false;
        } else {
            document.getElementById('registerPasswordError').textContent = '';
        }
        
        if (isValid) {
            // Verificar si el usuario ya existe
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const userExists = users.some(u => u.username === username);
            
            if (userExists) {
                document.getElementById('registerUsernameError').textContent = 'Este usuario ya está registrado';
                return;
            }
            
            // Registrar nuevo usuario
            const newUser = {
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                username: username,
                password: password
            };
            
            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));
            
            // Mostrar mensaje de éxito
            const successMessage = document.getElementById('registerSuccessMessage');
            successMessage.textContent = '¡Registro exitoso! Ahora puedes iniciar sesión';
            successMessage.style.color = 'var(--success-color)';
            
            // Limpiar formulario
            registerForm.reset();
            
            // Mostrar formulario de login después de 2 segundos
            setTimeout(() => {
                registerSection.classList.add('hidden');
                loginSection.classList.remove('hidden');
                resetRegisterForm();
            }, 2000);
        }
    });
    
    // Funciones de validación CORREGIDAS
    function validateUsername(username) {
        // Mínimo 6 letras y 1 número
        const letterCount = (username.match(/[a-zA-Z]/g) || []).length;
        const numberCount = (username.match(/\d/g) || []).length;
        
        return letterCount >= 6 && numberCount >= 1;
    }
    
    function validatePassword(password) {
        // Mínimo 1 carácter especial, 7 alfanuméricos y 1 mayúscula
        const specialCharCount = (password.match(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/g) || []).length;
        const alphanumericCount = (password.match(/[a-zA-Z0-9]/g) || []).length;
        const upperCaseCount = (password.match(/[A-Z]/g) || []).length;
        
        return specialCharCount >= 1 && alphanumericCount >= 7 && upperCaseCount >= 1;
    }
    
    // Funciones para manejar intentos fallidos
    function handleFailedLoginAttempt() {
        failedAttempts++;
        updateLoginAttemptsInfo();
        
        if (failedAttempts >= MAX_ATTEMPTS) {
            lockLoginForm();
        }
    }
    
    function updateLoginAttemptsInfo() {
        document.getElementById('loginAttemptsInfo').textContent = 
            `Intentos fallidos: ${failedAttempts}/${MAX_ATTEMPTS}`;
    }
    
    function lockLoginForm() {
        const submitBtn = document.getElementById('loginSubmitBtn');
        submitBtn.disabled = true;
        document.getElementById('loginUsername').disabled = true;
        document.getElementById('loginPassword').disabled = true;
        
        const lockoutMessage = document.getElementById('loginLockoutMessage');
        lockoutMessage.textContent = `Demasiados intentos fallidos. Espere 10 segundos.`;
        
        let secondsLeft = 10;
        const countdownInterval = setInterval(() => {
            secondsLeft--;
            lockoutMessage.textContent = `Demasiados intentos fallidos. Espere ${secondsLeft} segundos.`;
            
            if (secondsLeft <= 0) {
                clearInterval(countdownInterval);
                unlockLoginForm();
            }
        }, 1000);
        
        setTimeout(unlockLoginForm, LOCKOUT_TIME);
    }
    
    function unlockLoginForm() {
        const submitBtn = document.getElementById('loginSubmitBtn');
        submitBtn.disabled = false;
        document.getElementById('loginUsername').disabled = false;
        document.getElementById('loginPassword').disabled = false;
        document.getElementById('loginLockoutMessage').textContent = '';
        failedAttempts = 0;
        updateLoginAttemptsInfo();
    }
    
    // Funciones para resetear formularios
    function resetLoginForm() {
        loginForm.reset();
        document.getElementById('loginUsernameError').textContent = '';
        document.getElementById('loginPasswordError').textContent = '';
        document.getElementById('loginAttemptsInfo').textContent = '';
        document.getElementById('loginLockoutMessage').textContent = '';
        failedAttempts = 0;
        updateLoginAttemptsInfo();
    }
    
    function resetRegisterForm() {
        registerForm.reset();
        document.getElementById('registerFirstNameError').textContent = '';
        document.getElementById('registerLastNameError').textContent = '';
        document.getElementById('registerUsernameError').textContent = '';
        document.getElementById('registerPasswordError').textContent = '';
        document.getElementById('registerSuccessMessage').textContent = '';
    }
    
    // Inicializar
    updateLoginAttemptsInfo();
});