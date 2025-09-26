document.addEventListener('DOMContentLoaded', () => {
    const studentTab = document.getElementById('student-tab');
    const teacherTab = document.getElementById('teacher-tab');
    const signInButton = document.querySelector('.sign-in-button');
    const createAccountButton = document.querySelector('.create-account-button');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const switchLinks = document.querySelectorAll('.switch-link');

    // --- 1. Role Switching Logic ---
    const switchRole = (role) => {
        // Update active class on tabs
        if (role === 'Student') {
            studentTab.classList.add('active');
            teacherTab.classList.remove('active');
            signInButton.textContent = 'Sign In as Student';
            createAccountButton.textContent = 'Create Student Account';
        } else if (role === 'Teacher') {
            teacherTab.classList.add('active');
            studentTab.classList.remove('active');
            signInButton.textContent = 'Sign In as Teacher';
            createAccountButton.textContent = 'Create Teacher Account';
        }
    };

    // Event listeners for role tabs
    studentTab.addEventListener('click', () => switchRole('Student'));
    teacherTab.addEventListener('click', () => switchRole('Teacher'));

    // --- 2. Form Switching Logic ---
    const switchToForm = (formId) => {
        if (formId === 'login') {
            loginForm.classList.remove('hidden');
            signupForm.classList.add('hidden');
        } else if (formId === 'signup') {
            signupForm.classList.remove('hidden');
            loginForm.classList.add('hidden');
        }
    };

    // Event listeners for switch links ("Sign up here" / "Sign In here")
    switchLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetForm = link.getAttribute('data-form');
            switchToForm(targetForm);
        });
    });

    // --- 3. Initial State (Optional: Set the default form to view) ---
    // If you want the sign-up page to be the first one shown:
    // switchToForm('signup'); 

    // If you want the sign-in page to be the first one shown:
    switchToForm('login'); 
    
    // --- 4. Form Submission (Demo) ---
    loginForm.addEventListener('submit', async function (e) {
        e.preventDefault(); // stop page refresh
  
        const email = document.getElementById("login-email").value;
        const password = document.getElementById("login-password").value;
  
        try {
          const response = await fetch("http://localhost:5000/login", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password }),
          });
  
          const data = await response.json();
  
          if (response.ok) {
            // document.getElementById("result").innerText = "✅ Login Successful!";
            localStorage.setItem("token", data.token); // store token
            console.log("JWT token:", data.token);
          } else {
            // document.getElementById("result").innerText = "❌ " + data.error;
            console.log("Login error:", data.error);
          }
        } catch (err) {
        //   document.getElementById("result").innerText = "⚠️ Server error";
          console.error(err);
        }
      });

    // signupForm.addEventListener('submit', (e) => {
    //     e.preventDefault();
    //     alert(`Creating a new ${createAccountButton.textContent.split(' ')[1]} account...`);
    //     // Add actual registration logic here
    // });
    signupForm.addEventListener("submit", async function (e) {
        e.preventDefault(); 
  
        const password = document.getElementById("signup-password").value;
        const confirmPassword = document.getElementById("confirm-password").value;
  
        if (password !== confirmPassword) {
            console.log("Passwords do not match");
        //   document.getElementById("signupResult").innerText = "❌ Passwords do not match!";
          return;
        }
  
        const userData = {
          username: document.getElementById("username").value,
          firstName: document.getElementById("first-name").value,
          lastName: document.getElementById("last-name").value,
          gradeLevel: document.getElementById("grade-level").value,
          schoolName: document.getElementById("school-name").value,
          age: parseInt(document.getElementById("age").value),
          parentGuardianEmail: document.getElementById("parent-email").value,
          email: document.getElementById("signup-email").value,
          password: password,
        };
  
        try {
          const response = await fetch("http://localhost:5000/register", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(userData),
          });
  
          const data = await response.json();
  
          if (response.ok) {
            // document.getElementById("signupResult").innerText = "✅ Signup Successful!";
            console.log("User registered:", data);
          } else {
            // document.getElementById("signupResult").innerText = "❌ " + data.error;
            console.log("Signup error:", data.error);
          }
        } catch (err) {
        //   document.getElementById("signupResult").innerText = "⚠️ Server error";
          console.error(err);
        }
      });
});