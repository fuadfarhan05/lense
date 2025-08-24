import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { auth } from "../components/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import "../App.css";

function SignUp() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const signup = async () => {
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      navigate("/dashboard");
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="signin-container">
      <img className="signinimg" alt="" src="lensereview.png"></img>
      <h2>Create Your Account</h2>
      <h3>Sign Up</h3>
      <input 
        type="email" 
        placeholder="Email" 
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input 
        type="password" 
        placeholder="Password" 
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <div>
        <button onClick={signup}>Sign Up</button>
      </div>
     <p className="dont">
        Already have an account? <Link to="/">Sign In</Link>
      </p>
    </div>
  );
}

export default SignUp;
