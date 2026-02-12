document.addEventListener('DOMContentLoaded', () => {
  // Clear any previous session on fresh login page
  localStorage.removeItem('currentUser');
});

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const errorMessage = document.getElementById('errorMessage');
  const loginBtn = e.target.querySelector('button[type="submit"]');

  // Validation
  if (!username || !password) {
    errorMessage.textContent = 'Please enter username and password';
    errorMessage.className = 'error-message';
    return;
  }

  try {
    // Disable button during login
    loginBtn.disabled = true;
    loginBtn.textContent = 'Logging in...';
    errorMessage.textContent = '';

    // Authenticate using database
    const user = await window.electronAPI.authenticateUser(username, password);
    
    if (user) {
      errorMessage.textContent = '';
      
      try {
        // Log the login action
        await window.electronAPI.logAction(user.id, 'LOGIN', `User ${username} logged in`);
      } catch (logError) {
        console.warn('Logging failed but authentication succeeded:', logError);
      }
      
      // Clear form
      document.getElementById('username').value = '';
      document.getElementById('password').value = '';
      
      // Signal main process to create dashboard window
      await window.electronAPI.loginSuccessful(user);
      
      // Login window will close automatically
    } else {
      errorMessage.textContent = 'Invalid username or password';
      errorMessage.className = 'error-message';
      loginBtn.disabled = false;
      loginBtn.textContent = 'Login';
    }
  } catch (error) {
    console.error('Authentication error:', error);
    errorMessage.textContent = 'Connection error: ' + (error.message || 'Unable to connect to server');
    errorMessage.className = 'error-message';
    loginBtn.disabled = false;
    loginBtn.textContent = 'Login';
  }
});
