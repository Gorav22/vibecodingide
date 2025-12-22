import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiUrl } from "./utils/api";
import { useUser } from "./UserProvider";

const Signin = () => {
  const navigate = useNavigate();
  const { setUser } = useUser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(""); // for error messages
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignin = async (e) => {
    e.preventDefault();
    setError(""); // clear previous errors

    if (!email || !password) {
      setError("Please enter email and password");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(apiUrl("/api/auth/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include",
      });

      const data = await response.json();

      if (response.ok) {
        console.log("Signin successful:", data);
        if (data.user) {
          setUser(data.user);
        }
        navigate("/"); // redirect to dashboard
      } else {
        setError(data.message || "Signin failed");
      }
    } catch (err) {
      console.error("Error signing in:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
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
        <h2 style={{ color: "#1e3a8a", marginBottom: "1.5rem" }}>Sign In</h2>

        {error && (
          <p style={{ color: "red", marginBottom: "1rem", textAlign: "center" }}>
            {error}
          </p>
        )}

        <form onSubmit={handleSignin}>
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
          <button
            type="submit"
            disabled={isSubmitting}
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
            {isSubmitting ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p style={{ marginTop: "1.5rem", textAlign: "center", color: "#64748b" }}>
          Don't have an account?{" "}
          <Link to="/signup" style={{ color: "#3b82f6", textDecoration: "underline" }}>
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signin;
