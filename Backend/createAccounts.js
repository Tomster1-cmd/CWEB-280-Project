
//creates the employee and admin test account in mysql

const bcrypt = require("bcryptjs");
const db = require("./db");

async function createAccounts()
{
    try
    {
        // Define the default user accounts.
        const accounts = [
            {
                contactInfoId: 1,
                username: "employee",
                password: process.env.EMPLOYEE_PASSWORD,
                role: "Employee"
            },
            {
                contactInfoId: 2,
                username: "admin",
                password: process.env.ADMIN_PASSWORD,
                role: "Admin"
            }
        ];

        // Validate passwords before creating accounts.
        for (const account of accounts)
        {
            if (!account.password ||
                account.password.length < 12 ||
                Buffer.byteLength(account.password) > 72)
            {
                throw new Error(
                    "Passwords must contain at least 12 characters " +
                    "and must not exceed 72 bytes."
                );
            }
        }

        // Enable asynchronous database queries.
        const connection = db.promise();

        // Create each default account.
        for (const account of accounts)
        {
            // Check whether the account already exists.
            const [existing] = await connection.query(
                "SELECT UserID FROM Users WHERE Username = ?",
                [account.username]
            );

            // Prevent duplicate accounts.
            if (existing.length > 0)
            {
                console.log(
                    account.username + " already exists."
                );

                continue;
            }

            // Securely hash the account password.
            const passwordHash = await bcrypt.hash(
                account.password,
                12
            );

            // Insert the account into the Users table.
            await connection.query(
                `INSERT INTO Users
                 (ContactInfoID, Username, PasswordHash, Role)
                 VALUES (?, ?, ?, ?)`,
                [
                    account.contactInfoId,
                    account.username,
                    passwordHash,
                    account.role
                ]
            );

            // Confirm successful account creation.
            console.log(
                account.username + " created successfully."
            );
        }
    }
    catch (error)
    {
        // Handle account creation errors.
        console.error(
            "Account creation failed:",
            error.message
        );

        process.exitCode = 1;
    }
    finally
    {
        // Close the database connection.
        await db.promise().end();
    }
}

// Execute account initialization.
createAccounts();
