// src/frontend/js.js

export const mainJs = `
document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;

    // --- Global Helpers ---
    const apiRequest = async (endpoint, method, body = null) => {
        const token = localStorage.getItem('authToken');
        const headers = { 'Content-Type': 'application/json' };
        if (token) {
            headers['Authorization'] = \`Bearer \${token}\`;
        }
        const options = { method, headers };
        if (body) {
            options.body = JSON.stringify(body);
        }
        try {
            const response = await fetch(\`/api\${endpoint}\`, options);
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || \`HTTP error! status: \${response.status}\`);
            }
            return response.json();
        } catch (error) {
            console.error('API Request Failed:', error);
            throw error;
        }
    };

    const displayMessage = (id, message, isError = true) => {
        const el = document.getElementById(id);
        el.textContent = message;
        el.className = isError ? 'error-message' : 'success-message';
        el.style.display = 'block';
    };

    // --- Page Logic ---
    if (path.includes('login.html')) {
        const form = document.getElementById('login-form');
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = form.email.value;
            const password = form.password.value;
            try {
                const data = await apiRequest('/auth/login', 'POST', { email, password });
                localStorage.setItem('authToken', data.token);
                // 根据用户角色跳转
                window.location.href = '/user/dashboard.html'; // 简化处理，可根据角色跳转
            } catch (error) {
                displayMessage('error-message', error.message);
            }
        });
    } else if (path.includes('register.html')) {
        const form = document.getElementById('register-form');
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = form.username.value;
            const email = form.email.value;
            const password = form.password.value;
            try {
                const data = await apiRequest('/auth/register', 'POST', { username, email, password });
                displayMessage('message-area', data.message, false);
                setTimeout(() => window.location.href = '/login.html', 2000);
            } catch (error) {
                displayMessage('message-area', error.message);
            }
        });
    } else if (path.includes('dashboard.html')) {
        // Redirect to login if not authenticated
        if (!localStorage.getItem('authToken')) {
            window.location.href = '/login.html';
            return;
        }

        const recordsTableBody = document.getElementById('records-table-body');
        const logoutBtn = document.getElementById('logout-btn');

        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('authToken');
            window.location.href = '/login.html';
        });

        const loadRecords = async () => {
            try {
                const records = await apiRequest('/user/records', 'GET');
                recordsTableBody.innerHTML = ''; // Clear table
                records.forEach(rec => {
                    const row = document.createElement('tr');
                    row.innerHTML = \`
                        <td>\${rec.type}</td>
                        <td>\${rec.name}.\${rec.domain_name}</td>
                        <td>\${rec.value}</td>
                        <td>\${rec.ttl}</td>
                        <td>
                            <button class="btn-delete" data-id="\${rec.id}">Delete</button>
                        </td>
                    \`;
                    recordsTableBody.appendChild(row);
                });
            } catch (error) {
                console.error('Failed to load records:', error);
                alert(error.message);
            }
        };

        // Event delegation for delete buttons
        recordsTableBody.addEventListener('click', async (e) => {
            if (e.target.classList.contains('btn-delete')) {
                const recordId = e.target.dataset.id;
                if (confirm('Are you sure you want to delete this record?')) {
                    try {
                        await apiRequest(\`/user/records/\${recordId}\`, 'DELETE');
                        loadRecords(); // Reload records after deletion
                    } catch (error) {
                        alert(\`Failed to delete record: \${error.message}\`);
                    }
                }
            }
        });

        // Initial load
        loadRecords();
    }
});
`;