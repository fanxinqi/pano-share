const path = require('path');
const fs = require('fs').promises;
const sharp = require('sharp');
const Album = require('../models/Album');
const Photo = require('../models/Photo');

class PhotoController {
  static async getPhotos(ctx) {
    try {
      const { albumId } = ctx.params;

      const album = await Album.findById(albumId, ctx.state.user.id);
      if (!album) {
        ctx.status = 404;
        ctx.body = { error: '相册不存在' };
        return;
      }

      const photos = await Photo.findByAlbumId(albumId);

      ctx.body = {
        success: true,
        data: photos
      };
    } catch (error) {
      ctx.status = 500;
      ctx.body = { error: '获取照片列表失败', details: error.message };
    }
  }

  static async uploadPhoto(ctx) {
    try {
      const { albumId } = ctx.params;
      const file = ctx.file;

      if (!file) {
        ctx.status = 400;
        ctx.body = { error: '请选择要上传的照片' };
        return;
      }

      const album = await Album.findById(albumId, ctx.state.user.id);
      if (!album) {
        ctx.status = 404;
        ctx.body = { error: '相册不存在' };
        return;
      }

      const uploadPath = process.env.UPLOAD_PATH || path.join(__dirname, '../../uploads');
      const albumPath = path.join(uploadPath, `album_${albumId}`);
      const thumbPath = path.join(uploadPath, `album_${albumId}`, 'thumbs');

      await fs.mkdir(albumPath, { recursive: true });
      await fs.mkdir(thumbPath, { recursive: true });

      const ext = path.extname(file.originalname);
      const filename = `${Date.now()}_${Math.random().toString(36).slice(2)}${ext}`;
      const filepath = path.join(albumPath, filename);

      await fs.copyFile(file.path, filepath);

      const image = sharp(filepath);
      const metadata = await image.metadata();

      const thumbFilename = `thumb_${filename}`;
      const thumbFilepath = path.join(thumbPath, thumbFilename);

      const thumbWidth = parseInt(process.env.THUMBNAIL_WIDTH || 400);
      const thumbHeight = parseInt(process.env.THUMBNAIL_HEIGHT || 200);

      await image
        .resize(thumbWidth, thumbHeight, {
          fit: 'inside',
          withoutEnlargement: true
        })
        .jpeg({ quality: 80 })
        .toFile(thumbFilepath);

      const fileStats = await fs.stat(filepath);

      const uploadBasePath = path.join(__dirname, '../../uploads');
      const relativePath = path.relative(uploadBasePath, filepath).replace(/\\/g, '/');
      const relativeThumbPath = path.relative(uploadBasePath, thumbFilepath).replace(/\\/g, '/');

      const photoData = {
        filename,
        originalName: file.originalname,
        filePath: relativePath,
        thumbPath: relativeThumbPath,
        fileSize: fileStats.size,
        mimeType: file.mimetype,
        width: metadata.width,
        height: metadata.height
      };

      const photo = await Photo.create(albumId, photoData);

      ctx.body = {
        success: true,
        data: photo
      };
    } catch (error) {
      ctx.status = 500;
      ctx.body = { error: '上传照片失败', details: error.message };
    }
  }

  static async deletePhoto(ctx) {
    try {
      const { photoId } = ctx.params;
      const { albumId } = ctx.request.query;

      const photo = await Photo.findById(photoId);
      if (!photo) {
        ctx.status = 404;
        ctx.body = { error: '照片不存在' };
        return;
      }

      if (albumId && photo.album_id !== parseInt(albumId)) {
        ctx.status = 403;
        ctx.body = { error: '无权限删除该照片' };
        return;
      }

      await fs.unlink(photo.file_path).catch(() => {});
      await fs.unlink(photo.thumb_path).catch(() => {});

      const deleted = await Photo.delete(photoId, albumId);
      if (!deleted) {
        ctx.status = 403;
        ctx.body = { error: '无权限删除该照片' };
        return;
      }

      ctx.body = {
        success: true,
        message: '照片已删除'
      };
    } catch (error) {
      ctx.status = 500;
      ctx.body = { error: '删除照片失败', details: error.message };
    }
  }
}

module.exports = PhotoController;
