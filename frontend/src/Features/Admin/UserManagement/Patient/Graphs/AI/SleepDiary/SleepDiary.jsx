import React, { useState, useEffect } from "react";
import "./SleepDiary.css";
import Service from "../../../../Services";
const getCurrentWeek = () => {
  const now = new Date();
  const year = now.getFullYear();
  const oneJan = new Date(year, 0, 1);
  const numberOfDays = Math.floor((now - oneJan) / 86400000);
  const week = Math.ceil((now.getDay() + 1 + numberOfDays) / 7);
  return `${year}-W${week}`;
};

const getCurrentMonth = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
};

const today = new Date().toISOString().split("T")[0];
const maxWeek = getCurrentWeek();
const maxMonth = getCurrentMonth();
const SleepDiary = ({ patientId }) => {
  const [activeTab, setActiveTab] = useState("Week");
  const [selectedWeek, setSelectedWeek] = useState(getCurrentWeek());
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]);
  const [records, setRecords] = useState([]); // <-- API List
  const [selectedRecord, setSelectedRecord] = useState(null);

  useEffect(() => {
    if (patientId) {
      fetchListing(patientId);
    }
  }, [patientId, activeTab, selectedDate, selectedWeek, selectedMonth]);

  const fetchListing = async (id) => {
    try {
      let reqData = { patientId: id };

      if (activeTab === "Week") {
        reqData.week = selectedWeek; // 2025-W46
      }
      else if (activeTab === "Month") {
        reqData.month = selectedMonth; // 2025-11
      }
      else {
        reqData.onDate = selectedDate; // e.g., 2025-11-14
      }
      const response = await Service.listSleepDiary(reqData);

      const list = response?.data?.data || [];
      setRecords(list); // <-- SET API DATA
    } catch (error) {
      setRecords([]);
    }
  };

  return (
    <div className={`sleep-diary-container ${records.length === 0 ? "empty" : ""}`}>
      {/* Tabs */}
      <div className="diary-header">

      {/* Tab Buttons */}
      <div className="tab-buttons">
        {["Week", "Month", "Date"].map((tab) => (
          <button
            key={tab}
            className={`tab-btn ${activeTab === tab ? "active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Dynamic Input Filter */}
      <div className="diary-date-filter">
        {activeTab === "Week" && (
          <input
            type="week"
            value={selectedWeek}
            max={maxWeek}
            onChange={(e) => setSelectedWeek(e.target.value)}
          />
        )}

        {activeTab === "Month" && (
          <input
            type="month"
            value={selectedMonth}
            max={maxMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          />
        )}

        {activeTab === "Date" && (
          <input
            type="date"
            value={selectedDate}
            max={today}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        )}
        </div>
      </div>
      {/* List */}
      <h3 className="records-title">List of Records</h3>

      <div className="records-list">
        {records.length === 0 && <p>No records found for this date.</p>}

        {records.map((record) => (
          <div
            key={record._id}
            className="record-card"
            onClick={() => setSelectedRecord(record)}
          >
            <div>
              <p className="record-date">
                {new Date(record.onDate).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric"
                })}
              </p>
              <p className="record-duration">
                Duration: {record.duration || "-"}
              </p>
            </div>
            <span className="open-icon">↗</span>
          </div>
        ))}
      </div>

      {/* Modal */}
      {selectedRecord && (
        <div className="modal-overlay" onClick={() => setSelectedRecord(null)}>
          <div className="modal-content sleep-modal" onClick={(e) => e.stopPropagation()}>

            {/* Title */}
            <h2 className="modal-title">Sleep Notes</h2>
            <p className="modal-subtitle">
              {new Date(selectedRecord.onDate).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "long",
                year: "numeric"
              })}
            </p>

            {/* Pre Assessment */}
            <div className="assessment-card">
              <h3 className="section-title">
                <span className="icon">🌙</span> Pre Assessment
              </h3>

              <div className="assessment-scroll">
                {selectedRecord.preAssessments?.map((q) => (
                  <div key={q._id} className="qa-block">
                    <label className="q-label">{q.question}</label>
                    <input type="text" disabled value={q.answer} className="q-answer" />
                  </div>
                ))}
              </div>
            </div>

            {/* Post Assessment */}
            <div className="assessment-card">
              <h3 className="section-title">
                <span className="icon">✨</span> Post Assessment
              </h3>

              <div className="assessment-scroll">
                {selectedRecord.postAssessments?.map((q) => (
                  <div key={q._id} className="qa-block">
                    <label className="q-label">{q.question}</label>
                    <input type="text" disabled value={q.answer} className="q-answer" />
                  </div>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div className="assessment-card">
              <h3 className="section-title">Additional Notes</h3>
              <textarea
                className="notes-area"
                defaultValue={selectedRecord.notes}
                placeholder="Additional notes..."
                disabled
              />
            </div>

            {/* Sleep Report */}
            <div className="report-card">
              <h3 className="report-title">📈 Sleep Report</h3>

              <div className="report-grid">

                <div className="report-item">
                  <span className="label">🕒 Sleep Time</span>
                  <span className="value">{selectedRecord.startTime}</span>
                </div>

                <div className="report-item">
                  <span className="label">🌤 Wake Time</span>
                  <span className="value">{selectedRecord.wakeUpTime}</span>
                </div>

                <div className="report-item">
                  <span className="label">⏳ Duration</span>
                  <span className="value">{selectedRecord.duration}</span>
                </div>

                <div className="report-item">
                  <span className="label">📉 Awake Count</span>
                  <span className="value">0</span>
                </div>

              </div>
            </div>

            <button className="close-btn" onClick={() => setSelectedRecord(null)}>
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default SleepDiary;
