const Album = require('../models/Album');
const { v4: uuidv4 } = require('uuid');

class AlbumController {
  static async getAlbums(ctx) {
    try {
      const albums = await Album.findByUserId(ctx.state.user.id);
      ctx.body = {
        success: true,
        data: albums
      };
    } catch (error) {
      ctx.status = 500;
      ctx.body = { error: '获取相册列表失败', details: error.message };
    }
  }

  static async getAlbum(ctx) {
    try {
      const { id } = ctx.params;
      const album = await Album.findById(id, ctx.state.user.id);

      if (!album) {
        ctx.status = 404;
        ctx.body = { error: '相册不存在' };
        return;
      }

      ctx.body = {
        success: true,
        data: album
      };
    } catch (error) {
      ctx.status = 500;
      ctx.body = { error: '获取相册信息失败', details: error.message };
    }
  }

  static async createAlbum(ctx) {
    try {
      const { title, description, clientName, clientPhone, clientAddress, projectDate, projectValue } = ctx.request.body;

      if (!title) {
        ctx.status = 400;
        ctx.body = { error: '请输入相册标题' };
        return;
      }

      const album = await Album.create({
        userId: ctx.state.user.id,
        title,
        description,
        clientName,
        clientPhone,
        clientAddress,
        projectDate,
        projectValue
      });

      ctx.body = {
        success: true,
        data: album
      };
    } catch (error) {
      ctx.status = 500;
      ctx.body = { error: '创建相册失败', details: error.message };
    }
  }

  static async updateAlbum(ctx) {
    try {
      const { id } = ctx.params;
      const { title, description, clientName, clientPhone, clientAddress, projectDate, projectValue } = ctx.request.body;

      if (!title) {
        ctx.status = 400;
        ctx.body = { error: '请输入相册标题' };
        return;
      }

      const album = await Album.findById(id, ctx.state.user.id);
      if (!album) {
        ctx.status = 404;
        ctx.body = { error: '相册不存在' };
        return;
      }

      const updated = await Album.update(id, { title, description, clientName, clientPhone, clientAddress, projectDate, projectValue });

      ctx.body = {
        success: true,
        data: updated
      };
    } catch (error) {
      ctx.status = 500;
      ctx.body = { error: '更新相册失败', details: error.message };
    }
  }

  static async deleteAlbum(ctx) {
    try {
      const { id } = ctx.params;
      const deleted = await Album.delete(id, ctx.state.user.id);

      if (!deleted) {
        ctx.status = 404;
        ctx.body = { error: '相册不存在' };
        return;
      }

      ctx.body = {
        success: true,
        message: '相册已删除'
      };
    } catch (error) {
      ctx.status = 500;
      ctx.body = { error: '删除相册失败', details: error.message };
    }
  }

  static async generateShareLink(ctx) {
    try {
      const { id } = ctx.params;
      const album = await Album.findById(id, ctx.state.user.id);

      if (!album) {
        ctx.status = 404;
        ctx.body = { error: '相册不存在' };
        return;
      }

      const shareToken = uuidv4().replace(/-/g, '');
      const updated = await Album.setShareToken(id, shareToken);
      const shareUrl = `http://localhost:5173/share/${shareToken}`;

      ctx.body = {
        success: true,
        data: {
          shareUrl,
          shareToken
        }
      };
    } catch (error) {
      ctx.status = 500;
      ctx.body = { error: '生成分享链接失败', details: error.message };
    }
  }

  static async revokeShareLink(ctx) {
    try {
      const { id } = ctx.params;
      const album = await Album.findById(id, ctx.state.user.id);

      if (!album) {
        ctx.status = 404;
        ctx.body = { error: '相册不存在' };
        return;
      }

      const updated = await Album.removeShareToken(id);

      ctx.body = {
        success: true,
        data: updated,
        message: '分享链接已撤销'
      };
    } catch (error) {
      ctx.status = 500;
      ctx.body = { error: '撤销分享链接失败', details: error.message };
    }
  }

  static async getSharedAlbum(ctx) {
    try {
      const { shareToken } = ctx.params;
      const album = await Album.findByShareToken(shareToken);

      if (!album) {
        ctx.status = 404;
        ctx.body = { error: '分享链接无效或已过期' };
        return;
      }

      ctx.body = {
        success: true,
        data: {
          id: album.id,
          title: album.title,
          description: album.description,
          username: album.username,
          created_at: album.created_at
        }
      };
    } catch (error) {
      ctx.status = 500;
      ctx.body = { error: '获取分享内容失败', details: error.message };
    }
  }
}

module.exports = AlbumController;
