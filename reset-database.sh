#!/bin/bash
# 数据库重置脚本

echo "🔄 正在重置数据库以修复UTF-8编码问题..."
echo ""

# 提示用户输入密码
read -sp "请输入MySQL root密码: " DB_PASSWORD
echo ""

# 1. 删除现有数据库
echo "1️⃣  删除现有数据库..."
mysql -u root -p$DB_PASSWORD -e "DROP DATABASE IF EXISTS pano_share;" 2>/dev/null
if [ $? -eq 0 ]; then
    echo "   ✅ 数据库删除成功"
else
    echo "   ❌ 数据库删除失败，请检查密码"
    exit 1
fi

# 2. 重新创建数据库
echo ""
echo "2️⃣  重新创建数据库..."
mysql -u root -p$DB_PASSWORD < backend/init-db.sql 2>/dev/null
if [ $? -eq 0 ]; then
    echo "   ✅ 数据库创建成功"
else
    echo "   ❌ 数据库创建失败"
    exit 1
fi

echo ""
echo "3️⃣  验证数据库字符集..."
mysql -u root -p$DB_PASSWORD -e "USE pano_share; SELECT DEFAULT_CHARACTER_SET_NAME, DEFAULT_COLLATION_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = 'pano_share';"

echo ""
echo "🎉 数据库重置完成！"
echo ""
echo "请重启后端服务器以应用更改。"
echo "在前端页面上传中文文件名的新照片即可测试。"
