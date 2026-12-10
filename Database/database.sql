
/*
    This file creates the database with each of the tables.
    These tables manage the data for departments, employee information,
    user accounts, issues and Tickets ranging from incomplete to complete.

    This file does not require another file to run properly.
*/

CREATE DATABASE IF NOT EXISTS cweb_280_project;

USE cweb_280_project;


-- Stores organized departments
-- Each of the departments has its own unique ID from the DepartmentID
-- Can be associated with multiple employees contacts info

CREATE TABLE IF NOT EXISTS Department (

   DepartmentID INT PRIMARY KEY,

   NameOfDepartment VARCHAR(50),

   TypeOfDepartment VARCHAR(50)

);


-- Contact Information
/*
 Stores employee contact information including their first name, last name,
 employee id, and the department associated with them.
*/

CREATE TABLE IF NOT EXISTS ContactInfo (

    ContactInfoID INT PRIMARY KEY,

    FirstName VARCHAR(50),

    LastName VARCHAR(50),

    DepartmentID INT,

    EmployeeID INT,

    FOREIGN KEY (DepartmentID)

        REFERENCES Department(DepartmentID)

);


-- User accounts
-- Stores both the authentication information and account permissions.

CREATE TABLE IF NOT EXISTS Users (

  UserID INT AUTO_INCREMENT PRIMARY KEY,

  ContactInfoID INT NOT NULL,

  Username VARCHAR(50) NOT NULL UNIQUE,

  PasswordHash VARCHAR(255) NOT NULL,

  Role ENUM('Employee', 'Admin') NOT NULL DEFAULT 'Employee',

  CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_users_contact

      FOREIGN KEY (ContactInfoID)

          REFERENCES ContactInfo(ContactInfoID)

);


-- Issues
/*
 Stores reported issues including the category of the issue
 either being the network, software, hardware. The table also will save the
 date for each of the issues.
*/

CREATE TABLE IF NOT EXISTS Issues (

     IssuesID INT AUTO_INCREMENT PRIMARY KEY,

     TypeOfIssue VARCHAR(50),

     IssueDescription TEXT,

     IssueDate DATE,

     Priority VARCHAR(50)

);


-- Tickets
/*
 Stores the users tickets including the creation of the ticket,
 the table also references the employees contact information.
 Each ticket is associated with the account that created it.
*/

CREATE TABLE IF NOT EXISTS Ticket (

  TicketID INT AUTO_INCREMENT PRIMARY KEY,

  TicketDate DATE,

  ContactInfoID INT,

  IssuesID INT,

  SubmittedBy VARCHAR(100),

  UserID INT NULL,

  FOREIGN KEY (ContactInfoID)

      REFERENCES ContactInfo(ContactInfoID),

  FOREIGN KEY (IssuesID)

      REFERENCES Issues(IssuesID),

  CONSTRAINT fk_ticket_user

      FOREIGN KEY (UserID)

          REFERENCES Users(UserID)

);


-- Incomplete Tickets
/*
 Stores the incomplete tickets inside a separate table for easier
 organization and calling of tables. Each ticket has its own unique id,
 uses the ticketID from the ticket table.
*/

CREATE TABLE IF NOT EXISTS IncompleteTickets (

    IncompleteTicketsID INT AUTO_INCREMENT PRIMARY KEY,

    TicketID INT,

    DateMade DATE,

    TypeOfTicket VARCHAR(50),

    FOREIGN KEY (TicketID)

        REFERENCES Ticket(TicketID)

);


-- Completed Tickets
/*
 Similar to the incomplete tickets table the completed tickets table
 sorts the tickets into the completed tickets table, each completed ticket will
 also have the ticket id from the ticket table.
*/

CREATE TABLE IF NOT EXISTS CompletedTickets (

   CompletedTicketsID INT AUTO_INCREMENT PRIMARY KEY,

   TicketID INT,

   DateFinished DATE,

   TypeOfTicket VARCHAR(50),

   FOREIGN KEY (TicketID)

       REFERENCES Ticket(TicketID)

);


-- Check that all tables exist
SHOW TABLES;
