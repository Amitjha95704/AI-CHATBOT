import React from 'react';
import './HistorySidebar.css';

const HistorySidebar = ({ history, onHistoryClick, onNewChat }) => {
  return (
    <div className="sidebar">
      <button className="new-chat-btn" onClick={onNewChat}>
        + New Chat
      </button>
      <div className="history-list">
        {history.map((item) => (
          <div
            key={item.id}
            className="history-item"
            onClick={() => onHistoryClick(item.id)}
          >
            {item.title}
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistorySidebar;