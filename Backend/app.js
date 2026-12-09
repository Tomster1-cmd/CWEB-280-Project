const express = require("express");
const path = require("path");
const db = require("./db");

const app = express();
const PORT = 3001;

app.use(express.json());

app.use(express.static(path.join(__dirname, "../front-end")));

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

    const sql = `
        SELECT v.*,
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
        ORDER BY v.TicketID DESC
    `;

    db.query(sql, (error, results) => {

        if (error)
        {
            console.error("Error retrieving tickets:", error.message);

            return res.status(500).json({
                message: "Failed to retrieve tickets"
            });
        }

        res.json(results);
    });
});



app.post("/api/tickets", async (req, res) => {

    const {
        firstName,
        lastName,
        department,
        typeOfIssue,
        typeOfTicket,
        issueDescription
    } = req.body;

    if (![firstName, lastName, department,
        typeOfIssue, typeOfTicket, issueDescription]
        .every(value =>
            typeof value === "string" && value.trim()))
    {
        return res.status(400).json({
            message: "Missing required information"
        });
    }

    try
    {
        const connection = db.promise();

        // Find the department
        const [departments] = await connection.query(
            "SELECT DepartmentID FROM Department WHERE NameOfDepartment = ?",
            [department.trim()]
        );

        if (departments.length === 0)
        {
            return res.status(400).json({
                message: "Department not found"
            });
        }

        const departmentId = departments[0].DepartmentID;

        // Create a contact for the person submitting the ticket
        const [contacts] = await connection.query(
            "SELECT COALESCE(MAX(ContactInfoID), 0) + 1 AS NewID FROM ContactInfo"
        );

        const contactInfoId = contacts[0].NewID;

        await connection.query(
            `INSERT INTO ContactInfo
             (ContactInfoID, FirstName, LastName, DepartmentID)
             VALUES (?, ?, ?, ?)`,
            [contactInfoId, firstName.trim(),
                lastName.trim(), departmentId]
        );

        // Create the ticket using the original procedure
        const [results] = await connection.query(
            "CALL CreateTicket(?, ?, ?, ?, ?)",
            [
                contactInfoId,
                typeOfIssue,
                null,
                typeOfTicket,
                issueDescription
            ]
        );

        res.status(201).json({
            message: "Ticket created successfully",
            ticketId: results[0][0].NewTicketID
        });
    }
    catch (error)
    {
        console.error(error);

        res.status(500).json({
            message: "Failed to create ticket"
        });
    }
});






const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

server.on("error", (error) => {
    console.error("Server error:", error);

});
