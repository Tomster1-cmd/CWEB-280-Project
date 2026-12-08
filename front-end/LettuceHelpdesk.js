
/* =====================================
   GET HTML ELEMENTS
   ===================================== */

// Get the ticket popup
const ticketPopup = document.getElementById("ticketPopup");

// Get the Create Ticket button
const openTicket = document.getElementById("openTicket");

// Get the close button
const closeButton = document.querySelector("#ticketPopup .close");

// Get the ticket form
const ticketForm = document.getElementById("ticketForm");

/* =====================================
   ADMINISTRATOR VARIABLES
   ===================================== */

let isAdmin = false;

let selectedTicket = null;

const tickets = [];

const adminLogin = document.getElementById("adminLogin");

const adminLogout = document.getElementById("adminLogout");

const adminLoginPopup =
    document.getElementById("adminLoginPopup");

const adminLoginForm =
    document.getElementById("adminLoginForm");

const ticketDetailsPopup =
    document.getElementById("ticketDetailsPopup");

//Support Link
const supportLink = document.getElementById("supportLink");
const supportDashboard = document.getElementById("support-dashboard");

supportLink.addEventListener("click", function(event)
{
    event.preventDefault();

    // Prevent regular users from accessing IT Support
    if (!isAdmin)
    {
        alert("Administrator access required.");
        return;
    }

    displayAdminTickets();

    supportDashboard.style.display = "block";

    supportDashboard.scrollIntoView(
        { behavior: "smooth" }
    );
});

// Close IT Support Dashboard
const closeSupport = document.getElementById("closeSupport");

closeSupport.addEventListener("click", function()
{
    supportDashboard.style.display = "none";
});


/* =====================================
   OPEN TICKET POPUP
   ===================================== */

openTicket.addEventListener("click", function()
{
    const firstName = document.getElementById("firstName").value;
    const lastName = document.getElementById("lastName").value;
    const department = document.getElementById("department").value;
    const email = document.getElementById("userEmail").value;

    if (!firstName || !lastName || !department || !email)
    {
        alert("Please complete your employee information in Preferences first.");
        return;
    }

    // Automatically fill in employee information
    document.getElementById("ticketName").value =
        firstName + " " + lastName;

    document.getElementById("ticketEmail").value = email;

    // Display the ticket popup
    ticketPopup.style.display = "block";
});


/* =====================================
   SAVE PREFERENCES
   ===================================== */

const savePreferences = document.getElementById("savePreferences");

savePreferences.addEventListener("click", function()
{
    const firstName = document.getElementById("firstName").value;
    const lastName = document.getElementById("lastName").value;
    const department = document.getElementById("department").value;
    const email = document.getElementById("userEmail").value;

    if (!firstName || !lastName || !department || !email)
    {
        alert("Please complete all required fields.");
        return;
    }

    alert("Your preferences have been saved successfully!");
});

/* =====================================
   CLOSE TICKET POPUP
   ===================================== */

// Close popup when X is clicked
closeButton.addEventListener("click", function()
{
    ticketPopup.style.display = "none";
});

// Close popup when clicking outside the form
window.addEventListener("click", function(event)
{
    if (event.target === ticketPopup) {
        ticketPopup.style.display = "none";
    }
});


/* =====================================
   SUBMIT SUPPORT TICKET
   ===================================== */

ticketForm.addEventListener("submit", function(event)
{
    event.preventDefault();

    const firstName =
        document.getElementById("firstName").value;

    const lastName =
        document.getElementById("lastName").value;

    const department =
        document.getElementById("department").value;

    const email =
        document.getElementById("userEmail").value;

    const issue =
        document.getElementById("issue").value;

    const priority =
        document.getElementById("priority").value;

    const subject =
        document.getElementById("subject").value;

    const description =
        document.getElementById("description").value;

    const tableBody =
        document.querySelector("#ticketTable tbody");

    const ticketID =
        String(tableBody.rows.length + 1).padStart(3, "0");

    // Store all ticket information
    const ticket =
        {
            id: ticketID,
            employee: firstName + " " + lastName,
            department: department,
            email: email,
            issue: issue,
            priority: priority,
            subject: subject,
            description: description,
            status: "Pending"
        };

    // Add ticket to the tickets array
    tickets.push(ticket);

    // Create a new row in My Tickets
    const newRow = tableBody.insertRow();

    newRow.dataset.ticketId = ticket.id;

    const ticketData = [
        ticket.id,
        ticket.employee,
        ticket.department,
        ticket.subject,
        ticket.priority,
        ticket.status
    ];

    ticketData.forEach(function(data)
    {
        const cell = newRow.insertCell();

        cell.textContent = data;
    });

    // Update administrator table if logged in
    if (isAdmin)
    {
        displayAdminTickets();
    }

    alert("Your ticket has been successfully submitted!");

    ticketForm.reset();

    ticketPopup.style.display = "none";
});

/* =====================================
   VIEW FULL SUPPORT TICKET DETAILS
   ===================================== */

function viewTicketDetails(ticketID)
{
    if (!isAdmin)
    {
        return;
    }

    selectedTicket = tickets.find(function(ticket)
    {
        return ticket.id === ticketID;
    });

    if (!selectedTicket)
    {
        return;
    }

    const details =
        document.getElementById("ticketDetails");

    details.replaceChildren();

    const fields = [
        ["Ticket ID", selectedTicket.id],
        ["Employee", selectedTicket.employee],
        ["Department", selectedTicket.department],
        ["Email", selectedTicket.email],
        ["Issue Category", selectedTicket.issue],
        ["Priority", selectedTicket.priority],
        ["Subject", selectedTicket.subject],
        ["Full Description", selectedTicket.description],
        ["Status", selectedTicket.status]
    ];

    fields.forEach(function(field)
    {
        const paragraph = document.createElement("p");

        const label = document.createElement("strong");

        label.textContent = field[0] + ": ";

        paragraph.appendChild(label);

        paragraph.appendChild(
            document.createTextNode(field[1])
        );

        details.appendChild(paragraph);
    });

    document.getElementById("updateStatus").value =
        selectedTicket.status;

    ticketDetailsPopup.style.display = "block";
}


/* Close Ticket Details Popup */

document.getElementById("closeTicketDetails")
    .addEventListener("click", function()
    {
        ticketDetailsPopup.style.display = "none";
    });

/* =====================================
   ADMINISTRATOR LOGIN
   ===================================== */

adminLogin.addEventListener("click", function()
{
    adminLoginPopup.style.display = "block";
});

document.getElementById("closeAdminLogin")
    .addEventListener("click", function()
    {
        adminLoginPopup.style.display = "none";
    });

adminLoginForm.addEventListener("submit", function(event)
{
    event.preventDefault();

    const username =
        document.getElementById("adminUsername").value;

    const password =
        document.getElementById("adminPassword").value;

    // Demonstration credentials only
    if (username === "admin" && password === "Lettuce2026")
    {
        isAdmin = true;

        supportLink.style.display = "inline-block";

        adminLogin.style.display = "none";

        adminLogout.style.display = "inline-block";

        adminLoginPopup.style.display = "none";

        document.getElementById("loginError").textContent = "";

        adminLoginForm.reset();

        displayAdminTickets();

        alert("Administrator login successful!");
    }
    else
    {
        document.getElementById("loginError").textContent =
            "Incorrect username or password.";
    }
});

/* =====================================
   ADMINISTRATOR LOGOUT
   ===================================== */

adminLogout.addEventListener("click", function()
{
    isAdmin = false;

    selectedTicket = null;

    supportLink.style.display = "none";

    supportDashboard.style.display = "none";

    ticketDetailsPopup.style.display = "none";

    adminLogout.style.display = "none";

    adminLogin.style.display = "inline-block";

    document.querySelector("#adminTicketTable tbody")
        .replaceChildren();

    document.getElementById("ticketDetails")
        .replaceChildren();

    alert("You have been logged out.");
});

/* =====================================
   DISPLAY ADMINISTRATOR TICKETS
   ===================================== */

function displayAdminTickets()
{
    if (!isAdmin)
    {
        return;
    }

    const tableBody =
        document.querySelector("#adminTicketTable tbody");

    tableBody.replaceChildren();

    tickets.forEach(function(ticket)
    {
        const row = tableBody.insertRow();

        const ticketData = [
            ticket.id,
            ticket.employee,
            ticket.department,
            ticket.subject,
            ticket.priority,
            ticket.status
        ];

        ticketData.forEach(function(data)
        {
            const cell = row.insertCell();

            cell.textContent = data;
        });

        // Create View Details button
        const actionCell = row.insertCell();

        const viewButton = document.createElement("button");

        viewButton.textContent = "View Details";

        viewButton.addEventListener("click", function()
        {
            viewTicketDetails(ticket.id);
        });

        actionCell.appendChild(viewButton);
    });
}

/* =====================================
   UPDATE SUPPORT TICKET STATUS
   ===================================== */

document.getElementById("saveTicketStatus")
    .addEventListener("click", function()
    {
        if (!isAdmin || !selectedTicket)
        {
            return;
        }

        const newStatus =
            document.getElementById("updateStatus").value;

        selectedTicket.status = newStatus;

        // Update the employee's My Tickets table
        const rows =
            document.querySelectorAll("#ticketTable tbody tr");

        rows.forEach(function(row)
        {
            if (row.dataset.ticketId === selectedTicket.id)
            {
                row.cells[5].textContent = newStatus;
            }
        });

        // Refresh the administrator table
        displayAdminTickets();

        ticketDetailsPopup.style.display = "none";

        alert("Ticket status updated successfully!");
    });
