import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiUrl } from "./utils/api";
import { useUser } from "./UserProvider";

const Signup = () => {
  const navigate = useNavigate();
  const { setUser } = useUser();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const handleSignup = async (e) => {
    e.preventDefault();
  
    const signupData = { username, email, password };
  
    try {
      const response = await fetch(apiUrl("/api/auth/signup"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(signupData),
        credentials: "include",
      });
  
      const data = await response.json();
  
      if (response.ok) {
        console.log("Signup successful:", data);
        if (data.user) {
          setUser(data.user);
        }
        navigate("/"); // redirect after signup
      } else {
        console.error("Signup failed:", data.message);
        alert(`Signup failed: ${data.message}`);
      }
    } catch (error) {
      console.error("Error during signup:", error);
      alert("Something went wrong! Please try again.");
    }
  };
  
  return (
    // <div
    //   style={{
    //     minHeight: "100vh",
    //     display: "flex",
    //     justifyContent: "center",
    //     alignItems: "center",
    //     backgroundColor: "#f0f4ff", // light blue background
    //     fontFamily: "Arial, sans-serif",
    //   }}
    // >
    <div
  style={{
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f0f4ff",
    fontFamily: "Arial, sans-serif",
  }}
>

      <div
        style={{
          backgroundColor: "white",
          padding: "3rem",
          borderRadius: "12px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
          width: "100%",
          maxWidth: "400px",
        }}
      >
        <h2 style={{ color: "#1e3a8a", marginBottom: "1.5rem" }}>Sign Up</h2>

        <form onSubmit={handleSignup}>
          {/** Username **/}
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={{
              display: "block",
              width: "100%",
              padding: "0.75rem 1rem",
              marginBottom: "1rem",
              borderRadius: "8px",
              border: "1px solid #cbd5e1",
              fontSize: "1rem",
            }}
          />

          {/** Email **/}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              display: "block",
              width: "100%",
              padding: "0.75rem 1rem",
              marginBottom: "1rem",
              borderRadius: "8px",
              border: "1px solid #cbd5e1",
              fontSize: "1rem",
            }}
          />

          {/** Password **/}
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              display: "block",
              width: "100%",
              padding: "0.75rem 1rem",
              marginBottom: "1.5rem",
              borderRadius: "8px",
              border: "1px solid #cbd5e1",
              fontSize: "1rem",
            }}
          />

          {/** Button **/}
          <button
            type="submit"
            style={{
              width: "100%",
              padding: "0.75rem",
              backgroundColor: "#1e3a8a",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontSize: "1rem",
              cursor: "pointer",
              transition: "background-color 0.3s",
            }}
            onMouseEnter={(e) => (e.target.style.backgroundColor = "#3b82f6")}
            onMouseLeave={(e) => (e.target.style.backgroundColor = "#1e3a8a")}
          >
            Sign Up
          </button>
        </form>

        <p style={{ marginTop: "1.5rem", textAlign: "center", color: "#64748b" }}>
          Already have an account?{" "}
          <Link to="/signin" style={{ color: "#3b82f6", textDecoration: "underline" }}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
