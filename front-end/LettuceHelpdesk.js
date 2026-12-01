
/* =====================================
   GET HTML ELEMENTS
   ===================================== */

// Get the ticket popup
const ticketPopup = document.getElementById("ticketPopup");

// Get the Create Ticket button
const openTicket = document.getElementById("openTicket");

// Get the close button
const closeButton = document.querySelector(".close");

// Get the ticket form
const ticketForm = document.getElementById("ticketForm");

//Support Link
const supportLink = document.getElementById("supportLink");
const supportDashboard = document.getElementById("support-dashboard");

supportLink.addEventListener("click", function(event)
{
    event.preventDefault();

    supportDashboard.style.display = "block";
    supportDashboard.scrollIntoView({ behavior: "smooth" });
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
    // Prevent page refresh
    event.preventDefault();

    // Get employee information from Preferences
    const firstName = document.getElementById("firstName").value;
    const lastName = document.getElementById("lastName").value;
    const department = document.getElementById("department").value;
    const email = document.getElementById("userEmail").value;

    // Get ticket information
    const issue = document.getElementById("issue").value;
    const priority = document.getElementById("priority").value;
    const subject = document.getElementById("subject").value;
    const description = document.getElementById("description").value;

    // Get the ticket table
    const ticketTable = document.getElementById("ticketTable");

    // Get the table body
    const tableBody = ticketTable.querySelector("tbody");

    // Generate the next ticket ID
    const ticketID = String(tableBody.rows.length + 1).padStart(3, "0");

    // Create a new table row
    const newRow = tableBody.insertRow();

    // Add ticket information to the new row
    const ticketData = [
        ticketID,
        firstName + " " + lastName,
        department,
        subject,
        priority,
        "Pending"
    ];

    // Insert each piece of information into the table
    ticketData.forEach(function(data)
    {
        const cell = newRow.insertCell();
        cell.textContent = data;
    });

    // Store description as a tooltip on the subject
    newRow.cells[3].title = description;

    // Display confirmation
    alert("Your ticket has been successfully submitted!");

    // Reset the ticket form
    ticketForm.reset();

    // Close the popup
    ticketPopup.style.display = "none";
});

