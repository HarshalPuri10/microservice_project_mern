import React, { useEffect, useState } from "react";
import "./SleepReport.css";
import { Form, Row, Col, Card } from "react-bootstrap";
import { Moon, Sun, Clock4, Activity } from "lucide-react";
import Service from "../Admin/UserManagement/Services";
import showToast from "../Common/Shared/Utils/ToastNotification";
import AIReport from "../Admin/UserManagement/Patient/Graphs/AI/AIReport/AIReport";
import Spo2 from "../Admin/UserManagement/Patient/Graphs/Watch/Spo2";
import { useSelector } from 'react-redux';
import HupnosMask from "../Admin/UserManagement/Patient/Graphs/Mask/HupnosMask";
import OSARisk from "../Admin/UserManagement/Patient/Graphs/OSA/OSARisk";
import Mallampati from "../Admin/UserManagement/Patient/Graphs/Mallampati/Mallampati";
import SleepDiary from "../Admin/UserManagement/Patient/Graphs/AI/SleepDiary/SleepDiary";

const SleepReport = () => {
  const userInfo = useSelector((state) => state?.auth?.user?.userData);
  const today = new Date().toISOString().split("T")[0];
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState("");
  const [selectedDate, setSelectedDate] = useState(today);
  const [searchText] = useState("");
  const [open, setOpen] = useState(false);
  const [filterText, setFilterText] = useState("");
  const [diaryData, setDiaryData] = useState(null);
  const [activeTab, setActiveTab] = useState("ai");
  const patientListing = async () => {
    try {
      const reqData = {
        limit: 0,
        page: 1,
        searchText,
        role: "Patient"
      };
      let response;
      if(userInfo?.role === 'Provider'){
          response = await Service.getListproviderPatient(reqData);
      }else{
          response = await Service.getListProviders(reqData);
      }
      if (response?.status === 200) {
        setPatients(response?.data?.result || []);
      }
    } catch (err) {
      showToast("error", err?.response?.message || "Failed to fetch users");
    }
  };

  useEffect(() => {
    patientListing();
  }, []);


  const showMessage = !selectedPatient || !selectedDate;
  const displayCount = async () => {
    try {
      const reqData = {
        patientId: selectedPatient, onDate: selectedDate
      };
      const response = await Service.snoreAnalyze(reqData);
      if (response?.status === 200) {
        setDiaryData(response?.data || null);
      }else{
        setDiaryData(null);
      }
    } catch (err) {
      showToast("error", err?.response?.message || "Failed to fetch users");
    }
  };

  useEffect(() => {
    if(selectedPatient &&  selectedDate){
      displayCount();
    }
  }, [selectedPatient, selectedDate]);

  const sleepTime = diaryData?.startTime || "--";
  const wakeUpTime = diaryData?.wakeUpTime || "--";
  const totalTime = diaryData?.duration || "--";
  const awakeCount = diaryData?.wakeUpCount || "0";
  const sleepScore = diaryData?.sleepScore || "0";

  return (
    <div className="sleep-report-container p-4">
      {/* Filters */}
      <Row className="mb-4 g-3">
        <Col md={6}>
          <div className="custom-search-dropdown">
            <div
              className="dropdown-display-box filter-input"
              onClick={() => setOpen(!open)}
            >
              {selectedPatient
                ? patients.find((p) => p._id === selectedPatient)?.fullName
                : "Select Patient"}
            </div>

            {open && (
              <div className="dropdown-menu-box">
                {/* Search inside dropdown */}
                <input
                  type="text"
                  className="dropdown-search-input"
                  placeholder="Search patient..."
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value.toLowerCase())}
                />

                <div className="dropdown-options-list">
                  {patients
                    .filter(
                      (p) =>
                        p.fullName.toLowerCase().includes(filterText) ||
                        p.email.toLowerCase().includes(filterText)
                    )
                    .map((p) => (
                      <div
                        key={p._id}
                        className="dropdown-option"
                        onClick={() => {
                          setSelectedPatient(p._id);
                          setOpen(false);
                        }}
                      >
                        {p.fullName} ({p.email})
                      </div>
                    ))}

                  {patients.filter(
                    (p) =>
                      p.fullName.toLowerCase().includes(filterText) ||
                      p.email.toLowerCase().includes(filterText)
                  ).length === 0 && (
                    <div className="dropdown-no-result">No results found</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </Col>

        <Col md={6}>
          <Form.Control
            type="date"
            className="filter-input"
            value={selectedDate}
            max={today}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </Col>
      </Row>
        <div className="sleep-report-tab-buttons d-flex gap-3 mb-5">
          {[
            { key: "ai", label: "AI Sleep Report" },
            { key: "sleepDiary", label: "Sleep Diary" },
            { key: "smartwatch", label: "Smart Watch" },
            { key: "hupnos", label: "Hupnos Mask" },
            { key: "osaRisk", label: "OSA Risk Analysis" },
            { key: "mallampati", label: "Mallampati" }
          ].map((tab) => (
            <button
              key={tab.key}
              className={`sleep-report-tab-btn ${activeTab === tab.key ? "active" : ""}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

      {showMessage ? (
        <div className="text-center py-5 fw-bold text-muted fs-5">
          Please select a patient and date to view their sleep analysis report
        </div>
      ) : (
        <>
        {activeTab === "ai" && (
          <>
        {diaryData && (
        <Row className="g-4 align-items-stretch">
          {Number(sleepScore) > 0 && (
          <Col md={4}>
            <Card className="score-card">
              <Card.Body>
                <h5 className="text-center fw-bold">Sleep Score</h5>
                <div className="sleep-score-ring">
                  <svg className="progress-ring" width="150" height="150">
                    {/* Gradient Definition */}
                    <defs>
                      <linearGradient id="sleepGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#6A5BFF" />
                        <stop offset="50%" stopColor="#7C4DFF" />
                        <stop offset="100%" stopColor="#4AC6FF" />
                      </linearGradient>
                    </defs>
                    {/* Background Gray Circle */}
                    <circle
                      className="progress-ring-bg"
                      cx="75"
                      cy="75"
                      r="60"
                    />
                    {/* Foreground Gradient Circle */}
                    <circle
                      className="progress-ring-circle"
                      cx="75"
                      cy="75"
                      r="60"
                      stroke="url(#sleepGradient)"
                      style={{
                        strokeDashoffset: `calc(377 - (377 * ${sleepScore}) / 100)`
                      }}
                    />
                  </svg>
                  <div className="score-text">{sleepScore}</div>
                </div>
              </Card.Body>
            </Card>
          </Col>)}

          {diaryData && (
            <Col md={8}>
              <Card className="stats-card p-3">
                <Row className="gy-4">

                  {/* Sleep Time */}
                  {diaryData?.startTime && (
                    <Col md={6}>
                      <div className="stat-box d-flex align-items-center gap-3">
                        <div className="icon-circle gradient-purple">
                          <Moon size={22} color="#fff" />
                        </div>
                        <div>
                          <span className="stat-title">Sleep Time</span>
                          <h5 className="stat-value">{sleepTime}</h5>
                        </div>
                      </div>
                    </Col>
                  )}

                  {/* Wake Up Time */}
                  {diaryData?.wakeUpTime && (
                    <Col md={6}>
                      <div className="stat-box d-flex align-items-center gap-3">
                        <div className="icon-circle gradient-blue">
                          <Sun size={22} color="#fff" />
                        </div>
                        <div>
                          <span className="stat-title">Wake Up Time</span>
                          <h5 className="stat-value">{wakeUpTime}</h5>
                        </div>
                      </div>
                    </Col>
                  )}

                  {/* Total Duration */}
                  {diaryData?.duration && (
                    <Col md={6}>
                      <div className="stat-box d-flex align-items-center gap-3">
                        <div className="icon-circle gradient-green">
                          <Clock4 size={22} color="#fff" />
                        </div>
                        <div>
                          <span className="stat-title">Total Time</span>
                          <h5 className="stat-value">{totalTime}</h5>
                        </div>
                      </div>
                    </Col>
                  )}

                  {/* Awake Count */}
                  {diaryData?.wakeUpCount && (
                    <Col md={6}>
                      <div className="stat-box d-flex align-items-center gap-3">
                        <div className="icon-circle gradient-pink">
                          <Activity size={22} color="#fff" />
                        </div>
                        <div>
                          <span className="stat-title">Awake Count</span>
                          <h5 className="stat-value">{awakeCount}</h5>
                        </div>
                      </div>
                    </Col>
                  )}

                </Row>
              </Card>
            </Col>
          )}

        </Row>)}
        <Row className="mt-4">
            <AIReport patientId={selectedPatient} statDate={selectedDate}/>
        </Row>
        </>
        )}
        {activeTab === "sleepDiary" && (
        <Row className="mt-4">
            <SleepDiary patientId={selectedPatient} statDate={selectedDate}/>
        </Row>
        )}
        {activeTab === "smartwatch" && (
        <Row className="mt-4">
            <Spo2 patientId={selectedPatient} statDate={selectedDate}/>
        </Row>)}
          {activeTab === "hupnos" && (
        <Row className="mt-4">
            <HupnosMask patientId={selectedPatient} statDate={selectedDate}/>
        </Row>)}
          {activeTab === "osaRisk" && (
        <Row className="mt-4">
            <OSARisk patientId={selectedPatient} statDate={selectedDate}/>
        </Row>)}
          {activeTab === "mallampati" && (
        <Row className="mt-4">
            <Mallampati patientId={selectedPatient} statDate={selectedDate}/>
        </Row>)}
       </>
      )}
    </div>
  );
};

export default SleepReport;
