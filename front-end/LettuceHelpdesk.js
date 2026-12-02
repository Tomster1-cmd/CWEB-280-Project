
/* =====================================
   GET HTML ELEMENTS
   ===================================== */

const ticketPopup = document.getElementById("ticketPopup");
const openTicket = document.getElementById("openTicket");
const closeButton = document.querySelector(".close");
const ticketForm = document.getElementById("ticketForm");

const supportLink = document.getElementById("supportLink");
const supportDashboard = document.getElementById("support-dashboard");
const closeSupport = document.getElementById("closeSupport");

const savePreferences = document.getElementById("savePreferences");

const firstNameInput = document.getElementById("firstName");
const lastNameInput = document.getElementById("lastName");
const departmentInput = document.getElementById("department");
const emailInput = document.getElementById("userEmail");


/* =====================================
   IT SUPPORT DASHBOARD
   ===================================== */

if (supportLink && supportDashboard)
{
    supportLink.addEventListener("click", function(event)
    {
        event.preventDefault();

        supportDashboard.style.display = "block";
        supportDashboard.scrollIntoView({ behavior: "smooth" });
    });
}

if (closeSupport && supportDashboard)
{
    closeSupport.addEventListener("click", function()
    {
        supportDashboard.style.display = "none";
    });
}


/* =====================================
   LOAD SAVED PREFERENCES
   ===================================== */

let employeePreferences = null;

try
{
    employeePreferences = JSON.parse(
        localStorage.getItem("employeePreferences")
    );
}
catch (error)
{
    console.error("Failed to load preferences:", error);
}

if (employeePreferences)
{
    firstNameInput.value = employeePreferences.firstName;
    lastNameInput.value = employeePreferences.lastName;
    departmentInput.value = employeePreferences.department;
    emailInput.value = employeePreferences.email;
}



/* =====================================
   SAVE PREFERENCES
   ===================================== */

savePreferences.addEventListener("click", function(event)
{
    event.preventDefault();

    const firstName = firstNameInput.value.trim();
    const lastName = lastNameInput.value.trim();
    const department = departmentInput.value;
    const email = emailInput.value.trim();

    if (!firstName || !lastName || !department || !email)
    {
        alert("Please complete all required fields.");
        return;
    }

    if (!emailInput.checkValidity())
    {
        alert("Please enter a valid email address.");
        return;
    }

    employeePreferences = {
        firstName: firstName,
        lastName: lastName,
        department: department,
        email: email
    };

    // Save employee information in the browser
    localStorage.setItem(
        "employeePreferences",
        JSON.stringify(employeePreferences)
    );

    alert("Your preferences have been saved successfully!");
});


/* =====================================
   OPEN TICKET POPUP
   ===================================== */

openTicket.addEventListener("click", function()
{
    if (!employeePreferences)
    {
        alert("Please complete and save your employee information in Preferences first.");
        return;
    }

    // Automatically fill in employee information
    document.getElementById("ticketName").value =
        employeePreferences.firstName + " " +
        employeePreferences.lastName;

    document.getElementById("ticketEmail").value =
        employeePreferences.email;

    // Display the ticket popup
    ticketPopup.style.display = "block";
});


/* =====================================
   CLOSE TICKET POPUP
   ===================================== */

closeButton.addEventListener("click", function()
{
    ticketPopup.style.display = "none";
});

window.addEventListener("click", function(event)
{
    if (event.target === ticketPopup)
    {
        ticketPopup.style.display = "none";
    }
});


/* =====================================
   SUBMIT SUPPORT TICKET
   ===================================== */

ticketForm.addEventListener("submit", async function(event)
{
    event.preventDefault();

    // Validate saved employee information
    if (!employeePreferences)
    {
        alert("Please save your employee preferences first.");
        return;
    }

    // Get ticket information
    const issue = document.getElementById("issue").value;
    const subject = document.getElementById("subject").value.trim();
    const description = document.getElementById("description").value.trim();

    if (!issue || !subject || !description)
    {
        alert("Please complete all ticket fields.");
        return;
    }

    const submitButton = ticketForm.querySelector(
        'button[type="submit"], input[type="submit"]'
    );

    if (submitButton)
    {
        submitButton.disabled = true;
    }

    try
    {
        // Send ticket information to the backend
        const response = await fetch("/api/tickets", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                firstName: employeePreferences.firstName,
                lastName: employeePreferences.lastName,
                department: employeePreferences.department,
                typeOfIssue: issue,
                typeOfTicket: "Technical Support",
                issueDescription: subject + ": " + description
            })
        });

        const data = await response.json();

        // Check whether the ticket was created
        if (!response.ok)
        {
            throw new Error(data.message || "Ticket submission failed.");
        }

        // Confirm successful database insertion
        alert(
            "Ticket created successfully!\nTicket ID: " +
            data.ticketId
        );

        // Reset and close the ticket form
        ticketForm.reset();
        ticketPopup.style.display = "none";
        await loadTickets();
    }
    catch (error)
    {
        console.error(error);

        alert("Failed to create ticket: " + error.message);
    }
    finally
    {
        if (submitButton)
        {
            submitButton.disabled = false;
        }
    }
});



/* =====================================
   LOAD TICKETS FROM DATABASE
   ===================================== */

async function loadTickets()
{
    const tableBody = document.getElementById("ticketTableBody");

    try
    {
        // Retrieve tickets from the backend
        const response = await fetch("/api/tickets");

        if (!response.ok)
        {
            throw new Error("Failed to retrieve tickets.");
        }

        const tickets = await response.json();

        // Clear existing table rows
        tableBody.innerHTML = "";

        // Display each ticket from the database
        tickets.forEach(function(ticket)
        {
            const newRow = tableBody.insertRow();

            const description = ticket.IssueDescription || "";

            // Extract the subject from the description
            const subject = description.split(":")[0];

            const ticketData = [
                ticket.TicketID,
                `${ticket.FirstName || ""} ${ticket.LastName || ""}`.trim(),
                ticket.NameOfDepartment,
                subject,
                ticket.Priority,
                ticket.Status
            ];

            // Insert ticket information into the table
            ticketData.forEach(function(data)
            {
                const cell = newRow.insertCell();

                cell.textContent = data ?? "";
            });

            // Display full description when hovering over subject
            newRow.cells[3].title = description;
        });

        // Display a message if no tickets exist
        if (tickets.length === 0)
        {
            const row = tableBody.insertRow();
            const cell = row.insertCell();

            cell.colSpan = 6;
            cell.textContent = "No tickets have been submitted.";
        }
    }
    catch (error)
    {
        console.error("Error loading tickets:", error);

        tableBody.innerHTML = "";

        const row = tableBody.insertRow();
        const cell = row.insertCell();

        cell.colSpan = 6;
        cell.textContent = "Unable to load tickets.";
    }
}


/* =====================================
   LOAD TICKETS WHEN PAGE OPENS
   ===================================== */

document.addEventListener("DOMContentLoaded", loadTickets);
