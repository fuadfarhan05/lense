// src/pages/dashboard.js
import { useState, useEffect } from "react";
import Serve from "../components/popup";
import "../App.css";
import { auth, db } from "../components/firebase";
import { signOut } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [extractedText, setExtractedText] = useState("");
  const [topics, setTopics] = useState([]);
  const [toggledTopics, setToggledTopics] = useState({});
  const [topicColors, setTopicColors] = useState({});
  const [showServe, setShowServe] = useState(false);

  const navigate = useNavigate();

  // ---------- Firestore Helpers ----------
  const saveTopics = async (newTopics = topics, newColors = topicColors) => {
    const user = auth.currentUser;
    if (!user) return;

    await setDoc(doc(db, "users", user.uid), {
      topics: newTopics,
      topicColors: newColors,
    });
  };

  const loadTopics = async () => {
    const user = auth.currentUser;
    if (!user) return;

    const docRef = doc(db, "users", user.uid);
    const snapshot = await getDoc(docRef);

    if (snapshot.exists()) {
      const data = snapshot.data();
      setTopics(data.topics || []);
      setTopicColors(data.topicColors || {});
    }
  };

  // ---------- Load data on mount ----------
  useEffect(() => {
    if (!auth.currentUser) navigate("/"); // redirect if not logged in
    else loadTopics();
  }, [navigate]);

  // ---------- Handlers ----------
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file && file.type === "application/pdf") setSelectedFile(file);
    else {
      setSelectedFile(null);
      alert("Sorry, we are unable to upload file");
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return alert("No PDF selected");

    const formData = new FormData();
    formData.append("pdfFile", selectedFile);

    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/uploads`, {
        method: "POST",
        body: formData,
      });
      const data = await response.json();

      if (data.bullet) {
        setExtractedText(data.bullet.join("\n"));
        setTopics(data.bullet);
        setToggledTopics({});
        setTopicColors({});
        saveTopics(data.bullet, {}); // Save new topics to Firestore
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      alert("File failed to upload. Please try again");
    }
  };

  const toggleTopic = (index) => {
    setToggledTopics((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const handleColorChange = (index, color) => {
    setTopicColors((prev) => {
      const newColors = { ...prev, [index]: color };
      saveTopics(topics, newColors); // save updated colors
      return newColors;
    });
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  // ---------- Render ----------
  return (
    <div className="dashboard">
      <img className="lenseimg" alt="" src="lensereview.png"></img>
      <h2>Bring LIFE to those boring review sheets</h2>
      <button className="logout" onClick={handleLogout}>Logout</button>

      <p>Disclaimer: lense extracts topics on a pdf when detecting ordered bullet points "Ex: 1. topic" soon Lense will be able to read all kinds of review sheets but for now please make sure your review sheets are in the right format</p>

      {/* Upload Section */}
      <div className="upload-section">
        <input
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
          id="file-input"
        />
        <label htmlFor="file-input" className="file-input-label">
          Choose PDF File
        </label>

        {selectedFile && <div className="selected-file">📄 {selectedFile.name}</div>}

        <button onClick={handleUpload} disabled={!selectedFile}>
          Upload Review Sheet
        </button>
      </div>

      {/* Topics Section */}
      <div className="topics">
        {topics.length > 0 ? (
          <>
            <h3>Topics to Study:</h3>
            <p>
              You can highlight them with colors based on how well you know the
              topic
            </p>
            <div className="topics-grid">
              {topics.map((topic, index) => (
                <div
                  key={index}
                  className={`topic-card ${toggledTopics[index] ? "toggled" : ""}`}
                  style={{ backgroundColor: topicColors[index] || "" }}
                  onClick={() => toggleTopic(index)}
                >
                  <span>{topic}</span>
                  <div className="controls">
                    {toggledTopics[index] && <span className="checkmark">✔</span>}
                    <select
                      value={topicColors[index] || ""}
                      onChange={(e) => handleColorChange(index, e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <option value="">None</option>
                      <option value="lightcoral">Red</option>
                      <option value="khaki">Yellow</option>
                      <option value="lightgreen">Green</option>
                    </select>
                  </div>
                  <div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowServe(true);
                      }}
                    >
                      Study this topic
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p>Press upload when ready!</p>
        )}
      </div>

      {/* Popup */}
      {showServe && <Serve onClose={() => setShowServe(false)} />}
    </div>
  );
}

export default Dashboard;
