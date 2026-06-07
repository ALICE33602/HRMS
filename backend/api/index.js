const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');

router.use('/auth', require('./auth'));
router.use(requireAuth);
router.use('/', require('./data'));

module.exports = router;
