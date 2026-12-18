import React, { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { User, Phone, MessageSquare, Calendar, Search, MapPin } from "lucide-react";
import "./Request.css";

const Request = ({ lang }) => {
  const [formData, setFormData] = useState({
    student_name: "",
    student_phone: "",
    college: "",
    department: "",
    reason: "",
    preferred_time: ""
  });
  
  const [advisor, setAdvisor] = useState(null);
  const [loading, setLoading] = useState(false);

  // --- ገጹ ሲከፈት ተማሪው Login ካደረገበት 'student' ታብል መረጃውን ይወስዳል ---
  useEffect(() => {
    const loggedInUser = localStorage.getItem("user");
    if (loggedInUser) {
      const studentData = JSON.parse(loggedInUser); // 'student' ታብል ውስጥ ያለው ዳታ
      setFormData(prev => ({
        ...prev,
        student_name: studentData.name || "", 
        student_phone: studentData.phone || "" 
      }));
    }
  }, []);

  const handleDeptChange = async (dept) => {
    setFormData({ ...formData, department: dept });
    if (!dept) {
      setAdvisor(null);
      return;
    }
    
    setLoading(true);
    try {
      // ይህ PHP ፋይል በ 'student' ታብል ውስጥ role='advisor' የሆነውን ይፈልጋል
      const res = await axios.post("http://localhost/wibset/get_advisor_by_dept.php", { department: dept });
      if (res.data.status === "success") {
        setAdvisor(res.data.advisor);
      } else {
        setAdvisor(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!advisor) {
      Swal.fire("Error", lang === 'en' ? "Advisor not found!" : "አማካሪ አልተገኘም!", "error");
      return;
    }

    const finalData = {
      ...formData,
      category: "Academic Support", // ወይም እንደ አስፈላጊነቱ ይቀየራል
      advisor_name: advisor.name,
      advisor_phone: advisor.phone
    };

    try {
      const res = await axios.post("http://localhost/wibset/submit_advice_request.php", finalData);
      if (res.data.status === "success") {
        Swal.fire("Success", lang === 'en' ? "Your request has been sent!" : "ጥያቄዎ ተልኳል!", "success");
      }
    } catch (err) {
      Swal.fire("Error", "Failed to send request.", "error");
    }
  };

  return (
    <div className="request-card-container">
      <div className="request-header">
        <MessageSquare className="header-icon" />
        <h2>{lang === 'en' ? 'Book an Appointment' : 'ቀጠሮ ይያዙ'}</h2>
      </div>

      <form onSubmit={handleSubmit} className="request-main-form">
        <div className="form-grid">
          {/* ተማሪው ስሙን እንዳይቀይረው (ከ student table የመጣ) */}
          <div className="input-field disabled-field">
            <User className="field-icon" size={18} />
            <input 
              type="text" 
              value={formData.student_name} 
              readOnly 
              placeholder={lang === 'en' ? "Full Name" : "ሙሉ ስም"} 
            />
          </div>

          {/* ተማሪው ስልኩን እንዳይቀይረው (ከ student table የመጣ) */}
          <div className="input-field disabled-field">
            <Phone className="field-icon" size={18} />
            <input 
              type="tel" 
              value={formData.student_phone} 
              readOnly 
              placeholder={lang === 'en' ? "Phone Number" : "ስልክ ቁጥር"} 
            />
          </div>
        </div>

        <div className="form-grid">
          <select className="custom-select" onChange={e => setFormData({ ...formData, college: e.target.value })} required>
            <option value="">{lang === 'en' ? 'Select College' : 'ኮሌጅ ይምረጡ'}</option>
            <option value="Technology">Technology</option>
            <option value="Natural Science">Natural Science</option>
            <option value="Business & Economics">Business & Economics</option>
          </select>

         <select onChange={e => handleDeptChange(e.target.value)} required>
  <option value="">Select Department</option>
  {/* እዚህ ጋር "Computer Science" የሚለው ስም ዳታቤዝህ ላይ ካለው ጋር አንድ አይነት መሆን አለበት */}
  <option value="Computer Science">Computer Science</option>
  <option value="Accounting">Accounting</option>
  <option value="Information Technology">Information Technology</option>
</select>
        </div>

        {/* የአማካሪው መረጃ መታያ */}
        <div className={`advisor-status-box ${advisor ? 'found' : ''}`}>
          {loading ? (
             <div className="loading-state"><Search size={16} className="spin" /> Searching Advisor...</div>
          ) : advisor ? (
            <div className="advisor-details">
              <p>👤 <strong>{lang === 'en' ? 'Advisor' : 'አማካሪ'}:</strong> {advisor.name}</p>
              <p><MapPin size={14} /> <strong>{lang === 'en' ? 'Office' : 'ቢሮ'}:</strong> {advisor.office_no || 'TBA'}</p>
            </div>
          ) : (
            <p className="no-advisor-msg">
              {lang === 'en' ? 'Select department to see your advisor.' : 'አማካሪውን ለማየት ዲፓርትመንት ይምረጡ።'}
            </p>
          )}
        </div>

        <textarea 
          className="custom-textarea"
          placeholder={lang === 'en' ? "What specific help do you need?" : "ምን አይነት እገዛ ይፈልጋሉ? (ባጭሩ...)"} 
          onChange={e => setFormData({ ...formData, reason: e.target.value })} 
          required
        ></textarea>

        <div className="date-field">
          <Calendar size={18} className="field-icon" />
          <input 
            type="datetime-local" 
            className="custom-date" 
            onChange={e => setFormData({ ...formData, preferred_time: e.target.value })} 
            required 
          />
        </div>

        <button type="submit" className="submit-form-btn" disabled={!advisor}>
          {lang === 'en' ? 'SUBMIT REQUEST' : 'ጥያቄውን ላክ'}
        </button>
      </form>
    </div>
  );
};

export default Request;