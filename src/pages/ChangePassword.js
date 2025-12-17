/* eslint-disable eqeqeq */
import React, { useState } from "react";
import { API_URL, APP_PREFIX_PATH } from "../config/AppConfig";
import "../assets/css/profile.scss";
import Breadcrumbs from "../components/Breadcrumbs";
import { RiEyeFill, RiEyeOffFill, RiVerifiedBadgeFill } from "react-icons/ri";
import axios from "axios";
import { Button, Modal } from "react-bootstrap";
import { useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { decode as base64_decode } from "base-64";
import { useNavigate } from "react-router-dom";


const ChangePassword = () => {
  const { user_id } = useParams();
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [modalTitle, setModalTitle] = useState("");
  const [modalShow, setModalShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState("");
  const [newPasswordError, setNewPasswordError] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");

  const togglePasswordVisibility = (setVisibility) => {
    setVisibility((prev) => !prev);
  };

  const breadcrumbItems = [
    { label: "Home", path: `/${APP_PREFIX_PATH}/dashboard` },
    { label: "Change Password", path: `/${APP_PREFIX_PATH}/change-password/${user_id}` },
  ];
  const handleSubmit = async (e) => {
    e.preventDefault();
    let hasError = false;

    if (!newPassword) {
      setNewPasswordError("Please Enter New Password");
      hasError = true;
    } else {
      setNewPasswordError("");
    }

    if (!confirmPassword) {
      setConfirmPasswordError("Please Enter Confirm Password");
      hasError = true;
    } else if (newPassword !== confirmPassword) {
      setConfirmPasswordError("New password and confirm password must match");
      hasError = true;
    } else {
      setConfirmPasswordError("");
    }

    if (hasError) return;

    setLoading(true); // start loader

    const data = { user_id: base64_decode(user_id), newPassword };

    try {
      const res = await axios.post(`${API_URL}/change_user_password`, data);

      setLoading(false); // stop loader

      if (res.data.success) {
        Swal.fire({
          text: "Password updated successfully",
          icon: "success",
        });

        setModalTitle("Change Password");
        setModalMessage("Password updated successfully");
        setModalShow(true);

        // Clear fields
        setNewPassword("");
        setConfirmPassword("");
        setNewPasswordError("");
        setConfirmPasswordError("");

        setTimeout(() => {
          setModalShow(false);
          navigate(`/${APP_PREFIX_PATH}/users`);
        }, 2000);
      }
    } catch (error) {
      setLoading(false); // stop loader
      setModalTitle("Error");
      setModalMessage("Error updating password");
      setModalShow(true);
    }
  };
  return (
    <div className="container mt-5">
      <Breadcrumbs title="Profile" items={breadcrumbItems} />

      <div className="row">
        <div className="col-lg-12">
          <div className="mc-card">
            <div className="profile-container">
              <form onSubmit={handleSubmit}>
                <div className="row">


                  <div className="form-group mb-2 col-lg-6">
                    <label htmlFor="newPassword">New Password</label>
                    <div className="input-group">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        className="form-control"
                        id="newPassword"
                        placeholder="Enter Your New Password"
                        value={newPassword}
                        onChange={(e) => {
                          setNewPassword(e.target.value);
                          setNewPasswordError("");
                        }}
                      />
                      <span
                        className="input-group-text"
                        onClick={() => togglePasswordVisibility(setShowNewPassword)}
                        style={{ cursor: "pointer" }}
                      >
                        {showNewPassword ? <RiEyeFill /> : <RiEyeOffFill />}
                      </span>
                    </div>
                    {newPasswordError && (
                      <span className="text-danger" style={{ fontSize: "13px" }}>
                        {newPasswordError}
                      </span>
                    )}
                  </div>

                  <div className="form-group mb-2 col-lg-6">
                    <label htmlFor="confirmPassword">Confirm Password</label>
                    <div className="input-group">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        className="form-control"
                        id="confirmPassword"
                        placeholder="Enter Confirm Password"
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          setConfirmPasswordError("");
                        }}
                      />
                      <span
                        className="input-group-text"
                        onClick={() => togglePasswordVisibility(setShowConfirmPassword)}
                        style={{ cursor: "pointer" }}
                      >
                        {showConfirmPassword ? <RiEyeFill /> : <RiEyeOffFill />}
                      </span>
                    </div>
                    {confirmPasswordError && (
                      <span className="text-danger" style={{ fontSize: "13px" }}>
                        {confirmPasswordError}
                      </span>
                    )}
                  </div>

                  <div className="col-lg-3">
                    <button type="submit" className="btn mt-3 send-btn">
                      {loading ? (
                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                      ) : (
                        <RiVerifiedBadgeFill style={{ fontSize: "20px" }} />
                      )}{" "}
                      {loading ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      <Modal show={modalShow} onHide={() => setModalShow(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>{modalTitle}</Modal.Title>
        </Modal.Header>
        <Modal.Body>{modalMessage}</Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setModalShow(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ChangePassword;
