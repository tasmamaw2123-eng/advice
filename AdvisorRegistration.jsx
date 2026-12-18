import React, { useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import "./Admin.css";
const AdvisorRegistration = () => {
  const [data, setData] = useState({ id: "", name: "", phone: "", password: "", college: "", department: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost/wibset/admin_create_advisor.php", data);
      if (res.data.status === "success") {
        Swal.fire("Success", "Advisor Registered Successfully!", "success");
      }
    } catch (err) { Swal.fire("Error", "Server Error", "error"); }
  };

  return (
    <div className="auth-form-container">
      <form onSubmit={handleSubmit} className="premium-card">
        <h3>Register New Advisor</h3>
        <div className="input-row">
            <input type="text" placeholder="Employee ID" onChange={e => setData({...data, id: e.target.value})} required />
            <input type="text" placeholder="Full Name" onChange={e => setData({...data, name: e.target.value})} required />
        </div>
        <input type="text" placeholder="Phone (09...)" onChange={e => setData({...data, phone: e.target.value})} required />
        <input type="password" placeholder="Password" onChange={e => setData({...data, password: e.target.value})} required />
        
        <select onChange={e => setData({...data, college: e.target.value})} required>
          <option value="">Select College</option>
          <option value="Natural Science">Natural Science</option>
          <option value="Technology">Technology</option>
        </select>
        
        <select onChange={e => setData({...data, department: e.target.value})} required>
          <option value="">Select Department</option>
          <option value="Computer Science">Computer Science</option>
          <option value="Information Technology">Information Technology</option>
        </select>
        <button type="submit" className="premium-btn">REGISTER ADVISOR</button>
      </form>
    </div>
  );
};
export default AdvisorRegistration;