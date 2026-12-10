
USE cweb_280_project;



  -- REMOVE FOREIGN KEY CONSTRAINTS


ALTER TABLE CompletedTickets
    DROP FOREIGN KEY completedtickets_ibfk_1;

ALTER TABLE IncompleteTickets
    DROP FOREIGN KEY incompletetickets_ibfk_1;

ALTER TABLE Ticket
    DROP FOREIGN KEY ticket_ibfk_2;



  -- ENABLE AUTOMATIC ID GENERATION


ALTER TABLE Issues
    MODIFY COLUMN IssuesID INT NOT NULL AUTO_INCREMENT;

ALTER TABLE Ticket
    MODIFY COLUMN TicketID INT NOT NULL AUTO_INCREMENT;



  -- RESTORE FOREIGN KEY CONSTRAINTS


ALTER TABLE Ticket
    ADD CONSTRAINT ticket_ibfk_2
        FOREIGN KEY (IssuesID)
            REFERENCES Issues(IssuesID);

ALTER TABLE IncompleteTickets
    ADD CONSTRAINT incompletetickets_ibfk_1
        FOREIGN KEY (TicketID)
            REFERENCES Ticket(TicketID);

ALTER TABLE CompletedTickets
    ADD CONSTRAINT completedtickets_ibfk_1
        FOREIGN KEY (TicketID)
            REFERENCES Ticket(TicketID);



 --  ADD ISSUE DESCRIPTION


ALTER TABLE Issues
    ADD COLUMN IssueDescription TEXT
        AFTER TypeOfIssue;



 --  UPDATE EXISTING DEPARTMENTS


UPDATE Department
SET NameOfDepartment = 'Human Resources'
WHERE DepartmentID = 2;



--   ADD MISSING DEPARTMENTS


INSERT INTO Department
(DepartmentID, NameOfDepartment, TypeOfDepartment)
VALUES
    (3, 'Accounting', 'Finance'),
    (4, 'Sales', 'Business'),
    (5, 'Marketing', 'Business'),
    (6, 'Administration', 'Management'),
    (7, 'Other', 'General');



   -- VERIFY DATABASE CHANGES


DESCRIBE Issues;

DESCRIBE Ticket;

DESCRIBE ContactInfo;

SHOW CREATE TABLE Ticket;

SELECT * FROM Department;



-- Stores the name of the person who
-- submitted a ticket separately from
-- the authenticated account.


ALTER TABLE Ticket
    ADD COLUMN SubmittedBy VARCHAR(100);

-- V7 - Associates tickets with user accounts

ALTER TABLE Ticket
    ADD COLUMN UserID INT NULL,
    ADD CONSTRAINT fk_ticket_user
        FOREIGN KEY (UserID) REFERENCES Users(UserID);