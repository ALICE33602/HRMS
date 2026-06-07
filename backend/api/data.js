const router = require('express').Router();
const c = require('../controllers/crudController');

router.get('/stats', c.stats);
router.get('/reports/on-leave', c.onLeaveReport);
router.get('/reports/daily', c.dailyReport);
router.get('/reports/monthly', c.monthlyReport);

router.get('/departments', c.listDepartments);
router.post('/departments', c.createDepartment);
router.put('/departments/:id', c.updateDepartment);
router.delete('/departments/:id', c.deleteDepartment);

router.get('/positions', c.listPositions);
router.post('/positions', c.createPosition);
router.put('/positions/:id', c.updatePosition);
router.delete('/positions/:id', c.deletePosition);

router.get('/employees', c.listEmployees);
router.post('/employees', c.createEmployee);
router.put('/employees/:id', c.updateEmployee);
router.delete('/employees/:id', c.deleteEmployee);

module.exports = router;
