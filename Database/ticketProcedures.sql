
USE cweb_280_project;

DELIMITER $$

DROP PROCEDURE IF EXISTS CompleteTicket$$

CREATE PROCEDURE CompleteTicket(
    IN p_TicketID INT
)
BEGIN

    DECLARE v_TypeOfTicket VARCHAR(50);
    DECLARE v_IncompleteID INT DEFAULT NULL;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
        BEGIN
            ROLLBACK;
            RESIGNAL;
        END;

    START TRANSACTION;

    -- Find the incomplete ticket
    SELECT
        -- Selects both the IncompleteTicketsID then the type of that ticket
        IncompleteTicketsID,
        TypeOfTicket
    INTO
        v_IncompleteID,
        v_TypeOfTicket
    FROM IncompleteTickets
    WHERE TicketID = p_TicketID
    LIMIT 1
    FOR UPDATE;

    -- Check if the ticket is incomplete
    IF v_IncompleteID IS NULL THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Ticket does not exist or is not incomplete';
    END IF;

    -- Prevent duplicate completed tickets
    IF EXISTS (
        SELECT 1
        FROM CompletedTickets
        WHERE TicketID = p_TicketID
    ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Ticket has already been completed';
    END IF;

    -- Add the completed ticket
    INSERT INTO CompletedTickets (
        TicketID,
        DateFinished,
        TypeOfTicket
    )
    VALUES (
               p_TicketID,
               CURDATE(),
               v_TypeOfTicket
           );

    -- Remove the incomplete ticket
    DELETE FROM IncompleteTickets
    WHERE IncompleteTicketsID = v_IncompleteID;

    COMMIT;

END$$


-- REOPEN TICKET PROCEDURE

DROP PROCEDURE IF EXISTS ReopenTicket$$

CREATE PROCEDURE ReopenTicket(
    IN p_TicketID INT
)
BEGIN

    DECLARE v_TypeOfTicket VARCHAR(50);
    DECLARE v_CompletedID INT DEFAULT NULL;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
        BEGIN
            ROLLBACK;
            RESIGNAL;
        END;

    START TRANSACTION;

    -- Find the completed ticket
    SELECT
        CompletedTicketsID,
        TypeOfTicket
    INTO
        v_CompletedID,
        v_TypeOfTicket
    FROM CompletedTickets
    WHERE TicketID = p_TicketID
    LIMIT 1
    FOR UPDATE;

    -- Check if the ticket is completed
    IF v_CompletedID IS NULL THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Ticket does not exist or is not completed';
    END IF;

    -- Prevent duplicate incomplete tickets
    IF EXISTS (
        SELECT 1
        FROM IncompleteTickets
        WHERE TicketID = p_TicketID
    ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Ticket is already incomplete';
    END IF;

    -- Add the reopened ticket
    INSERT INTO IncompleteTickets (
        TicketID,
        DateMade,
        TypeOfTicket
    )
    VALUES (
               p_TicketID,
               CURDATE(),
               v_TypeOfTicket
           );

    -- Remove the completed ticket
    DELETE FROM CompletedTickets
    WHERE CompletedTicketsID = v_CompletedID;

    COMMIT;

END$$


-- creates ticket

DROP PROCEDURE IF EXISTS CreateTicket$$

CREATE PROCEDURE CreateTicket(
    IN p_ContactInfoID INT,
    IN p_TypeOfIssue VARCHAR(50),
    IN p_Priority VARCHAR(50),
    IN p_TypeOfTicket VARCHAR(50),
    IN p_IssueDescription TEXT,
    IN p_SubmittedBy VARCHAR(100),
    IN p_UserID INT
)
BEGIN

    DECLARE v_IssuesID INT;
    DECLARE v_TicketID INT;

    -- Roll back all changes if an error occurs.
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
        BEGIN
            ROLLBACK;
            RESIGNAL;
        END;

    START TRANSACTION;

    -- Validate that a contact ID has been provided.
    IF p_ContactInfoID IS NULL THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Contact ID is required';
    END IF;

    -- Validate that the submitter's name is provided.
    IF p_SubmittedBy IS NULL
        OR TRIM(p_SubmittedBy) = '' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Submitter name is required';
    END IF;

    -- Validate that an issue type has been provided.
    IF p_TypeOfIssue IS NULL
        OR TRIM(p_TypeOfIssue) = '' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Issue type is required';
    END IF;

    -- Validate that an issue description has been provided.
    IF p_IssueDescription IS NULL
        OR TRIM(p_IssueDescription) = '' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Issue description is required';
    END IF;

    -- Validate that a ticket category has been provided.
    IF p_TypeOfTicket IS NULL
        OR TRIM(p_TypeOfTicket) = '' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Ticket category is required';
    END IF;

    -- Verify that the associated contact exists.
    IF NOT EXISTS (
        SELECT 1
        FROM ContactInfo
        WHERE ContactInfoID = p_ContactInfoID
    ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Contact does not exist';
    END IF;

    -- Verify that the employee account exists.
    IF NOT EXISTS (
        SELECT 1
        FROM Users
        WHERE UserID = p_UserID
          AND ContactInfoID = p_ContactInfoID
          AND Role = 'Employee'
    ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Invalid employee account';
    END IF;

    -- Create the issue and calculate its priority.
    INSERT INTO Issues (
        TypeOfIssue,
        IssueDescription,
        IssueDate,
        Priority
    )
    VALUES (
               p_TypeOfIssue,
               p_IssueDescription,
               CURDATE(),
               CalculatePriority(
                       p_TypeOfIssue,
                       p_IssueDescription
               )
           );

    -- Retrieve the automatically generated issue ID.
    SET v_IssuesID = LAST_INSERT_ID();

    -- Create the ticket and store the submitter's name.
    INSERT INTO Ticket (
        TicketDate,
        ContactInfoID,
        IssuesID,
        SubmittedBy,
        UserID
    )
    VALUES (
               CURDATE(),
               p_ContactInfoID,
               v_IssuesID,
               TRIM(p_SubmittedBy),
               p_UserID
           );

    -- Retrieve the automatically generated ticket ID.
    SET v_TicketID = LAST_INSERT_ID();

    -- Register the ticket as incomplete.
    INSERT INTO IncompleteTickets (
        TicketID,
        DateMade,
        TypeOfTicket
    )
    VALUES (
               v_TicketID,
               CURDATE(),
               p_TypeOfTicket
           );

    -- Save all database changes.
    COMMIT;

    -- Return the newly created ticket ID.
    SELECT v_TicketID AS NewTicketID;

END$$

DELIMITER ;
