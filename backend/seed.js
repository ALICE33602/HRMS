const bcrypt = require('bcryptjs');
const migrate = require('./config/migrate');
const pool = require('./config/db');

(async () => {
  await migrate();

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
  }

  const [[{ c: userCount }]] = await pool.query('SELECT COUNT(*) AS c FROM Users');
  if (userCount === 0) {
    const hash = await bcrypt.hash('Admin@123', 10);
    await pool.query(
      `INSERT INTO Users (email,Password,role) VALUES (?,?,?)`,
      ['admin@dab.rw', hash, 'Admin']
    );
    console.log('✓ Default admin user: admin@dab.rw / Admin@123');
  } else {
    // Ensure admin exists
    const [[admin]] = await pool.query("SELECT * FROM Users WHERE role='Admin' LIMIT 1");
    if (!admin) {
      const hash = await bcrypt.hash('Admin@123', 10);
      await pool.query(
        `INSERT INTO Users (email,Password,role) VALUES (?,?,?)`,
        ['admin@dab.rw', hash, 'Admin']
      );
      console.log('✓ Admin user created: admin@dab.rw / Admin@123');
    }
  }

  console.log('✓ Seed complete');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
