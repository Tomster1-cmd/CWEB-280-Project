

const express = require("express");
const bcrypt = require("bcryptjs");
const { rateLimit } = require("express-rate-limit");
const db = require("./db");

const router = express.Router();


//login rate limiting



const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many login attempts. Try again later."
    }
});



// Validates credentials against MySQL.


router.post("/api/login", loginLimiter, async (req, res) =>
{
    const { username, password } = req.body || {};

    // Validate submitted credentials.
    if (typeof username !== "string" ||
        typeof password !== "string" ||
        !username.trim() ||
        !password ||
        username.length > 50 ||
        Buffer.byteLength(password) > 72)
    {
        return res.status(400).json({
            message: "Invalid username or password."
        });
    }

    try
    {
        // Retrieve the matching account.
        const [users] = await db.promise().query(
            `SELECT UserID, Username, PasswordHash, Role
             FROM Users
             WHERE Username = ?`,
            [username.trim()]
        );

        if (users.length === 0)
        {
            return res.status(401).json({
                message: "Invalid username or password."
            });
        }

        const user = users[0];

        // Compare the password with its stored hash.
        const validPassword = await bcrypt.compare(
            password,
            user.PasswordHash
        );

        if (!validPassword)
        {
            return res.status(401).json({
                message: "Invalid username or password."
            });
        }

        // Regenerate the session after login.
        // Helps prevent session fixation attacks.
        req.session.regenerate((error) =>
        {
            if (error)
            {
                return res.status(500).json({
                    message: "Unable to create session."
                });
            }

            // Store the authenticated user's ID.
            req.session.userId = user.UserID;

            // Save the session before redirecting.
            req.session.save((error) =>
            {
                if (error)
                {
                    return res.status(500).json({
                        message: "Unable to save session."
                    });
                }

                res.json({
                    message: "Login successful.",
                    role: user.Role
                });
            });
        });
    }
    catch (error)
    {
        console.error("Login error:", error.message);

        res.status(500).json({
            message: "Unable to complete login."
        });
    }
});



// Verifies that a valid session exists.


async function authenticate(req, res, next)
{
    if (!req.session || !req.session.userId)
    {
        if (req.originalUrl.startsWith("/api/"))
        {
            return res.status(401).json({
                message: "Authentication required."
            });
        }

        return res.redirect("/");
    }

    try
    {
        // Retrieve current account information.
        const [users] = await db.promise().query(
            `SELECT UserID, ContactInfoID, Username, Role
             FROM Users
             WHERE UserID = ?`,
            [req.session.userId]
        );

        if (users.length === 0)
        {
            return req.session.destroy(() =>
            {
                if (req.originalUrl.startsWith("/api/"))
                {
                    return res.status(401).json({
                        message: "Authentication required."
                    });
                }

                res.redirect("/");
            });
        }

        // Make account information available
        // to protected routes.
        req.user = users[0];

        next();
    }
    catch (error)
    {
        console.error(
            "Authentication error:",
            error.message
        );

        res.status(500).json({
            message: "Unable to verify account."
        });
    }
}


//admin authorization
// Prevents employees from accessing
// administrator-only functionality.


function requireAdmin(req, res, next)
{
    if (!req.user || req.user.Role !== "Admin")
    {
        return res.status(403).json({
            message: "Administrator access required."
        });
    }

    next();
}


//logout

router.post("/logout", (req, res) =>
{
    req.session.destroy((error) =>
    {
        if (error)
        {
            return res.status(500).json({
                message: "Unable to log out."
            });
        }

        res.clearCookie("helpdeskSession", {
            path: "/"
        });

        res.redirect("/");
    });
});


//exports the authentication

module.exports = {
    router,
    authenticate,
    requireAdmin
};
