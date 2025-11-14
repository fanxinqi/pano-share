const Router = require('koa-router');
const multer = require('@koa/multer');
const PhotoController = require('../controllers/PhotoController');
const auth = require('../middleware/auth');

// 配置 multer 以支持 UTF-8 文件名
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './uploads/temp');
  },
  filename: function (req, file, cb) {
    // 保留原始文件名
    cb(null, file.originalname);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.UPLOAD_MAX_SIZE || 52428800)
  }
});

const router = new Router({ prefix: '/api' });

router.get('/albums/:albumId/photos', auth, PhotoController.getPhotos);
router.post('/albums/:albumId/photos', auth, upload.single('photo'), PhotoController.uploadPhoto);
router.delete('/photos/:photoId', auth, PhotoController.deletePhoto);

module.exports = router;
