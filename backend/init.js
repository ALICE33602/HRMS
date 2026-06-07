/**
 * init.js — Full project setup
 * Run: node init.js
 * Creates .env, database, tables, and seed data
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

(async () => {
  // 1. Create .env from example if missing
  const envPath = path.join(__dirname, '.env');
  const examplePath = path.join(__dirname, '.env.example');
  if (!fs.existsSync(envPath) && fs.existsSync(examplePath)) {
    fs.copyFileSync(examplePath, envPath);
    console.log('✓ .env created from .env.example');
  }

  // 2. Install dependencies
  console.log('→ Installing backend dependencies...');
  execSync('npm install', { cwd: __dirname, stdio: 'inherit' });

  // 3. Run migration (creates database + tables)
  console.log('\n→ Running migration...');
  await require('./config/migrate')();

  // 4. Run seed (inserts sample data)
  console.log('\n→ Running seed...');
  const pool = require('./config/db');
  const bcrypt = require('bcryptjs');

  const [[{ c: deptCount }]] = await pool.query('SELECT COUNT(*) AS c FROM Department');
  if (deptCount === 0) {
    await pool.query(
      `INSERT INTO Department (DepartName) VALUES ('Sales'),('Procurement'),('Finance'),('Warehouse'),('Human Resources')`
    );
    await pool.query(
      `INSERT INTO \`Position\` (PosName, RequiredQualification) VALUES
      ('Sales Officer','Diploma in Marketing'),
      ('Procurement Officer','Bachelor in Supply Chain'),
      ('Accountant','Bachelor in Accounting'),
      ('Storekeeper','A2 Certificate'),
      ('HR Manager','Bachelor in HRM')`
    );
    await pool.query(
      `INSERT INTO Employee (EmpFirstName,EmpLastName,EmpGender,EmpDateOfBirth,EmpEmail,EmpTelephone,EmpAddress,EmpHireDate,EmpStatus,DepartID,PosID) VALUES
      ('Jean','Mugisha','Male','1992-04-12','jean@dab.rw','0788123456','Kigali','2022-01-10','on leave',1,1),
      ('Aline','Uwase','Female','1995-08-22','aline@dab.rw','0722334455','Kigali','2023-03-05','active',2,2),
      ('Eric','Habimana','Male','1990-02-18','eric@dab.rw','0733445566','Kigali','2021-06-15','on leave',3,3),
      ('Diane','Iradukunda','Female','1994-11-30','diane@dab.rw','0790112233','Kigali','2024-02-20','active',4,4),
      ('Paul','Niyonzima','Male','1988-07-01','paul@dab.rw','0788998877','Kigali','2020-09-01','on leave',1,1)`
    );
    console.log('✓ Sample employees inserted');
  }

  const [[{ c: userCount }]] = await pool.query('SELECT COUNT(*) AS c FROM Users');
  if (userCount === 0) {
    const hash = await bcrypt.hash('Admin@123', 10);
    const answer = await bcrypt.hash('blue', 10);
    await pool.query(
      `INSERT INTO Users (UserName,Password,SecretQuestion,SecretAnswer) VALUES (?,?,?,?)`,
      ['admin', hash, 'Favorite color', answer]
    );
    console.log('✓ Default user: admin / Admin@123');
  }

  console.log('\n✓ Setup complete! Run: npm run dev');
  process.exit(0);
})().catch(e => { console.error('Init failed:', e); process.exit(1); });
