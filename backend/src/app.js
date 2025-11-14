const Koa = require('koa');
const bodyParser = require('koa-bodyparser');
const cors = require('koa-cors');
const serve = require('koa-static');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const albumRoutes = require('./routes/albums');
const photoRoutes = require('./routes/photos');
const shareRoutes = require('./routes/share');

const app = new Koa();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: '*',
  allowHeaders: ['Content-Type', 'Authorization'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}));

app.use(bodyParser());

// 确保JSON响应使用UTF-8编码
app.use(async (ctx, next) => {
  if (ctx.type === 'application/json') {
    ctx.set('Content-Type', 'application/json; charset=utf-8');
  }
  await next();
});

app.use(async (ctx, next) => {
  const start = Date.now();
  await next();
  const ms = Date.now() - start;
  console.log(`${ctx.method} ${ctx.url} - ${ms}ms`);
});

app.use(authRoutes.routes()).use(authRoutes.allowedMethods());
app.use(albumRoutes.routes()).use(albumRoutes.allowedMethods());
app.use(photoRoutes.routes()).use(photoRoutes.allowedMethods());
app.use(shareRoutes.routes()).use(shareRoutes.allowedMethods());

app.use(serve(path.join(__dirname, '../uploads')));

app.use(async (ctx) => {
  if (ctx.status === 404) {
    ctx.body = { error: 'API接口不存在' };
  }
});

app.on('error', (err, ctx) => {
  console.error('服务器错误:', err);
});

app.listen(PORT, () => {
  console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
  console.log(`📁 上传目录: ${path.join(__dirname, '../uploads')}`);
});

module.exports = app;
