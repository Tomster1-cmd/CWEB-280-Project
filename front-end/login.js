
/*
    page elements
 */

const loginForm =
    document.getElementById("loginForm");

const usernameInput =
    document.getElementById("username");

const passwordInput =
    document.getElementById("password");

const loginButton =
    document.getElementById("loginButton");

const loginError =
    document.getElementById("loginError");

const togglePassword =
    document.getElementById("togglePassword");


/*
   Password visibility controls

   Allows the user to show or hide
   their entered password.
*/

togglePassword.addEventListener("click", function()
{
    const passwordHidden =
        passwordInput.type === "password";

    passwordInput.type =
        passwordHidden ? "text" : "password";

    togglePassword.textContent =
        passwordHidden ? "Hide" : "Show";

    togglePassword.setAttribute(
        "aria-label",
        passwordHidden ? "Hide password" : "Show password"
    );

    togglePassword.setAttribute(
        "aria-pressed",
        String(passwordHidden)
    );
});


/*
  User authentication

   Sends login credentials to the
   Express backend for verification.
    */

loginForm.addEventListener("submit", async function(event)
{
    // Prevent the default form submission.
    event.preventDefault();

    // Retrieve the entered credentials.
    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    // Clear previous error messages.
    loginError.textContent = "";

    // Validate required fields.
    if (!username || !password)
    {
        loginError.textContent =
            "Please enter your username and password.";

        return;
    }

    // Prevent repeated login submissions.
    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";

    try
    {
        // Send credentials to the authentication API.
        const response = await fetch("/api/login", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "same-origin",

            body: JSON.stringify({
                username: username,
                password: password
            })

        });

        // Read the server response.
        const result = await response.json();

        // Handle unsuccessful authentication.
        if (!response.ok)
        {
            throw new Error(
                result.message || "Login failed."
            );
        }

        // The backend stores the JWT in an
        // HTTP-only cookie.
        // Redirect to the protected dashboard.
        window.location.href = "/dashboard";

    }
    catch (error)
    {
        // Display an authentication error.
        loginError.textContent = error.message;
    }
    finally
    {
        // Restore the login button.
        loginButton.disabled = false;
        loginButton.textContent = "Login";
    }
});
