const API_BASE = 'http://localhost:8080/api';

document.getElementById('signup-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const hoTen = document.getElementById('fullName').value;
    const tenDangNhap = document.getElementById('username').value;
    const matKhau = document.getElementById('password').value;
    const statusMsg = document.getElementById('status-msg');

    statusMsg.style.display = 'none';

    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                hoTen,
                tenDangNhap,
                matKhau
            })
        });

        if (response.ok) {
            statusMsg.textContent = 'Đăng ký thành công! Đang chuyển hướng đến trang đăng nhập...';
            statusMsg.className = 'status-message success-message';
            statusMsg.style.display = 'block';

            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        } else {
            const error = await response.text();
            statusMsg.textContent = error || 'Đăng ký thất bại';
            statusMsg.className = 'status-message error-message';
            statusMsg.style.display = 'block';
        }
    } catch (error) {
        console.error('Signup error:', error);
        statusMsg.textContent = 'Lỗi mạng. Vui lòng thử lại.';
        statusMsg.className = 'status-message error-message';
        statusMsg.style.display = 'block';
    }
});
