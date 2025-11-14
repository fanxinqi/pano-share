const Router = require('koa-router');
const AuthController = require('../controllers/AuthController');
const auth = require('../middleware/auth');

const router = new Router({ prefix: '/api/auth' });

router.post('/register', AuthController.register);
router.post('/login', AuthController.login);
router.get('/profile', auth, AuthController.getProfile);

module.exports = router;
