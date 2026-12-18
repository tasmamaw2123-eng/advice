import React, { useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import "./Admin.css";
const AdvisorProfile = ({ advisorPhone }) => {
  const [profile, setProfile] = useState({ office_no: "", expertise: "", bio: "" });

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost/wibset/update_advisor_profile.php", { phone: advisorPhone, ...profile });
      if (res.data.status === "success") {
        Swal.fire("Profile Updated", "Ready to assist students!", "success");
      }
    } catch (err) { console.log(err); }
  };

  return (
    <div className="profile-setup">
      <form onSubmit={handleUpdate} className="premium-card">
        <h3>Complete Your Advisor Profile</h3>
        <input type="text" placeholder="Office: Block 4, Room 12" onChange={e => setProfile({...profile, office_no: e.target.value})} required />
        <input type="text" placeholder="Expertise: e.g. Academic Support" onChange={e => setProfile({...profile, expertise: e.target.value})} required />
        <textarea placeholder="Write a short bio..." onChange={e => setProfile({...profile, bio: e.target.value})}></textarea>
        <button type="submit" className="premium-btn">SAVE PROFILE</button>
      </form>
    </div>
  );
};
export default AdvisorProfile;