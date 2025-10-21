// src/frontend/html.js

export const loginHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login - DNS Manager</title>
    <link rel="stylesheet" href="/assets/css/style.css">
</head>
<body>
    <div class="auth-container">
        <h1>Login</h1>
        <div id="error-message" class="error-message" style="display: none;"></div>
        <form id="login-form">
            <div class="form-group">
                <label for="email">Email</label>
                <input type="email" id="email" name="email" required>
            </div>
            <div class="form-group">
                <label for="password">Password</label>
                <input type="password" id="password" name="password" required>
            </div>
            <button type="submit" class="btn">Login</button>
        </form>
        <p class="text-center mt-2">
            Don't have an account? <a href="/register.html">Register here</a>
        </p>
    </div>
    <script src="/assets/js/main.js"></script>
</body>
</html>
`;

export const registerHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Register - DNS Manager</title>
    <link rel="stylesheet" href="/assets/css/style.css">
</head>
<body>
    <div class="auth-container">
        <h1>Register</h1>
        <div id="message-area" style="display: none;"></div>
        <form id="register-form">
            <div class="form-group">
                <label for="username">Username</label>
                <input type="text" id="username" name="username" required>
            </div>
            <div class="form-group">
                <label for="email">Email</label>
                <input type="email" id="email" name="email" required>
            </div>
            <div class="form-group">
                <label for="password">Password</label>
                <input type="password" id="password" name="password" required>
            </div>
            <button type="submit" class="btn">Register</button>
        </form>
        <p class="text-center mt-2">
            Already have an account? <a href="/login.html">Login here</a>
        </p>
    </div>
    <script src="/assets/js/main.js"></script>
</body>
</html>
`;

export const dashboardHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard - DNS Manager</title>
    <link rel="stylesheet" href="/assets/css/style.css">
</head>
<body>
    <div class="container">
        <h2>My DNS Records</h2>
        <button id="logout-btn" class="btn" style="width: auto; position: absolute; top: 1rem; right: 1rem;">Logout</button>
        
        <div id="add-record-form-container" style="margin-bottom: 2rem;">
            <h3>Add New Record</h3>
            </div>

        <table>
            <thead>
                <tr>
                    <th>Type</th>
                    <th>Name</th>
                    <th>Value</th>
                    <th>TTL</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody id="records-table-body">
                </tbody>
        </table>
    </div>

    <script src="/assets/js/main.js"></script>
</body>
</html>
`;