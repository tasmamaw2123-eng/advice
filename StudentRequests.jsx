import React, { useEffect, useState } from "react";
import axios from "axios";
import "./StudentRequests.css";

const StudentRequests = ({ lang }) => {
  const [myRequests, setMyRequests] = useState([]);
  const [selectedReq, setSelectedReq] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [replyText, setReplyText] = useState("");
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchMyRequests();
  }, []);

  useEffect(() => {
    let interval;
    if (selectedReq) {
      interval = setInterval(() => fetchChatHistory(selectedReq.id), 3000);
    }
    return () => clearInterval(interval);
  }, [selectedReq]);

  const fetchMyRequests = () => {
    axios.post("http://localhost/wibset/get_student_requests.php", { student_phone: user.phone })
      .then(res => setMyRequests(res.data));
  };

  const fetchChatHistory = (reqId) => {
    axios.get(`http://localhost/wibset/get_chat_history.php?request_id=${reqId}`)
      .then(res => setChatHistory(res.data));
  };

  const sendMessage = async () => {
    if (!replyText.trim()) return;
    const res = await axios.post("http://localhost/wibset/send_chat_message.php", {
      request_id: selectedReq.id,
      sender_role: 'student',
      message_text: replyText
    });
    if (res.data.status === "success") {
      setReplyText("");
      fetchChatHistory(selectedReq.id);
    }
  };

  return (
    <div className="student-chat-container-centered">
      <div className="chat-main-wrapper">
        {/* የግራ ዝርዝር (Sidebar for Requests) */}
        <div className="req-sidebar">
          <div className="sidebar-header">
            <h4>{lang === "en" ? "My Requests" : "የእኔ ጥያቄዎች"}</h4>
          </div>
          <div className="req-items-list">
            {myRequests.map(req => (
              <div 
                key={req.id} 
                className={`req-item-card ${selectedReq?.id === req.id ? 'active' : ''}`}
                onClick={() => { setSelectedReq(req); fetchChatHistory(req.id); }}
              >
                <div className="req-icon">💬</div>
                <div className="req-meta">
                  <span className="adv-name">To: {req.advisor_name}</span>
                  <span className={`status-badge ${req.status}`}>{req.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* የቀኝ ቻት መስኮት (Chat Window) */}
        <div className="chat-viewport">
          {selectedReq ? (
            <>
              <div className="chat-window-header">
                <div className="advisor-info">
                   <div className="avatar-small">{selectedReq.advisor_name[0]}</div>
                   <span>{selectedReq.advisor_name} ({selectedReq.category})</span>
                </div>
              </div>

              <div className="chat-messages-area">
                <div className="original-query-box">
                  <small>Original Question:</small>
                  <p>{selectedReq.reason}</p>
                </div>

                {chatHistory.map(msg => (
                  <div key={msg.id} className={`chat-bubble-wrapper ${msg.sender_role}`}>
                    <div className="chat-bubble">
                      {msg.message_text}
                    </div>
                  </div>
                ))}
              </div>

              <div className="chat-input-footer">
                <input 
                  value={replyText} 
                  onChange={(e) => setReplyText(e.target.value)} 
                  placeholder={lang === "en" ? "Type your reply..." : "መልስዎን እዚህ ይጻፉ..."} 
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                />
                <button className="send-msg-btn" onClick={sendMessage}>
                   {lang === "en" ? "Send" : "ላክ"}
                </button>
              </div>
            </>
          ) : (
            <div className="chat-empty-state">
              <div className="empty-icon">🗨️</div>
              <p>{lang === "en" ? "Select a request to start chatting" : "ለመጻጻፍ ጥያቄዎን ይምረጡ"}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentRequests;