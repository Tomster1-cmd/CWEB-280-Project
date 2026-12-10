
//Retrieves elements by ID
const $ = id => document.getElementById(id);

//Ticket popup elements
const ticketPopup = $("ticketPopup");
const openTicket = $("openTicket");
const closeTicket = $("closeTicket");

//Ticket submission controls
const ticketForm = $("ticketForm");
const ticketStatus = $("ticketStatus");
const submitButton = $("submitTicketButton");

//Employee ticket table
const ticketTableBody = $("ticketTableBody");

//Admin ticket controls
const adminTicketTableBody = $("adminTicketTableBody");
const adminTicketPopup = $("adminTicketPopup");
const ticketFilter = $("ticketFilter");
const completeTicket = $("completeTicket");
const reopenTicket = $("reopenTicket");
const adminTicketStatus = $("adminTicketStatus");

let adminTickets = [];
let selectedTicket = null;


//Sends requests to the backend API
async function apiRequest(url, options = {})
{
    const response = await fetch(url, {
        credentials: "same-origin",
        ...options
    });

    if (response.status === 401)
    {
        window.location.href = "/";
        throw new Error("Authentication required.");
    }

    const result = await response.json();

    if (!response.ok)
        throw new Error(result.message || "Request failed.");

    return result;
}


//Opens and closes the ticket popup
openTicket?.addEventListener("click", () =>
{
    ticketStatus.textContent = "";
    ticketPopup.showModal();
});

closeTicket?.addEventListener("click", () => ticketPopup.close());


//Ticket submission controls
ticketForm?.addEventListener("submit", async event =>
{
    event.preventDefault();

    // Retrieve ticket information.
    const submittedBy = $("ticketName").value.trim();
    const issue = $("ticketIssue").value;
    const subject = $("ticketSubject").value.trim();
    const description = $("ticketDescription").value.trim();

    // Validate required information.
    if (!submittedBy || !issue || !subject || !description)
    {
        ticketStatus.textContent = "Please complete all fields.";
        return;
    }

    // Prevent duplicate submissions.
    submitButton.disabled = true;
    ticketStatus.textContent = "Submitting ticket...";

    try
    {
        // Send the ticket to the backend API.
        const result = await apiRequest("/api/tickets", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                submittedBy,
                typeOfIssue: issue,
                typeOfTicket: issue,
                issueDescription: subject + ": " + description
            })
        });

        // Confirm successful submission.
        ticketStatus.textContent =
            "Ticket #" + result.ticketId + " created successfully.";

        ticketForm.reset();
        await loadTickets();
    }
    catch (error)
    {
        ticketStatus.textContent = error.message;
    }
    finally
    {
        submitButton.disabled = false;
    }
});


//Retrieves ticket information
function getEmployeeName(ticket)
{
    return ticket.SubmittedBy ||
        `${ticket.FirstName || ""} ${ticket.LastName || ""}`.trim() ||
        "Unknown";
}

function getTicketSubject(ticket)
{
    return (ticket.IssueDescription || "").split(":")[0] ||
        ticket.TypeOfIssue || "No subject";
}

function formatTicketDate(date)
{
    return date ? String(date).split("T")[0] : "Unknown";
}


//Displays a message inside a ticket table
function displayTableMessage(tableBody, message, columns)
{
    tableBody.replaceChildren();

    const cell = tableBody.insertRow().insertCell();
    cell.colSpan = columns;
    cell.textContent = message;
}


//Displays employee and admin tickets
function displayTickets(tableBody, tickets, isAdmin = false)
{
    tableBody.replaceChildren();

    if (!tickets.length)
    {
        displayTableMessage(tableBody, "No tickets found.", isAdmin ? 8 : 6);
        return;
    }

    tickets.forEach(ticket =>
    {
        const row = tableBody.insertRow();

        const ticketData = [
            ticket.TicketID,
            getEmployeeName(ticket),
            ticket.NameOfDepartment,
            getTicketSubject(ticket)
        ];

        if (isAdmin)
            ticketData.push(formatTicketDate(ticket.DateCreated || ticket.TicketDate));

        ticketData.push(ticket.Priority, ticket.Status);

        ticketData.forEach(value =>
        {
            row.insertCell().textContent = value ?? "";
        });

        //Creates the view ticket button
        if (isAdmin)
        {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = "View";
            button.className = "admin-view-button";
            button.onclick = () => viewAdminTicket(ticket);

            row.insertCell().appendChild(button);
        }
    });
}


//Retrieves employee tickets
async function loadTickets()
{
    if (!ticketTableBody) return;

    try
    {
        const tickets = await apiRequest("/api/tickets");
        displayTickets(ticketTableBody, tickets);
    }
    catch (error)
    {
        console.error("Ticket retrieval error:", error.message);
        displayTableMessage(ticketTableBody, "Unable to load tickets.", 6);
    }
}


//Retrieves all tickets for the admin
async function loadAdminTickets()
{
    if (!adminTicketTableBody) return;

    try
    {
        adminTickets = await apiRequest("/api/admin/tickets");
        displayAdminTickets();
        updateTicketStatistics();
    }
    catch (error)
    {
        console.error("Admin ticket retrieval error:", error.message);
        displayTableMessage(adminTicketTableBody, "Unable to load admin tickets.", 8);

        adminTickets = [];

        $("totalTickets").textContent = "-";
        $("incompleteTickets").textContent = "-";
        $("completedTickets").textContent = "-";
    }
}


//Filters and displays admin tickets
function displayAdminTickets()
{
    const filter = ticketFilter.value;

    const tickets = adminTickets.filter(ticket =>
        filter === "All" || ticket.Status === filter
    );

    displayTickets(adminTicketTableBody, tickets, true);
}

ticketFilter?.addEventListener("change", displayAdminTickets);


//Updates the admin ticket statistics
function updateTicketStatistics()
{
    $("totalTickets").textContent = adminTickets.length;

    $("incompleteTickets").textContent =
        adminTickets.filter(ticket => ticket.Status === "Incomplete").length;

    $("completedTickets").textContent =
        adminTickets.filter(ticket => ticket.Status === "Completed").length;
}


//Displays the selected ticket details
function viewAdminTicket(ticket)
{
    selectedTicket = ticket;

    $("detailTicketID").textContent = ticket.TicketID;
    $("detailEmployee").textContent = getEmployeeName(ticket);
    $("detailDepartment").textContent = ticket.NameOfDepartment || "Unknown";
    $("detailDate").textContent = formatTicketDate(ticket.DateCreated || ticket.TicketDate);
    $("detailPriority").textContent = ticket.Priority;
    $("detailStatus").textContent = ticket.Status;
    $("detailDescription").textContent = ticket.IssueDescription || "No description.";

    completeTicket.hidden = ticket.Status !== "Incomplete";
    reopenTicket.hidden = ticket.Status !== "Completed";
    adminTicketStatus.textContent = "";

    if (!adminTicketPopup.open)
        adminTicketPopup.showModal();
}


//Closes the admin ticket popup
$("closeAdminTicket")?.addEventListener("click", () =>
{
    adminTicketPopup.close();
    selectedTicket = null;
});


//Updates the ticket status in the database
async function updateTicketStatus(action)
{
    if (!selectedTicket) return;

    completeTicket.disabled = reopenTicket.disabled = true;
    adminTicketStatus.textContent = "Updating ticket...";

    try
    {
        await apiRequest(
            `/api/admin/tickets/${selectedTicket.TicketID}/${action}`,
            {method: "PATCH"}
        );

        await loadAdminTickets();
        adminTicketPopup.close();
        selectedTicket = null;
    }
    catch (error)
    {
        adminTicketStatus.textContent = error.message;
    }
    finally
    {
        completeTicket.disabled = reopenTicket.disabled = false;
    }
}


//Completes and reopens tickets
completeTicket?.addEventListener("click", () => updateTicketStatus("complete"));
reopenTicket?.addEventListener("click", () => updateTicketStatus("reopen"));


//Loads the tickets when the dashboard opens
document.addEventListener("DOMContentLoaded", () =>
{
    loadTickets();
    loadAdminTickets();
});
