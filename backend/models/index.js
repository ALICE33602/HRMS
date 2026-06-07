// Thin model layer: encapsulates SQL behind named functions
const pool = require('../config/db');

const Department = {
  all: () => pool.query('SELECT * FROM Department ORDER BY DepartName').then(r => r[0]),
  find: (id) => pool.query('SELECT * FROM Department WHERE DepartID=?', [id]).then(r => r[0][0]),
  create: (name) => pool.query('INSERT INTO Department (DepartName) VALUES (?)', [name]),
  update: (id, name) => pool.query('UPDATE Department SET DepartName=? WHERE DepartID=?', [name, id]),
  remove: (id) => pool.query('DELETE FROM Department WHERE DepartID=?', [id]),
};

const Position = {
  all: () => pool.query('SELECT * FROM Position ORDER BY PosName').then(r => r[0]),
  find: (id) => pool.query('SELECT * FROM Position WHERE PosID=?', [id]).then(r => r[0][0]),
  create: (p) => pool.query('INSERT INTO Position (PosName,RequiredQualification) VALUES (?,?)', [p.PosName, p.RequiredQualification]),
  update: (id, p) => pool.query('UPDATE Position SET PosName=?, RequiredQualification=? WHERE PosID=?', [p.PosName, p.RequiredQualification, id]),
  remove: (id) => pool.query('DELETE FROM Position WHERE PosID=?', [id]),
};

const Employee = {
  all: (search = '') => {
    const like = `%${search}%`;
    return pool.query(
      `SELECT e.*, d.DepartName, p.PosName FROM Employee e
       LEFT JOIN Department d ON e.DepartID=d.DepartID
       LEFT JOIN Position p ON e.PosID=p.PosID
       WHERE e.EmpFirstName LIKE ? OR e.EmpLastName LIKE ? OR e.EmpEmail LIKE ? OR d.DepartName LIKE ?
       ORDER BY e.EmpID DESC`,
      [like, like, like, like]
    ).then(r => r[0]);
  },
  find: (id) => pool.query('SELECT * FROM Employee WHERE EmpID=?', [id]).then(r => r[0][0]),
  findByEmail: (email) => pool.query('SELECT EmpID FROM Employee WHERE EmpEmail=?', [email]).then(r => r[0][0]),
  create: (e) => pool.query(
    `INSERT INTO Employee (EmpFirstName,EmpLastName,EmpGender,EmpDateOfBirth,EmpEmail,EmpTelephone,EmpAddress,EmpHireDate,EmpStatus,DepartID,PosID)
     VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
    [e.EmpFirstName,e.EmpLastName,e.EmpGender,e.EmpDateOfBirth,e.EmpEmail,e.EmpTelephone,e.EmpAddress,e.EmpHireDate,e.EmpStatus,e.DepartID,e.PosID]
  ),
  update: (id, e) => pool.query(
    `UPDATE Employee SET EmpFirstName=?,EmpLastName=?,EmpGender=?,EmpDateOfBirth=?,EmpEmail=?,EmpTelephone=?,EmpAddress=?,EmpHireDate=?,EmpStatus=?,DepartID=?,PosID=? WHERE EmpID=?`,
    [e.EmpFirstName,e.EmpLastName,e.EmpGender,e.EmpDateOfBirth,e.EmpEmail,e.EmpTelephone,e.EmpAddress,e.EmpHireDate,e.EmpStatus,e.DepartID,e.PosID,id]
  ),
  remove: (id) => pool.query('DELETE FROM Employee WHERE EmpID=?', [id]),
  onLeaveReport: () => pool.query(
    `SELECT e.*, d.DepartName, p.PosName FROM Employee e
     LEFT JOIN Department d ON e.DepartID=d.DepartID
     LEFT JOIN \`Position\` p ON e.PosID=p.PosID
     WHERE e.EmpStatus='on leave'
     ORDER BY d.DepartName, e.EmpLastName`
  ).then(r => r[0]),
  dailyReport: (date) => pool.query(
    `SELECT e.*, d.DepartName, p.PosName FROM Employee e
     LEFT JOIN Department d ON e.DepartID=d.DepartID
     LEFT JOIN \`Position\` p ON e.PosID=p.PosID
     WHERE DATE(e.EmpHireDate) = ?
     ORDER BY e.EmpLastName`, [date]
  ).then(r => r[0]),
  monthlyReport: (year, month) => pool.query(
    `SELECT e.*, d.DepartName, p.PosName FROM Employee e
     LEFT JOIN Department d ON e.DepartID=d.DepartID
     LEFT JOIN \`Position\` p ON e.PosID=p.PosID
     WHERE YEAR(e.EmpHireDate) = ? AND MONTH(e.EmpHireDate) = ?
     ORDER BY e.EmpHireDate`, [year, month]
  ).then(r => r[0]),
};

const User = {
  byUsername: (u) => pool.query('SELECT * FROM Users WHERE email=?', [u]).then(r => r[0][0]),
  byEmail: (email) => pool.query('SELECT * FROM Users WHERE email=?', [email]).then(r => r[0][0]),
  findByEmployeeId: (empId) => pool.query('SELECT * FROM Users WHERE EmpID=?', [empId]).then(r => r[0][0]),
  create: (u) => pool.query(
    'INSERT INTO Users (email,Password,role,SecretQuestion,SecretAnswer,EmpID) VALUES (?,?,?,?,?,?)',
    [u.email, u.Password, u.role, u.SecretQuestion || null, u.SecretAnswer || null, u.EmpID || null]
  ),
  updatePassword: (id, hash) => pool.query('UPDATE Users SET Password=? WHERE UserID=?', [hash, id]),
};

module.exports = { Department, Position, Employee, User };
