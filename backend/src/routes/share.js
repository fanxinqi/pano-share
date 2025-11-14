const Router = require('koa-router');
const AlbumController = require('../controllers/AlbumController');
const PhotoController = require('../controllers/PhotoController');

const router = new Router({ prefix: '/api/share' });

router.get('/:shareToken', AlbumController.getSharedAlbum);
router.get('/:shareToken/photos', PhotoController.getPhotos);

module.exports = router;
