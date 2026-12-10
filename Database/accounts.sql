-- User accounts
-- stores both the authentication information and account permissions.

use cweb_280_project;

create table if not exists Users
(
    userID        int auto_increment primary key,
    ContactInfoID int          not null,
    Username      varchar(50)  not null unique,
    PasswordHash  varchar(255) not null,
    Role   ENUM ('Employee', 'Admin')
        not null default 'Employee',
    CreatedAt TimeStamp default current_TimeStamp,

    constraint fk_users_contact
        FOREIGN KEY (ContactInfoID)
        references contactInfo(ContactInfoID)

);