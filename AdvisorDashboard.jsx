import React, { useEffect, useState } from "react";
import axios from "axios";
import "./advisor.css"; // ለዲዛይን

const AdvisorDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [selectedReq, setSelectedReq] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [replyText, setReplyText] = useState("");
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchAdvisorRequests();
  }, []);

  // በየ 3 ሰከንዱ አዲስ መልእክት መኖሩን ቼክ ያደርጋል (Auto-refresh)
  useEffect(() => {
    let interval;
    if (selectedReq) {
      interval = setInterval(() => {
        fetchChatHistory(selectedReq.id);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [selectedReq]);

  const fetchAdvisorRequests = () => {
    axios.post("http://localhost/wibset/get_advisor_requests.php", { advisor_phone: user.phone })
      .then(res => setRequests(res.data));
  };

  const fetchChatHistory = (reqId) => {
    axios.get(`http://localhost/wibset/get_chat_history.php?request_id=${reqId}`)
      .then(res => setChatHistory(res.data));
  };

  const handleSelectStudent = (req) => {
    setSelectedReq(req);
    fetchChatHistory(req.id);
  };

  const sendMessage = async () => {
    if (!replyText.trim()) return;
    const res = await axios.post("http://localhost/wibset/send_chat_message.php", {
      request_id: selectedReq.id,
      sender_role: 'advisor', // መምህር ስለሆነ
      message_text: replyText
    });
    if (res.data.status === "success") {
      setReplyText("");
      fetchChatHistory(selectedReq.id);
    }
  };

  return (
    <div className="admin-chat-container">
      <div className="admin-sidebar">
        <div className="sidebar-header"><h3>My Students</h3></div>
        <div className="student-list">
          {requests.map(req => (
            <div key={req.id} className={`student-item ${selectedReq?.id === req.id ? 'active' : ''}`} onClick={() => handleSelectStudent(req)}>
              <div className="student-avatar">{req.student_name[0]}</div>
              <div className="student-info">
                <span className="student-name">{req.student_name}</span>
                <div className="msg-preview">{req.category}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="admin-main-content chat-bg">
        {selectedReq ? (
          <div className="chat-window">
            <div className="chat-header">Support: {selectedReq.student_name}</div>
            <div className="chat-messages">
              {/* መጀመሪያ ተማሪው የላከው ኦሪጅናል ጥያቄ */}
              <div className="original-request">
                <strong>Topic: {selectedReq.reason}</strong>
              </div>
              {chatHistory.map(msg => (
                <div key={msg.id} className={`msg-bubble ${msg.sender_role}`}>
                  {msg.message_text}
                  <small className="msg-time">{msg.sent_at}</small>
                </div>
              ))}
            </div>
            <div className="chat-input">
              <input value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Type advice..." onKeyPress={(e) => e.key === 'Enter' && sendMessage()} />
              <button onClick={sendMessage}>Send</button>
            </div>
          </div>
        ) : (
          <div className="placeholder-pill">Select a student to start the conversation</div>
        )}
      </div>
    </div>
  );
};
export default AdvisorDashboard;