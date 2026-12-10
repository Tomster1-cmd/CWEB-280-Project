
//Ticket popup elements
const ticketPopup = document.getElementById("ticketPopup");
const openTicket = document.getElementById("openTicket");
const closeTicket = document.getElementById("closeTicket");

//Opens the ticket popup
openTicket.addEventListener("click", () =>
{
    ticketPopup.showModal();
});

//Closes the ticket popup
closeTicket.addEventListener("click", () =>
{
    ticketPopup.close();
});


//Ticket submission controls

const ticketForm = document.getElementById("ticketForm");
const ticketStatus = document.getElementById("ticketStatus");
const submitButton = document.getElementById("submitTicketButton");

ticketForm.addEventListener("submit", async function(event)
{
    event.preventDefault();

    // Retrieve ticket information.
    const issue = document.getElementById("ticketIssue").value;

    const subject = document.getElementById("ticketSubject")
        .value.trim();

    const description = document.getElementById("ticketDescription")
        .value.trim();

    // Validate required information.
    if (!issue || !subject || !description)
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
        const response = await fetch("/api/tickets", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "same-origin",

            body: JSON.stringify({
                typeOfIssue: issue,
                typeOfTicket: issue,
                issueDescription: subject + ": " + description
            })
        });

        const result = await response.json();

        if (!response.ok)
        {
            throw new Error(
                result.message || "Unable to submit ticket."
            );
        }

        // Confirm successful submission.
        ticketStatus.textContent =
            "Ticket #" + result.ticketId + " created successfully.";

        ticketForm.reset();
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