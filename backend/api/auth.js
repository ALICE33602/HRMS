const router = require('express').Router();
const { optionalAuth, requireAuth } = require('../middleware/auth');
const a = require('../controllers/authController');

router.use(optionalAuth);

router.post('/register', a.register);
router.post('/login', a.login);
router.post('/logout', a.logout);
router.get('/me', requireAuth, a.me);
router.get('/secret-question/:email', a.getSecretQuestion);
router.post('/reset-password', a.resetPassword);

module.exports = router;
