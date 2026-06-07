const { Department, Position, Employee } = require('../models');

const wrap = (fn) => async (req, res) => {
  try { await fn(req, res); } catch (e) { res.status(500).json({ message: e.message }); }
};

// Departments
exports.listDepartments = wrap(async (_, res) => res.json(await Department.all()));
exports.createDepartment = wrap(async (req, res) => { await Department.create(req.body.DepartName); res.json({ message: 'Created' }); });
exports.updateDepartment = wrap(async (req, res) => { await Department.update(req.params.id, req.body.DepartName); res.json({ message: 'Updated' }); });
exports.deleteDepartment = wrap(async (req, res) => {
  if (req.user.role !== 'Admin') return res.status(403).json({ message: 'Only admins can delete departments.' });
  await Department.remove(req.params.id); res.json({ message: 'Deleted' });
});

// Positions
exports.listPositions = wrap(async (_, res) => res.json(await Position.all()));
exports.createPosition = wrap(async (req, res) => { await Position.create(req.body); res.json({ message: 'Created' }); });
exports.updatePosition = wrap(async (req, res) => { await Position.update(req.params.id, req.body); res.json({ message: 'Updated' }); });
exports.deletePosition = wrap(async (req, res) => {
  if (req.user.role !== 'Admin') return res.status(403).json({ message: 'Only admins can delete positions.' });
  await Position.remove(req.params.id); res.json({ message: 'Deleted' });
});

// Employees
exports.listEmployees = wrap(async (req, res) => res.json(await Employee.all(req.query.search || '')));
exports.createEmployee = wrap(async (req, res) => {
  const { EmpFirstName, EmpLastName, EmpEmail } = req.body;
  if (!EmpFirstName || EmpFirstName.length < 2) return res.status(400).json({ message: 'First name is required (min 2 letters)' });
  if (!EmpLastName || EmpLastName.length < 2) return res.status(400).json({ message: 'Last name is required (min 2 letters)' });
  const existing = await Employee.findByEmail(EmpEmail);
  if (existing) return res.status(400).json({ message: `Email "${EmpEmail}" is already in use by another employee` });
  await Employee.create(req.body);
  res.json({ message: 'Created' });
});
exports.updateEmployee = wrap(async (req, res) => {
  const { EmpFirstName, EmpLastName } = req.body;
  if (!EmpFirstName || EmpFirstName.length < 2) return res.status(400).json({ message: 'First name is required (min 2 letters)' });
  if (!EmpLastName || EmpLastName.length < 2) return res.status(400).json({ message: 'Last name is required (min 2 letters)' });
  await Employee.update(req.params.id, req.body);
  res.json({ message: 'Updated' });
});
exports.deleteEmployee = wrap(async (req, res) => {
  if (req.user.role !== 'Admin') return res.status(403).json({ message: 'Only admins can delete employees.' });
  await Employee.remove(req.params.id); res.json({ message: 'Deleted' });
});

// Reports
exports.onLeaveReport = wrap(async (_, res) => {
  const rows = await Employee.onLeaveReport();
  res.json({ total: rows.length, rows });
});

exports.dailyReport = wrap(async (req, res) => {
  const { date } = req.query;
  if (!date) return res.status(400).json({ message: 'Date required (YYYY-MM-DD)' });
  const rows = await Employee.dailyReport(date);
  res.json({ date, total: rows.length, rows });
});

exports.monthlyReport = wrap(async (req, res) => {
  const { year, month } = req.query;
  if (!year || !month) return res.status(400).json({ message: 'Year and month required' });
  const rows = await Employee.monthlyReport(year, month);
  const label = `${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][month-1]} ${year}`;
  res.json({ label, total: rows.length, rows });
});

// Dashboard stats
const pool = require('../config/db');
exports.stats = wrap(async (_, res) => {
  const [[{ employees }]] = await pool.query('SELECT COUNT(*) employees FROM Employee');
  const [[{ departments }]] = await pool.query('SELECT COUNT(*) departments FROM Department');
  const [[{ positions }]] = await pool.query('SELECT COUNT(*) positions FROM `Position`');
  const [[{ onLeave }]] = await pool.query("SELECT COUNT(*) onLeave FROM Employee WHERE EmpStatus='on leave'");
  const [[{ active }]] = await pool.query("SELECT COUNT(*) active FROM Employee WHERE EmpStatus='active'");
  const [[{ left }]] = await pool.query("SELECT COUNT(*) `left` FROM Employee WHERE EmpStatus='left'");
  const [[{ onMission }]] = await pool.query("SELECT COUNT(*) onMission FROM Employee WHERE EmpStatus='on mission'");
  const [[{ blacklisted }]] = await pool.query("SELECT COUNT(*) blacklisted FROM Employee WHERE EmpStatus='blacklisted'");
  const [[{ deceased }]] = await pool.query("SELECT COUNT(*) deceased FROM Employee WHERE EmpStatus='deceased'");
  const [[{ male }]] = await pool.query("SELECT COUNT(*) male FROM Employee WHERE EmpGender='Male'");
  const [[{ female }]] = await pool.query("SELECT COUNT(*) female FROM Employee WHERE EmpGender='Female'");
  res.json({ employees, departments, positions, onLeave, active, left, onMission, blacklisted, deceased, male, female });
});
