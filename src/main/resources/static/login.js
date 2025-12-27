const API_BASE = 'http://localhost:8080/api';

document.addEventListener('DOMContentLoaded', () => {
    // Check if already logged in
    const user = localStorage.getItem('user');
    if (user) {
        window.location.href = 'index.html';
        return;
    }

    const loginForm = document.getElementById('login-form');
    const errorMsg = document.getElementById('error-msg');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        // Basic validation
        if (!username) {
            showError('Vui lòng nhập tên đăng nhập');
            return;
        }

        try {
            const response = await fetch(`${API_BASE}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ tenDangNhap: username, matKhau: password })
            });

            if (response.ok) {
                const userData = await response.json();
                // Save user to localStorage
                localStorage.setItem('user', JSON.stringify(userData));
                // Redirect to dashboard
                window.location.href = 'index.html';
            } else {
                const text = await response.text();
                showError(text || 'Đăng nhập thất bại');
            }
        } catch (error) {
            console.error('Login error:', error);
            showError('Đã xảy ra lỗi. Vui lòng thử lại.');
        }
    });

    function showError(msg) {
        errorMsg.textContent = msg;
        errorMsg.style.display = 'block';
    }
});
