
const express = require("express");
const path = require("path");
const db = require("./db");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const {engine} = require("express-handlebars");
const session = require("express-session");


const {
    router: authRouter,
    authenticate,
    requireAdmin
} = require("./authentication");

const app = express();
const PORT = 3001;


//The server middleware so it can run
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());


//session cookies config
if (!process.env.SESSION_SECRET)
{
    throw new Error("SESSION_SECRET is required.");
}

app.use(session({
    name: "helpdeskSession",

    secret: process.env.SESSION_SECRET,

    resave: false,

    saveUninitialized: false,

    cookie: {
        httpOnly: true,

        secure: process.env.NODE_ENV === "production",

        sameSite: "strict",

        maxAge: 60 * 60 * 1000
    }
}));


//Handlebars config

app.engine("handlebars", engine({
    defaultLayout: false
}));

app.set("view engine", "handlebars");

app.set(
    "views",
    path.join(__dirname, "../front-end/views")
);


//login and authentication routes

app.use(authRouter);

app.get("/", (req, res) =>
{
    res.sendFile(
        path.join(__dirname, "../front-end/login.html")
    );
});


//Security controls for the dashboard

app.get("/dashboard", authenticate, (req, res) =>
{
    res.set("Cache-Control", "no-store");

    res.render("dashboard", {
        username: req.user.Username,
        role: req.user.Role,
        isAdmin: req.user.Role === "Admin"
    });
});


//Non admin assets

const publicFiles = [
    "login.css",
    "login.js",
    "LettuceHelpdesk.css",
    "LettuceHelpdesk.js",
    "dashboard.js"
];

for (const file of publicFiles)
{
    app.get("/" + file, (req, res) =>
    {
        res.sendFile(
            path.join(__dirname, "../front-end", file)
        );
    });
}


//redirection for the old HTML entry points

app.get(["/index.html", "/login.html"], (req, res) =>
{
    res.redirect("/");
});


//Checks if the API is running

app.get("/api/health", (req, res) =>
{
    res.json({
        message: "Lettuce Helpdesk API is running!"
    });
});


//Tests the database connection

app.get("/api/db-test", authenticate, requireAdmin, (req, res) =>
{
    db.query("SELECT 1 AS result", (error, results) =>
    {
        if (error)
        {
            console.error("Database error:", error.message);

            return res.status(500).json({
                message: "Database connection failed"
            });
        }

        res.json({
            message: "Connected to MySQL!",
            result: results[0].result
        });
    });
});


//Retrieves tickets for the logged in employee

app.get("/api/tickets", authenticate, async (req, res) =>
{
    try
    {
        const sql = `
            SELECT v.*, t.SubmittedBy,

                CASE
                    WHEN EXISTS (
                        SELECT 1
                        FROM CompletedTickets c
                        WHERE c.TicketID = v.TicketID
                    ) THEN 'Completed'

                    WHEN EXISTS (
                        SELECT 1
                        FROM IncompleteTickets i
                        WHERE i.TicketID = v.TicketID
                    ) THEN 'Incomplete'

                    ELSE 'Unknown'
                END AS Status

            FROM TicketDetailsView v

            INNER JOIN Ticket t
                ON t.TicketID = v.TicketID

            WHERE t.ContactInfoID = ?

            ORDER BY v.TicketID DESC
        `;

        const parameters = [req.user.ContactInfoID];

        const [tickets] = await db.promise().query(
            sql,
            parameters
        );

        res.set("Cache-Control", "no-store");
        res.json(tickets);
    }
    catch (error)
    {
        console.error(
            "Error retrieving tickets:",
            error.message
        );

        res.status(500).json({
            message: "Failed to retrieve tickets."
        });
    }
});


//Retrieves all tickets for the admin

app.get("/api/admin/tickets", authenticate, requireAdmin, async (req, res) =>
{
    try
    {
        const sql = `
            SELECT v.*, t.SubmittedBy,

                DATE_FORMAT(t.TicketDate, '%Y-%m-%d') AS DateCreated,

                CASE
                    WHEN EXISTS (
                        SELECT 1
                        FROM CompletedTickets c
                        WHERE c.TicketID = v.TicketID
                    ) THEN 'Completed'

                    WHEN EXISTS (
                        SELECT 1
                        FROM IncompleteTickets i
                        WHERE i.TicketID = v.TicketID
                    ) THEN 'Incomplete'

                    ELSE 'Unknown'
                END AS Status

            FROM TicketDetailsView v

            INNER JOIN Ticket t
                ON t.TicketID = v.TicketID

            ORDER BY v.TicketID DESC
        `;

        const [tickets] = await db.promise().query(sql);

        res.set("Cache-Control", "no-store");
        res.json(tickets);
    }
    catch (error)
    {
        console.error(
            "Error retrieving admin tickets:",
            error.message
        );

        res.status(500).json({
            message: "Failed to retrieve admin tickets."
        });
    }
});


//Retrieves ticket statistics for the admin

app.get("/api/admin/statistics", authenticate, requireAdmin, async (req, res) =>
{
    try
    {
        const [statistics] = await db.promise().query(
            "SELECT * FROM TicketStatisticsView"
        );

        res.set("Cache-Control", "no-store");
        res.json(statistics[0] || {});
    }
    catch (error)
    {
        console.error(
            "Error retrieving ticket statistics:",
            error.message
        );

        res.status(500).json({
            message: "Failed to retrieve ticket statistics."
        });
    }
});


//Completes a ticket

app.patch("/api/admin/tickets/:id/complete", authenticate, requireAdmin, async (req, res) =>
{
    const ticketID = Number(req.params.id);

    if (!Number.isSafeInteger(ticketID) || ticketID <= 0)
    {
        return res.status(400).json({
            message: "Invalid ticket ID."
        });
    }

    try
    {
        const [tickets] = await db.promise().query(
            "SELECT TicketID FROM IncompleteTickets WHERE TicketID = ?",
            [ticketID]
        );

        if (tickets.length === 0)
        {
            return res.status(409).json({
                message: "Ticket does not exist or is already completed."
            });
        }

        await db.promise().query(
            "CALL CompleteTicket(?)",
            [ticketID]
        );

        res.json({
            message: "Ticket completed successfully."
        });
    }
    catch (error)
    {
        console.error(
            "Error completing ticket:",
            error.message
        );

        res.status(500).json({
            message: "Failed to complete ticket."
        });
    }
});


//Reopens a ticket

app.patch("/api/admin/tickets/:id/reopen", authenticate, requireAdmin, async (req, res) =>
{
    const ticketID = Number(req.params.id);

    if (!Number.isSafeInteger(ticketID) || ticketID <= 0)
    {
        return res.status(400).json({
            message: "Invalid ticket ID."
        });
    }

    try
    {
        const [tickets] = await db.promise().query(
            "SELECT TicketID FROM CompletedTickets WHERE TicketID = ?",
            [ticketID]
        );

        if (tickets.length === 0)
        {
            return res.status(409).json({
                message: "Ticket does not exist or is already incomplete."
            });
        }

        await db.promise().query(
            "CALL ReopenTicket(?)",
            [ticketID]
        );

        res.json({
            message: "Ticket reopened successfully."
        });
    }
    catch (error)
    {
        console.error(
            "Error reopening ticket:",
            error.message
        );

        res.status(500).json({
            message: "Failed to reopen ticket."
        });
    }
});


//Authenticates ticket

app.post("/api/tickets", authenticate, async (req, res) =>
{
    const {
        typeOfIssue,
        typeOfTicket,
        issueDescription,
        submittedBy
    } = req.body || {};

    if (![typeOfIssue, typeOfTicket, issueDescription, submittedBy]
        .every(value =>
            typeof value === "string" && value.trim()))
    {
        return res.status(400).json({
            message: "Missing required ticket information."
        });
    }

    if (submittedBy.trim().length > 100)
    {
        return res.status(400).json({
            message: "Submitter name is too long."
        });
    }

    try
    {
        const [results] = await db.promise().query(
            "CALL CreateTicket(?, ?, ?, ?, ?, ?)",
            [
                req.user.ContactInfoID,
                typeOfIssue.trim(),
                null,
                typeOfTicket.trim(),
                issueDescription.trim(),
                submittedBy.trim()
            ]
        );

        res.status(201).json({
            message: "Ticket created successfully.",
            ticketId: results[0][0].NewTicketID
        });
    }
    catch (error)
    {
        console.error(
            "Ticket creation error:",
            error.message
        );

        res.status(500).json({
            message: "Failed to create ticket."
        });
    }
});



const server = app.listen(PORT, () =>
{
    console.log(`Server running on http://localhost:${PORT}`);
});

server.on("error", (error) =>
{
    console.error("Server error:", error);
});
