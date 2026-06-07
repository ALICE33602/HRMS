const mysql = require('mysql2/promise');
require('dotenv').config();

async function migrate() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });

  const dbName = process.env.DB_NAME || 'HRMS';
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
  await conn.query(`USE \`${dbName}\``);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS Department (
      DepartID INT AUTO_INCREMENT PRIMARY KEY,
      DepartName VARCHAR(100) NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS \`Position\` (
      PosID INT AUTO_INCREMENT PRIMARY KEY,
      PosName VARCHAR(100) NOT NULL UNIQUE,
      RequiredQualification VARCHAR(200) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS Employee (
      EmpID INT AUTO_INCREMENT PRIMARY KEY,
      EmpFirstName VARCHAR(100) NOT NULL,
      EmpLastName VARCHAR(100) NOT NULL,
      EmpGender ENUM('Male','Female') NOT NULL,
      EmpDateOfBirth DATE NOT NULL,
      EmpEmail VARCHAR(150) NOT NULL UNIQUE,
      EmpTelephone VARCHAR(20) NOT NULL,
      EmpAddress VARCHAR(200) NOT NULL,
      EmpHireDate DATE NOT NULL,
      EmpStatus ENUM('active','on leave','left','blacklisted','deceased','on mission') DEFAULT 'active',
      DepartID INT,
      PosID INT,
      FOREIGN KEY (DepartID) REFERENCES Department(DepartID) ON DELETE SET NULL,
      FOREIGN KEY (PosID) REFERENCES \`Position\`(PosID) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS Users (
      UserID INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(150) NOT NULL UNIQUE,
      Password VARCHAR(255) NOT NULL,
      role ENUM('Admin','Employee') NOT NULL DEFAULT 'Employee',
      SecretQuestion VARCHAR(200) NULL,
      SecretAnswer VARCHAR(255) NULL,
      EmpID INT,
      FOREIGN KEY (EmpID) REFERENCES Employee(EmpID) ON DELETE SET NULL
    );
  `);

  // Migrate existing tables if columns changed
  try {
    await conn.query(`ALTER TABLE Users ADD COLUMN IF NOT EXISTS role ENUM('Admin','Employee') NOT NULL DEFAULT 'Employee' AFTER Password`);
  } catch (_) { /* column may already exist or DB doesn't support IF NOT EXISTS */ }
  try {
    await conn.query(`ALTER TABLE Users CHANGE COLUMN UserName email VARCHAR(150) NOT NULL UNIQUE`);
  } catch (_) { /* column may already have been changed */ }
  try {
    await conn.query(`UPDATE Users SET role='Admin' WHERE email='admin' OR email='admin@dab.rw'`);
  } catch (_) {}

  await conn.end();
  console.log('✓ Migration complete');
}

if (require.main === module) migrate().catch((e) => { console.error(e); process.exit(1); });
module.exports = migrate;
