import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [form, setForm] = useState({ username: "", password: "", name: "", role: "advice", isSignup: false });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = `http://localhost/wibset/auth.php?action=${form.isSignup ? 'signup' : 'login'}`;
    const res = await axios.post(url, form);
    if (res.data.status === "success") {
      if (form.isSignup) alert("Signup success! Please login.");
      else {
        localStorage.setItem("user", JSON.stringify(res.data.user));
        navigate("/admin");
      }
    } else alert(res.data.message);
  };

  return (
    <div className="login-box">
      <form onSubmit={handleSubmit}>
        <h2>MAU Admin Panel</h2>
        {form.isSignup && <input type="text" placeholder="Full Name" onChange={e => setForm({...form, name: e.target.value})} />}
        <input type="text" placeholder="Username" onChange={e => setForm({...form, username: e.target.value})} />
        <input type="password" placeholder="Password" onChange={e => setForm({...form, password: e.target.value})} />
        {form.isSignup && (
          <select onChange={e => setForm({...form, role: e.target.value})}>
            <option value="advice">Advice Admin</option>
            <option value="finditadmin">Find It Admin</option>
            <option value="company">Company (Super Admin)</option>
          </select>
        )}
        <button type="submit">{form.isSignup ? "Create Account" : "Login"}</button>
        <p onClick={() => setForm({...form, isSignup: !form.isSignup})}>
          {form.isSignup ? "Already have account? Login" : "Need account? Signup"}
        </p>
      </form>
    </div>
  );
};
export default Login;