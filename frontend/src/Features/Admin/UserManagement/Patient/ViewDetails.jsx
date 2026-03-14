import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import logo from "../../../Common/Assests/logo.png";
import "./Patient.css";
import Service from "../Services";
import showToast from "../../../Common/Shared/Utils/ToastNotification";
import { FaArrowLeft } from "react-icons/fa";
import FileControl from "../../../Common/Shared/Components/FileControl/FileControl";
import SleepDiary from "./Graphs/AI/SleepDiary/SleepDiary";
import HupnosMask from "./Graphs/Mask/HupnosMask";
import Spo2 from "./Graphs/Watch/Spo2";
import AIReport from "./Graphs/AI/AIReport/AIReport";
import OSARisk from "./Graphs/OSA/OSARisk";
import Mallampati from "./Graphs/Mallampati/Mallampati";

export default function ViewDetails() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [previewImage, setPreviewImage] = useState(logo);
  const [activeTab, setActiveTab] = useState("Smart Watch");
  const [form, setForm] = useState(null);

  const previewImageFile = async (file) => {
    const filePath = await FileControl.previewFile(file);
    if (filePath) {
      setPreviewImage(filePath);
    }
  };

  useEffect(() => {
    if (userId) fetchUserData(userId);
  }, [userId]);

  const fetchUserData = async (id) => {
    try {
      const response = await Service.getByIdProvider({ userId: id });
      if (response?.status === 200 && response.data) {
        const user = response.data;
        let dobFormatted = "";
        if (user.dob?.includes("/")) {
          const [dd, mm, yyyy] = user.dob.split("/");
          dobFormatted = `${yyyy}-${mm}-${dd}`;
        } else {
          dobFormatted = user.dob || "";
        }

        setForm({
          firstName: user.firstName || "",
          lastName: user.lastName || "",
          email: user.email || "",
          mobile: user.mobile || "",
          address: user.address || "",
          gender: user.gender || "",
          dob: dobFormatted,
          bloodGroup: user.bloodGroup || "",
          height: user.height || "",
          weight: user.weight || "",
          bmi: user.bmi || ""
        });
        if (user?.profile_pic) await previewImageFile(user?.profile_pic);
      }
    } catch (err) {
      showToast("error", err?.response?.data?.message || "Failed to fetch user");
    }
  };

  if (!form) return <div className="profile-wrapper">Loading...</div>;

  const hasValue = (v) => v !== null && v !== undefined && v !== "";

  const goBack = () => navigate(-1);

  return (
    <div className="profile-wrapper-test">
      <div className="d-flex gap-3 mb-4">
        <button onClick={goBack} className="back-button">
          <FaArrowLeft style={{ marginRight: "5px", fontSize: "16px" }} />
          Back
        </button>
        <h5>{userId ? "View Details" : "Add Patient"}</h5>
      </div>

      <div className="profile-details">
        <div className="profile-details-grid">
          <div className="profile-left">
            <div className="profile-image-wrapper">
              {previewImage ? (
                <img src={previewImage} alt="Preview" className="preview-image" />
              ) : (
                <div className="profile-image-placeholder">👨‍⚕️</div>
              )}
            </div>
            <h2 className="profile-name">
              {form.firstName} {form.lastName}
            </h2>
          </div>

          {hasValue(form.email) && (
            <div>
              <label>Email Address</label>
              <p>{form.email}</p>
            </div>
          )}

          {hasValue(form.mobile) && (
            <div>
              <label>Phone Number</label>
              <p>{form.mobile}</p>
            </div>
          )}

          {hasValue(form.dob) && (
            <div>
              <label>Date Of Birth</label>
              <p>{form.dob}</p>
            </div>
          )}

          {hasValue(form.gender) && (
            <div>
              <label>Gender</label>
              <p>{form.gender}</p>
            </div>
          )}

          {hasValue(form.address) && (
            <div>
              <label>Address</label>
              <p>{form.address}</p>
            </div>
          )}

          {hasValue(form.bloodGroup) && (
            <div>
              <label>Blood Group</label>
              <p>{form.bloodGroup}</p>
            </div>
          )}

          {hasValue(form.height) && (
            <div>
              <label>Height</label>
              <p>{form.height}</p>
            </div>
          )}

          {hasValue(form.weight) && (
            <div>
              <label>Weight</label>
              <p>{form.weight}</p>
            </div>
          )}

          {hasValue(form.bmi) && (
            <div>
              <label>BMI</label>
              <p>{form.bmi}</p>
            </div>
          )}
        </div>

        {/* Sleep Management Section */}
        <div className="sleep-management-section">
          <h5>Sleep Management</h5>

          {/* Horizontal Tabs */}
          <div className="sleep-tabs-horizontal">
            {["Smart Watch", "Sleep Dairy", "AI Report","Hupnos Mask", "OSA Risk Analysis", "Mallampati"].map((tab) => (
              <button
                key={tab}
                className={`sleep-tab ${activeTab === tab ? "active" : ""}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="sleep-content">
            {activeTab === "Smart Watch" && (
              <div className="graph-card">
                <Spo2 patientId = {userId}/>
              </div>
            )}

            {activeTab === "Sleep Dairy" && (
              <div className="graph-card cpap-card">
                <SleepDiary patientId = {userId}/>
              </div>
            )}
            {activeTab === "AI Report" && (
              <div className="graph-card cpap-card">
               <AIReport  patientId = {userId}/>
              </div>
            )}
            {activeTab === "Hupnos Mask" && (
              <div className="graph-card cpap-card">
               <HupnosMask patientId = {userId}/>
              </div>
            )}
            {activeTab === "OSA Risk Analysis" && (
              <div className="graph-card cpap-card">
               <OSARisk patientId = {userId}/>
              </div>
            )}
            {activeTab === "Mallampati" && (
              <div className="graph-card cpap-card">
               <Mallampati patientId = {userId}/>
               </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
