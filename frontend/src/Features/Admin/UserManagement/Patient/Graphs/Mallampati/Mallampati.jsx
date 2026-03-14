import React, { useEffect, useState } from "react";
import "./Mallampati.css";
import Service from "../../../Services";
import FileControl from "../../../../../Common/Shared/Components/FileControl/FileControl";

const Mallampati = ({ patientId, statDate }) => {
  const today = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [noData, setNoData] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);
  const [report, setReport] = useState(null);

  useEffect(() => {
    if (!patientId) return;
    const dateToUse = statDate || selectedDate;
    fetchGraphData(patientId, dateToUse);
  }, [patientId, statDate, selectedDate]);

  const fetchGraphData = async (id, date) => {
    try {
      const reqData = { userId: id, onDate: date };
      const response = await Service.mallampatiReport(reqData);
      const d = response?.data;
      if (!d || !d?.analyzed_JSON) {
        setNoData(true);
        return;
      }
      recordingUrl(d?.analyzed_JSON?.image);
      setReport(d?.analyzed_JSON);
      setNoData(false);
    } catch (error) {
      setNoData(true);
    }
  };
  const recordingUrl = async (file) => {
    if(file[0]){
     const filePath = await FileControl.previewFile(file[0]);
    if (filePath) setImageUrl(filePath);
    }else{
      const filePath = await FileControl.previewFile(file);
      if (filePath) setImageUrl(filePath);
    }
  };

    // Roman numeral mapping
    const romanClassMap = {
    1: "I",
    2: "II",
    3: "III",
    4: "IV"
    };
    // Visible structures mapping (based on risk score)
    const visibleStructureMap = {
    0: "Soft palate, uvula, pillars visible",
    1: "Soft palate, uvula partly visible",
    2: "Soft palate only visible",
    3: "Only hard palate visible"
    };

  const riskLevel =
    report?.mallampati_risk_score === 0
      ? "Low"
      : report?.mallampati_risk_score === 1
      ? "Moderate"
      : "High";
    const riskColorMap = {
    0: "#f5a623", // Orange
    1: "#2ecc71", // Green
    2: "#f4d73b", // Yellow
    3: "#d9534f"  // Red
  };

const currentRiskColor =
  riskColorMap[report?.mallampati_risk_score] || "#2ecc71";

  return (
    <>
      {/* HEADER */}
      <div className="spo2-header">
        <h3 className="spo2-title">Mallampati Report</h3>

        {!statDate && (
          <div className="spo2-date-filter">
            <label>Date:</label>
            <input
              type="date"
              value={selectedDate}
              max={today}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
        )}
      </div>

      {noData ? (
        <div className="no-data-box">
          <p>No data available for the selected date.</p>
        </div>
      ) : (
        report && (
          <div className="mallampati-wrapper">
            {/* LEFT MAIN CARD */}
            <div className="card main-card">
              <div className="main-header">
                <div>
                 <h1 className="class-title">
                    Class {romanClassMap[report.mallampati_class]}
                </h1>
                </div>
              </div>

              <div className="info-row">
                <div className="info-box">
                  <p className="info-label">Visibility</p>
                  <p className="info-value">
                    {report.mallampati_class <= 2 ? "Partial" : "Poor"}
                  </p>
                </div>

                <div className="info-box">
                  <p className="info-label">Risk Level</p>
                  <p
                    className="info-value ma-risk-dot"
                    style={{ "--dot-color": currentRiskColor }}
                  >
                     <strong>Score: {report.mallampati_risk_score}</strong>
                  </p>
                  <p className="muted-text">
                  {riskLevel} airway management consideration
                </p>
                </div>
              </div>

              <div className="structure-box">
                <p className="info-label">Visible Structures</p>
               <p className="info-value">
                    {visibleStructureMap[report.mallampati_risk_score]}
                </p>
              </div>
            </div>

            {/* RIGHT SIDE */}
            <div className="side-column">

              <div className="card side-card">
                <p className="ma-card-title">Detection Metrics</p>

                <div className="metric-row">
                  <span>Class</span>
                  <strong>{report.mallampati_class} / 4</strong>
                </div>

                <div className="metric-row">
                  <span>Risk Score</span>
                  <strong>{report.mallampati_risk_score} / 3</strong>
                </div>
              </div>
              <div className="card side-card">
                <div className="metric-row">
                 <p className="ma-card-title">Mouth Image</p>
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt="Mallampati Mouth"
                      className="mallampati-image"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  ) : (
                    <span className="muted-text">Not available</span>
                  )}
                </div>
              </div>
            </div>

            {/* BOTTOM */}
            <div className="card recommendation-card">
              <p className="card-title">Clinical Recommendation</p>
              <p className="recommendation-text">
                {report.message}
              </p>
            </div>
          </div>
        )
      )}
   </>
  );
};

export default Mallampati;
