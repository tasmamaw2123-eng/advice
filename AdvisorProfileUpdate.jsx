import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import "./Admin.css"; // ቀደም ሲል የተጠቀምነውን CSS ተጠቀም

const AdvisorDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [selected, setSelected] = useState(null);
  const [replyText, setReplyText] = useState("");
  const user = JSON.parse(localStorage.getItem("user")); // Login ካደረገበት ስልክ ለማግኘት

  useEffect(() => {
    fetchMyRequests();
  }, []);

  const fetchMyRequests = () => {
    axios.post("http://localhost/wibset/get_advisor_requests.php", { advisor_phone: user.phone })
      .then(res => setRequests(res.data));
  };

  const handleReply = async () => {
    if(!replyText) return;
    const res = await axios.post("http://localhost/wibset/send_advice_reply.php", {
      request_id: selected.id,
      reply_text: replyText
    });
    if(res.data.status === "success") {
      Swal.fire("Sent!", "Your advice has been sent to the student", "success");
      setReplyText("");
      fetchMyRequests();
      setSelected({...selected, status: 'Responded', advisor_reply: replyText});
    }
  };

  return (
    <div className="admin-chat-container">
      {/* የግራ ዝርዝር - የተማሪዎች ስም */}
      <div className="admin-sidebar">
        <div className="sidebar-header"><h3>My Students</h3></div>
        <div className="student-list">
          {requests.map(req => (
            <div key={req.id} className={`student-item ${selected?.id === req.id ? 'active' : ''}`} onClick={() => setSelected(req)}>
              <div className="student-avatar">{req.student_name[0]}</div>
              <div className="student-info">
                <span className="student-name">{req.student_name}</span>
                <span className="msg-preview">{req.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* የቀኝ ዝርዝር - መረጃ መመልከቻና መመለሻ */}
      <div className="admin-main-content">
        {selected ? (
          <div className="request-details-card">
            <div className="details-header">
                <h3>Request from {selected.student_name}</h3>
                <span className="status-badge">{selected.status}</span>
            </div>
            <div className="details-body">
              <p><strong>Category:</strong> {selected.category}</p>
              <div className="reason-box">
                <strong>Student's Question:</strong>
                <p>{selected.reason}</p>
              </div>
              
              {selected.advisor_reply && (
                 <div className="reason-box" style={{background: '#eef2ff', borderLeft: '4px solid #1a237e'}}>
                    <strong>Your Previous Reply:</strong>
                    <p>{selected.advisor_reply}</p>
                 </div>
              )}

              <hr />
              <textarea 
                placeholder="Type your advice here..." 
                className="reply-input"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
              ></textarea>
              <button className="approve-btn" onClick={handleReply} style={{width: '100%', marginTop: '10px'}}>
                SEND ADVICE / REPLY
              </button>
            </div>
          </div>
        ) : (
          <div className="placeholder-pill">Select a student to start advising</div>
        )}
      </div>
    </div>
  );
};

export default AdvisorDashboard;