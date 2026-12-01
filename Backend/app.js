const express = require("express");
const path = require("path");
const db = require("./db");

const app = express();
const PORT = 3001;

app.use(express.json());

app.get("/api/health", (req, res) => {
    res.json({ message: "Lettuce Helpdesk API is running!" });
});
app.get("/api/db-test", (req, res) => {
    db.query("SELECT 1 AS result", (error, results) => {
        if (error) {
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

app.get("/api/tickets", (req, res) => {
    db.query("SELECT * FROM TicketDetailsView", (error, results) => {
        if (error) {
            console.error("Error retrieving tickets:", error.message);

            return res.status(500).json({
                message: "Failed to retrieve tickets"
            });
        }

        res.json(results);
    });
});

app.post("/api/tickets", (req, res) => {
    const {
        contactInfoId,
        typeOfIssue,
        priority,
        typeOfTicket,
        issueDescription
    } = req.body;

    // Check that required information was provided
    if (
        !Number.isInteger(contactInfoId) ||
        contactInfoId <= 0 ||
        typeof typeOfIssue !== "string" ||
        !typeOfIssue.trim() ||
        typeof typeOfTicket !== "string" ||
        !typeOfTicket.trim() ||
        typeof issueDescription !== "string" ||
        !issueDescription.trim()
    ) {
        return res.status(400).json({
            message: "Missing or invalid ticket information"
        });
    }

    const sql = "CALL CreateTicket(?, ?, ?, ?, ?)";

    db.query(
        sql,
        [
            contactInfoId,
            typeOfIssue,
            priority ?? null,
            typeOfTicket,
            issueDescription
        ],
        (error, results) => {
            if (error) {
                console.error("Error creating ticket:", error.message);

                return res.status(500).json({
                    message: "Failed to create ticket"
                });
            }

            const ticketId = results[0][0].NewTicketID;

            res.status(201).json({
                message: "Ticket created successfully",
                ticketId: ticketId
            });
        }
    );
});





const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

server.on("error", (error) => {
    console.error("Server error:", error);

});