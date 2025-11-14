const Router = require('koa-router');
const AlbumController = require('../controllers/AlbumController');
const auth = require('../middleware/auth');

const router = new Router({ prefix: '/api/albums' });

router.get('/', auth, AlbumController.getAlbums);
router.post('/', auth, AlbumController.createAlbum);
router.get('/:id', auth, AlbumController.getAlbum);
router.put('/:id', auth, AlbumController.updateAlbum);
router.delete('/:id', auth, AlbumController.deleteAlbum);
router.post('/:id/share', auth, AlbumController.generateShareLink);
router.delete('/:id/share', auth, AlbumController.revokeShareLink);

module.exports = router;
