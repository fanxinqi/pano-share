const jwt = require('jsonwebtoken');
const User = require('../models/User');

class AuthController {
  static async register(ctx) {
    try {
      const { username, email, password } = ctx.request.body;

      if (!username || !email || !password) {
        ctx.status = 400;
        ctx.body = { error: '请填写所有必需字段' };
        return;
      }

      if (password.length < 6) {
        ctx.status = 400;
        ctx.body = { error: '密码长度至少6位' };
        return;
      }

      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        ctx.status = 400;
        ctx.body = { error: '邮箱已被注册' };
        return;
      }

      const user = await User.create({ username, email, password });
      const token = jwt.sign(
        { id: user.id, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      ctx.body = {
        success: true,
        data: {
          user: { id: user.id, username: user.username, email: user.email },
          token
        }
      };
    } catch (error) {
      ctx.status = 500;
      ctx.body = { error: '注册失败', details: error.message };
    }
  }

  static async login(ctx) {
    try {
      const { email, password } = ctx.request.body;

      if (!email || !password) {
        ctx.status = 400;
        ctx.body = { error: '请输入邮箱和密码' };
        return;
      }

      const user = await User.findByEmail(email);
      if (!user) {
        ctx.status = 401;
        ctx.body = { error: '邮箱或密码错误' };
        return;
      }

      const isValid = await User.validatePassword(password, user.password_hash);
      if (!isValid) {
        ctx.status = 401;
        ctx.body = { error: '邮箱或密码错误' };
        return;
      }

      const token = jwt.sign(
        { id: user.id, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      ctx.body = {
        success: true,
        data: {
          user: { id: user.id, username: user.username, email: user.email },
          token
        }
      };
    } catch (error) {
      ctx.status = 500;
      ctx.body = { error: '登录失败', details: error.message };
    }
  }

  static async getProfile(ctx) {
    try {
      const user = await User.findById(ctx.state.user.id);
      if (!user) {
        ctx.status = 404;
        ctx.body = { error: '用户不存在' };
        return;
      }

      ctx.body = {
        success: true,
        data: { user }
      };
    } catch (error) {
      ctx.status = 500;
      ctx.body = { error: '获取用户信息失败', details: error.message };
    }
  }
}

module.exports = AuthController;
