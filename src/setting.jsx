import React from "react";
import "./setting.css";

export default function Settings() {
  return (
    <div className="settings-page">
      {/* MAIN CARD */}
      <div className="settings-container">
        {/* PROFILE SECTION */}
        <div className="profile-header">
          <img
            src="../src/assets/user.png"
            alt="Profile"
            className="profile-img"
          />

          <div className="profile-info">
            <h2>UIX Safayet</h2>
            <p className="role-badge">Owner</p>
          </div>
        </div>

        {/* INPUT FIELDS */}
        <div className="input-section">
          <label>Full Name</label>
          <input type="text" defaultValue="UIX Safayet" />

          <label>Email Address</label>
          <input type="email" defaultValue="uixsafayet@gmail.com" />
        </div>

        {/* ACTION BUTTONS */}
        <div className="button-row">
          <button className="btn blue-btn">🔐 Change password</button>

          <button className="btn black-btn">👤 Transfer ownership</button>
        </div>

        {/* DELETE ACCOUNT */}
        <div className="delete-box">
          <h3>Delete account</h3>
          <p>
            Contact our support team to process the deletion of your account.
          </p>
        </div>

        {/* TUTORIALS */}
        <div className="tutorial-box">
          <h3>Tutorials</h3>
          <button className="btn outline-btn">📘 API documentation</button>
        </div>
      </div>
    </div>
  );
}
