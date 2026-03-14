import React, { useEffect, useState } from "react";
import "./OSARisk.css";
import Service from "../../../Services";
import FileControl from "../../../../../Common/Shared/Components/FileControl/FileControl";

const OSARisk = ({ patientId, statDate }) => {
  const today = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [noData, setNoData] = useState(false);

  // API-based states
  const [recommendation, setRecommendation] = useState("");
  const [riskLevel, setRiskLevel] = useState("Low");
  const [structuralScore, setStructuralScore] = useState(0);
  const [questionnaireScore, setQuestionnaireScore] = useState(0);
  const [leftImg, setLeftImg] = useState(null);
  const [rightImg, setRightImg] = useState(null);
  const [upImg, setUpImg] = useState(null);
  const [frontImg, setFrontImg] = useState(null);

  const structuralTotal = 24;
  const questionnaireTotal = 20;

  const riskColors = {
    Low: "#4bb543",
    Moderate: "#f4a100",
    High: "#d9534f"
  };

  const structuralPercent = (structuralScore / structuralTotal) * 100;
  const questionnairePercent = (questionnaireScore / questionnaireTotal) * 100;

  useEffect(() => {
    if (!patientId) return;
    const dateToUse = statDate || selectedDate;
    fetchRiskData(patientId, dateToUse);
  }, [patientId, statDate, selectedDate]);

  const fetchRiskData = async (id, date) => {
    try {
      const reqData = { userId: id, onDate: date };
      const response = await Service.osaRiskreport(reqData);

      const d = response?.data;
      //  If API returns nothing → show no data
      if (!d || !d?.analyzed_JSON) {
        setNoData(true);
        // Reset values
        setRecommendation("");
        setRiskLevel("Low");
        setStructuralScore(0);
        setQuestionnaireScore(0);
        // Preview images (if available)

        return;
      }

      // Data exists
      setNoData(false);

      setRecommendation(d?.analyzed_JSON?.message || "-");

      const riskText = d?.analyzed_JSON?.risk_satisfaction?.replace(
        " Risk",
        ""
      );
      setRiskLevel(riskText || "Low");

      setStructuralScore(d?.analyzed_JSON?.structural_score || 0);
      setQuestionnaireScore(d?.questionnaireScore || 0);
       if (d?.leftImage) {
          const url = await recordingUrl(d?.leftImage);
          setLeftImg(url);
        }

        if (d?.rightImage) {
          const url = await recordingUrl(d?.rightImage);
          setRightImg(url);
        }

        if (d?.upImage) {
          const url = await recordingUrl(d?.upImage);
          setUpImg(url);
        }

        if (d?.frontImage) {
          const url = await recordingUrl(d?.frontImage);
          setFrontImg(url);
        }
    } catch (err) {
      setNoData(true);
    }
  };
  const recordingUrl = async (file) => {
    const filePath = await FileControl.previewFile(file);
    return filePath; //  signed URL
  };
  return (
    <>
      {/* DATE FILTER */}
      <div className="spo2-header">
        <h3 className="spo2-title">OSA Risk Report</h3>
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

      {/* ❗ SHOW NO DATA MESSAGE */}
      {noData ? (
        <div className="no-data-box">
          <p>No OSA Risk data available for the selected date.</p>
        </div>
      ) : (
        <div className="osa-container">
          {/* CLINICAL RECOMMENDATION */}
          <div className="osa-card">
            <h4 className="osa-title">RECOMMENDATION</h4>
            <p className="osa-main">{recommendation}</p>
          </div>

          {/* RISK ASSESSMENT */}
          <div className="osa-card">
            <h4 className="osa-title">RISK ASSESSMENT</h4>

            <div
              className="risk-badge"
              style={{
                background: `${riskColors[riskLevel]}20`,
                color: riskColors[riskLevel]
              }}
            >
              <span
                className="risk-dot"
                style={{ background: riskColors[riskLevel] }}
              ></span>

              <strong>{riskLevel} Risk</strong>
            </div>

            <span className="osa-sub">Based on combined scoring factors</span>
          </div>

          {/* ASSESSMENT SCORES */}
          <div className="osa-scores-card">
            <h4 className="osa-title">ASSESSMENT SCORES</h4>

            <div className="score-row row">

              {/* Questionnaire Score */}
              <div className="score-box col-xl-8">
                {(leftImg || rightImg || upImg || frontImg) && (
                <div className="osa-card">
                  <h4 className="osa-title">CAPTURED VIEWS</h4>

                  <div className="osa-image-grid">
                    {leftImg && (
                      <div className="osa-image-box">
                        <img src={leftImg} alt="Left View" />
                        <span>Left</span>
                      </div>
                    )}

                    {rightImg && (
                      <div className="osa-image-box">
                        <img src={rightImg} alt="Right View" />
                        <span>Right</span>
                      </div>
                    )}

                    {upImg && (
                      <div className="osa-image-box">
                        <img src={upImg} alt="Up View" />
                        <span>Up</span>
                      </div>
                    )}

                    {frontImg && (
                      <div className="osa-image-box">
                        <img src={frontImg} alt="Front View" />
                        <span>Front</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
              </div>
              {/* Structural Score */}
              <div className="score-box col-xl-4 d-flex align-items-center">
                <div className="osa-blk">
                  <div className="osa-score-circle">
                    <div
                      className="progress"
                      style={{
                        background: `conic-gradient(#ff9f1c ${structuralPercent * 3.6}deg, #e6e6e6 0deg)`
                      }}
                    >
                      <div className="inner-osa-score-circle">
                        <h3>{structuralScore}</h3>
                        <span> / {structuralTotal}</span>
                      </div>
                    </div>
                  </div>
                  <p className="score-title">Structural Score</p>
                  <span className="score-sub px-2">
                    Anatomical and physical assessment indicators
                  </span>
                </div>
                 <div className="osa-blk">
                    <div className="osa-score-circle">
                      <div
                        className="progress"
                        style={{
                          background: `conic-gradient(#168f80 ${questionnairePercent * 3.6}deg, #e6e6e6 0deg)`
                        }}
                      >
                        <div className="inner-osa-score-circle">
                          <h3>{questionnaireScore}</h3>
                          <span> / {questionnaireTotal}</span>
                        </div>
                      </div>
                    </div>
                    <p className="score-title">Questionnaire Score</p>
                    <span className="score-sub px-2">
                      Self-reported symptoms and sleep quality
                    </span>
                </div>
              </div>
            </div>
          </div>
            {/*Questionnaire */}
          {/* <div className="osa-scores-card">
            <h4 className="osa-title">Questionnaire</h4>
          </div> */}
        </div>
      )}
    </>
  );
};

export default OSARisk;
