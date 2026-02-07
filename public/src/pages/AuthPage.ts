import { api } from '../api.js';

export function renderLoginPage(): void {
    const app = document.getElementById('app')!;

    app.innerHTML = `
        <div class="container">
            <div class="auth-container">
                <h2>Login to Your Account</h2>
                <form id="loginForm">
                    <div class="form-group">
                        <label for="loginEmail">Email</label>
                        <input type="email" id="loginEmail" name="email" required>
                    </div>
                    <div class="form-group">
                        <label for="loginPassword">Password</label>
                        <input type="password" id="loginPassword" name="password" required>
                    </div>
                    <button type="submit" class="btn-submit">Login</button>
                </form>
                <div class="auth-switch">
                    <p>Don't have an account? <a href="#" id="switchToRegister">Register here</a></p>
                </div>
            </div>
        </div>
    `;

    attachLoginListeners();
}

export function renderRegisterPage(): void {
    const app = document.getElementById('app')!;

    app.innerHTML = `
        <div class="container">
            <div class="auth-container">
                <h2>Create New Account</h2>
                <form id="registerForm">
                    <div class="form-group">
                        <label for="registerName">Full Name</label>
                        <input type="text" id="registerName" name="full_name" required>
                    </div>
                    <div class="form-group">
                        <label for="registerEmail">Email</label>
                        <input type="email" id="registerEmail" name="email" required>
                    </div>
                    <div class="form-group">
                        <label for="registerPhone">Phone</label>
                        <input type="tel" id="registerPhone" name="phone" required>
                    </div>
                    <div class="form-group">
                        <label for="registerAddress">Address (Optional)</label>
                        <input type="text" id="registerAddress" name="address">
                    </div>
                    <div class="form-group">
                        <label for="registerPassword">Password</label>
                        <input type="password" id="registerPassword" name="password" required minlength="6">
                    </div>
                    <div class="form-group">
                        <label for="confirmPassword">Confirm Password</label>
                        <input type="password" id="confirmPassword" name="confirmPassword" required minlength="6">
                    </div>
                    <button type="submit" class="btn-submit">Register</button>
                </form>
                <div class="auth-switch">
                    <p>Already have an account? <a href="#" id="switchToLogin">Login here</a></p>
                </div>
            </div>
        </div>
    `;

    attachRegisterListeners();
}

function attachLoginListeners(): void {
    const loginForm = document.getElementById('loginForm') as HTMLFormElement;
    const switchToRegister = document.getElementById('switchToRegister');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(loginForm);
        const email = formData.get('email') as string;
        const password = formData.get('password') as string;

        try {
            await api.login(email, password);
            showNotification('Login successful!', 'success');
            window.dispatchEvent(new CustomEvent('authChange'));
            window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'home' } }));
        } catch (error: any) {
            showNotification(error.message || 'Login failed', 'error');
        }
    });

    switchToRegister?.addEventListener('click', (e) => {
        e.preventDefault();
        renderRegisterPage();
    });
}

function attachRegisterListeners(): void {
    const registerForm = document.getElementById('registerForm') as HTMLFormElement;
    const switchToLogin = document.getElementById('switchToLogin');

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(registerForm);

        const password = formData.get('password') as string;
        const confirmPassword = formData.get('confirmPassword') as string;

        if (password !== confirmPassword) {
            showNotification('Passwords do not match', 'error');
            return;
        }

        const address = formData.get('address') as string;
        const userData: any = {
            email: formData.get('email') as string,
            password: password,
            full_name: formData.get('full_name') as string,
            phone: formData.get('phone') as string,
        };

        if (address) {
            userData.address = address;
        }

        try {
            await api.register(userData);
            showNotification('Registration successful!', 'success');
            window.dispatchEvent(new CustomEvent('authChange'));
            window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'home' } }));
        } catch (error: any) {
            showNotification(error.message || 'Registration failed', 'error');
        }
    });

    switchToLogin?.addEventListener('click', (e) => {
        e.preventDefault();
        renderLoginPage();
    });
}

function showNotification(message: string, type: 'success' | 'error'): void {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: ${type === 'success' ? '#388e3c' : '#d32f2f'};
        color: white;
        padding: 15px 20px;
        border-radius: 4px;
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}
