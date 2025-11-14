import React from 'react';
import './UsageInstructions.css';

interface UsageInstructionsProps {
  isVisible: boolean;
  onClose: () => void;
}

const UsageInstructions: React.FC<UsageInstructionsProps> = ({ isVisible, onClose }) => {
  if (!isVisible) return null;

  return (
    <div className="usage-instructions-overlay" onClick={onClose}>
      <div className="usage-instructions-container" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>✕</button>

        <h2>📖 使用说明</h2>

        <div className="instructions-section">
          <h3>🖥️ 桌面端操作</h3>
          <ul>
            <li>🖱️ <strong>鼠标拖拽</strong>：旋转全景视角</li>
            <li>🔍 <strong>滚轮</strong>：放大或缩小视野</li>
          </ul>
        </div>

        <div className="instructions-section">
          <h3>📱 移动端操作</h3>
          <ul>
            <li>👆 <strong>单指拖拽</strong>：旋转全景视角</li>
            <li>🤏 <strong>双指捏合</strong>：缩放视野</li>
            <li>📱 <strong>倾斜设备</strong>：通过陀螺仪控制视角</li>
          </ul>
        </div>

        <div className="instructions-section">
          <h3>💡 拍照小贴士</h3>
          <ul>
            <li>全景照片应为 <strong>2:1</strong> 比例（宽是高的2倍）</li>
            <li>推荐使用 <strong>360° 全景相机</strong> 或手机全景模式</li>
            <li>确保光线充足，避免过曝或过暗</li>
            <li>拍摄时保持稳定，避免抖动</li>
          </ul>
        </div>

        <div className="instructions-section">
          <h3>🎨 分享功能</h3>
          <ul>
            <li>点击 <strong>"生成分享链接"</strong> 创建分享</li>
            <li>复制链接发送给他人即可查看</li>
            <li>可随时撤销分享，保护隐私</li>
          </ul>
        </div>

        <button className="got-it-btn" onClick={onClose}>
          开始体验 ✨
        </button>
      </div>
    </div>
  );
};

export default UsageInstructions;
