import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import "./Communication.css";
import Service from "../Service/Services";
import showToast from "../../Common/Shared/Utils/ToastNotification";

export default function NoteComponent({ onClose, callId, appointment_id }) {
  const navigate = useNavigate();
  const [summary, setSummary] = useState("");
  const [transcription, setTranscription] = useState("");
  const [recordingUrl, setRecordingUrl] = useState("");

  // Fetch AI summary + transcription when popup opens
  useEffect(() => {
    const fetchAITranscription = async () => {
      let reqData = {
        appointmentId: appointment_id,
        callId: callId
      };
      try {
        const response = await Service.getAITranscription(reqData);
        if (response?.data) {
          setSummary(response?.data?.summary || "");
          setTranscription(response?.data?.transcription || "");
          setRecordingUrl(response?.data?.recordingUrl || ""); // <-- add this
        }
      } catch (err) {
        // showToast(
        //   "error",
        //   err?.response?.data?.message || "Something went wrong while fetching AI transcription"
        // );
      }
    };
    // run only if both callId & appointment_id are valid
    if (callId && appointment_id) {
      fetchAITranscription();
    }
  }, [appointment_id, callId]);

  const handleSave = async () => {
    let reqData ={
      appointmentId:appointment_id,
      summary,
      transcriptedScript:transcription,
      audioFile:recordingUrl
    };
    try {
      const response = await Service.addAIDiagnosisAPI(reqData);
      showToast("success", response?.message || "Note saved successfully!");
      onClose();
      navigate(`/appointment`);
    } catch (err) {
      showToast(
        "error",
        err?.response?.data?.message || "Something went wrong"
      );
    }
  };

  const handleClose = () => {
    onClose();
    navigate(`/appointment`);
  };

  return (
    <div className="note-overlay">
      <div className="note-popup">
        <h3>Call Summary</h3>

        {/* Summary Textarea */}
        <textarea
          placeholder="Write summary here..."
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          className="note-textarea"
        />

        {/* Transcription Textarea */}
        <textarea
          placeholder="Write transcription here..."
          value={transcription}
          onChange={(e) => setTranscription(e.target.value)}
          className="note-textarea"
        />

        <div className="note-actions">
          <button onClick={handleSave} className="save-btn">
            Save
          </button>
          <button onClick={handleClose} className="cancel-btn">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
