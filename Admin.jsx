import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import "./admin.css"; 

const AdminDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [selectedReq, setSelectedReq] = useState(null);
  const [activeTab, setActiveTab] = useState("requests"); 

  // --- REPORT FILTERS STATE ---
  const [filters, setFilters] = useState({
    category: "",
    department: "",
    college: "",
    date: ""
  });

  const [advisorData, setAdvisorData] = useState({
    id: "", name: "", phone: "", password: "", 
    college: "", department: "", office_no: "", expertise: "" 
  });

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = () => {
    axios.get("http://localhost/wibset/admin_get_requests.php")
      .then(res => setRequests(res.data))
      .catch(err => console.log(err));
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      const res = await axios.post("http://localhost/wibset/update_request_status.php", {
        id: id,
        status: newStatus
      });
      if (res.data.status === "success") {
        Swal.fire("Updated!", `Request has been ${newStatus}`, "success");
        fetchRequests(); 
        setSelectedReq(null); 
      }
    } catch (err) { Swal.fire("Error", "Failed to update", "error"); }
  };

  const handleCreateAdvisor = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost/wibset/admin_create_advisor.php", advisorData);
      if (res.data.status === "success") {
        Swal.fire("Success", "Advisor Account Created!", "success");
        setAdvisorData({ id: "", name: "", phone: "", password: "", college: "", department: "", office_no: "", expertise: "" });
      } else {
        Swal.fire("Error", res.data.message, "error");
      }
    } catch (err) { Swal.fire("Error", "Registration failed", "error"); }
  };

  // --- REPORT FILTERING LOGIC ---
  const filteredRequests = requests.filter(req => {
    return (filters.category === "" || req.category === filters.category) &&
           (filters.department === "" || req.department === filters.department) &&
           (filters.college === "" || req.college === filters.college) &&
           (filters.date === "" || req.created_at.includes(filters.date));
  });

  return (
    <div className="admin-chat-container">
      <div className="admin-sidebar">
        <div className="sidebar-tabs-nav">
          <button className={`tab-link ${activeTab === 'requests' ? 'active' : ''}`} onClick={() => setActiveTab("requests")}>
             📩 Student Requests
          </button>
          <button className={`tab-link ${activeTab === 'add_advisor' ? 'active' : ''}`} onClick={() => setActiveTab("add_advisor")}>
             👤 Add Advisor
          </button>
          <button className={`tab-link ${activeTab === 'reports' ? 'active' : ''}`} onClick={() => setActiveTab("reports")}>
             📊 System Reports
          </button>
        </div>

        {activeTab === "requests" && (
          <div className="student-list">
            <div className="sidebar-search">
               <input type="text" placeholder="Search by name..." />
            </div>
            {requests.filter(r => r.status === 'Pending').map((req) => (
              <div key={req.id} className={`student-item ${selectedReq?.id === req.id ? 'active' : ''}`} onClick={() => setSelectedReq(req)}>
                <div className="student-avatar">{req.student_name ? req.student_name[0].toUpperCase() : 'R'}</div>
                <div className="student-info">
                  <span className="student-name">{req.student_name}</span>
                  <div className="msg-preview">{req.category}</div>
                  <span className={`status-text ${req.status}`}>{req.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="admin-main-content">
        {activeTab === "requests" ? (
          selectedReq ? (
            <div className="request-details-card animated fadeIn">
              <div className="details-header"><h3>Support Details</h3><span className="badge">{selectedReq.status}</span></div>
              <div className="details-body">
                 <p><strong>Student:</strong> {selectedReq.student_name} ({selectedReq.student_phone})</p>
                 <p><strong>College:</strong> {selectedReq.college}</p>
                 <p><strong>Department:</strong> {selectedReq.department}</p>
                 <hr/>
                 <p><strong>Reason:</strong> {selectedReq.reason}</p>
                 <p><strong>Time:</strong> {selectedReq.preferred_time}</p>
              </div>
              <div className="details-actions">
                  <button className="approve-btn" onClick={() => handleStatusUpdate(selectedReq.id, 'Approved')}>Approve</button>
                  <button className="reject-btn" onClick={() => handleStatusUpdate(selectedReq.id, 'Declined')}>Decline</button>
              </div>
            </div>
          ) : (
            <div className="placeholder-pill">Select a pending request to see details</div>
          )
        ) : activeTab === "add_advisor" ? (
          <div className="registration-card animated fadeIn">
            <div className="details-header"><h3>Register New Advisor</h3></div>
            <form onSubmit={handleCreateAdvisor} className="admin-reg-form">
                <div className="input-row">
                    <div className="form-group">
                        <label>Employee ID</label>
                        <input type="text" value={advisorData.id} onChange={e => setAdvisorData({...advisorData, id: e.target.value})} required />
                    </div>
                    <div className="form-group">
                        <label>Full Name</label>
                        <input type="text" value={advisorData.name} onChange={e => setAdvisorData({...advisorData, name: e.target.value})} required />
                    </div>
                </div>
                <div className="input-row">
                    <div className="form-group">
                        <label>Phone Number</label>
                        <input type="text" value={advisorData.phone} onChange={e => setAdvisorData({...advisorData, phone: e.target.value})} required />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input type="password" value={advisorData.password} onChange={e => setAdvisorData({...advisorData, password: e.target.value})} required />
                    </div>
                </div>
                <div className="input-row">
                    <div className="form-group">
                        <label>College</label>
                        <select onChange={e => setAdvisorData({...advisorData, college: e.target.value})} required>
                            <option value="">Select College</option>
                            <option value="Technology">Technology</option>
                            <option value="Business">Business</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Department</label>
                        <select onChange={e => setAdvisorData({...advisorData, department: e.target.value})} required>
                            <option value="">Select Dept</option>
                            <option value="Computer Science">Computer Science</option>
                            <option value="Accounting">Accounting</option>
                        </select>
                    </div>
                </div>
                <div className="input-row">
                    <div className="form-group">
                        <label>Office No</label>
                        <input type="text" value={advisorData.office_no} onChange={e => setAdvisorData({...advisorData, office_no: e.target.value})} required />
                    </div>
                    <div className="form-group">
                        <label>Expertise</label>
                        <input type="text" value={advisorData.expertise} onChange={e => setAdvisorData({...advisorData, expertise: e.target.value})} required />
                    </div>
                </div>
                <button type="submit" className="submit-main-btn">CREATE ACCOUNT</button>
            </form>
          </div>
        ) : (
          /* --- REPORTS TAB VIEW --- */
          <div className="reports-area animated fadeIn">
            <div className="report-header-section">
                <h2>📊 Advice Request Reports</h2>
                <button className="print-btn" onClick={() => window.print()}>Print Report</button>
            </div>

            {/* Filters Bar */}
            <div className="report-filter-bar">
                <select onChange={(e) => setFilters({...filters, college: e.target.value})}>
                    <option value="">All Colleges</option>
                    <option value="Technology">Technology</option>
                    <option value="Business">Business</option>
                </select>
                <select onChange={(e) => setFilters({...filters, department: e.target.value})}>
                    <option value="">All Departments</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Accounting">Accounting</option>
                </select>
                <select onChange={(e) => setFilters({...filters, category: e.target.value})}>
                    <option value="">All Categories</option>
                    <option value="Academic Support">Academic Support</option>
                    <option value="Psychological">Psychological</option>
                </select>
                <input type="date" onChange={(e) => setFilters({...filters, date: e.target.value})} />
            </div>

            {/* Report Summary Cards */}
            <div className="report-summary-grid">
                <div className="summary-card">
                    <span className="s-label">Total Requests</span>
                    <span className="s-value">{filteredRequests.length}</span>
                </div>
                <div className="summary-card approved">
                    <span className="s-label">Approved</span>
                    <span className="s-value">{filteredRequests.filter(r => r.status === 'Approved').length}</span>
                </div>
                <div className="summary-card pending">
                    <span className="s-label">Pending</span>
                    <span className="s-value">{filteredRequests.filter(r => r.status === 'Pending').length}</span>
                </div>
            </div>

            {/* Table */}
            <div className="report-table-wrapper">
                <table className="modern-report-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Student</th>
                            <th>College</th>
                            <th>Department</th>
                            <th>Category</th>
                            <th>Advisor</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredRequests.map(req => (
                            <tr key={req.id}>
                                <td>{req.created_at ? req.created_at.split(' ')[0] : 'N/A'}</td>
                                <td>{req.student_name}</td>
                                <td>{req.college}</td>
                                <td>{req.department}</td>
                                <td>{req.category}</td>
                                <td>{req.advisor_name}</td>
                                <td><span className={`status-pill ${req.status}`}>{req.status}</span></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;