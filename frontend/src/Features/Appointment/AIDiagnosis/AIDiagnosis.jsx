import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import Service from "../Services";
import showToast from "../../Common/Shared/Utils/ToastNotification";
import TruncateText from "../../Common/Shared/Components/TruncateText";
import ConfirmModal from "../../Common/Shared/Components/CustomePopup/ConfirmModal";
import FileControl from "../../Common/Shared/Components/FileControl/FileControl";

const AIDiagnosis = ({ appointmentId, appointmentStatus }) => {
  const userInfo = useSelector((state) => state?.auth?.user?.userData);
  const [diagnosisRecords, setDiagnosisRecords] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [pendingAction, setPendingAction] = useState({
    actionName: "",
    actionValue: null
  });

  const [formData, setFormData] = useState({
    audioFile: null,        // raw path (for backend)
    audioFileUrl: null,     // signed preview URL
    summary: "",
    transcriptedScript: ""
  });
  const [editId, setEditId] = useState(null);
  const [viewMode, setViewMode] = useState(false);

  useEffect(() => {
    if (appointmentId) {
      fetchDiagnosisData(appointmentId);
    }
  }, [appointmentId]);

  const fetchDiagnosisData = async (id) => {
    let reqData = { limit: 10, page: 1, appointmentId: id };
    try {
      const response = await Service.listAIDiagnosisAPI(reqData);
      if (response?.status === 200 && response?.data) {
        setDiagnosisRecords(response?.data?.result);
      }
    } catch (err) {
      showToast("error", err?.response?.message);
    }
  };

  const handleAddDiagnosis = () => {
    setFormData({ audioFile: null, summary: "", transcriptedScript: "" });
    setEditId(null);
    setViewMode(false);
    setShowModal(true);
  };

  const handleEditDiagnosis = (record) => {
    setFormData({
      audioFile: record?.audioFile || null,
      summary: record?.summary || "",
      transcriptedScript: record?.transcriptedScript || ""
    });
    setEditId(record?._id);
    setViewMode(false);
    setShowModal(true);
  };

  const handleViewDiagnosis = async (record) => {
    // const fileUrl = await FileControl.previewFile(record?.audioFile);
    // if(fileUrl){
      setFormData({
        audioFile: record?.audioFile || null,
        summary: record?.summary || "",
        transcriptedScript: record?.transcriptedScript || ""
      });
      setEditId(null);
      setViewMode(true);
      setShowModal(true);
    // }
  };

  const handleChange = async (e) => {
    if (viewMode) return;
    const { name, value, files } = e.target;
    if (name === "audioFile" && files?.[0]) {
      await uploadAudioFiles(files[0]);
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async () => {
    if (viewMode) return;
    try {
      let reqData = {};
      if (editId) {
        // Edit existing record
        reqData = {
          id: editId,
          summary: formData.summary,
          transcriptedScript: formData.transcriptedScript
        };
        const response = await Service.updateAIDiagnosisAPI(reqData);
        if (response?.status === 200) {
          showToast("success", response?.message || "Updated successfully");
          setShowModal(false);
          fetchDiagnosisData(appointmentId);
        }
      } else {
        reqData = {
          appointmentId,
          summary: formData.summary,
          transcriptedScript: formData.transcriptedScript
        };
        const response = await Service.addAIDiagnosisAPI(reqData);
        if (response?.status === 200) {
          showToast("success", response?.message || "Added successfully");
          setShowModal(false);
          fetchDiagnosisData(appointmentId);
        }
      }
    } catch (err) {
      showToast("error", err?.response?.message || "Something went wrong");
    }
  };
  const handleDeleteDiagnosis = (record) => {
    setPendingAction({ actionName: "delete", actionValue: record });
    setShowDeleteModal(true);
  };

  const handleConfirmAction = async (actionName, record) => {
    if (actionName === "delete" && record?._id) {
      try {
        let reqData = { diagnosisId: record?._id };
        const response = await Service.deleteAIDiagnosisAPI(reqData);
        if (response?.status === 200) {
          showToast("success", "Diagnosis deleted successfully");
          fetchDiagnosisData(appointmentId);
        }
      } catch (error) {
        showToast("error", "Failed to delete diagnosis");
      } finally {
        setShowDeleteModal(false);
        setPendingAction({ actionName: "", actionValue: null });
      }
    }
  };

  const uploadAudioFiles = async (file) => {
    let reqData = {
      userId: userInfo?._id,
      docType: "callAudioFile",
      files: file
    };
    const response = await FileControl.uploadFile(reqData); // raw path
    if (response) {
      await FileControl.previewFile(response); // signed URL
      setFormData((prev) => ({
        ...prev,
        audioFile: response     // raw path
      }));
    } else {
      showToast("error", "File upload failed");
    }
  };
  return (
    <>
      <h5 className="section-title mb-4">SOAP & Diagnosis Notes</h5>
      <div className="card diagnosis-records-card">
        <div className="card-body">
          {userInfo?.role !== "Admin" &&
            (appointmentStatus === "APPROVED" ||
              appointmentStatus === "COMPLETED") && (
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h5 className="section-title mb-0">Diagnosis Records</h5>
                <button className="btn custom-btn" onClick={handleAddDiagnosis}>
                  <i className="fas fa-plus me-2"></i> Add Diagnosis
                </button>
              </div>
            )}

          <div className="table-responsive">
            <table className="table diagnosis-table">
              <thead>
                <tr>
                  <th>DATE</th>
                  <th>SUMMARY</th>
                  <th>TRANSCRIPTION</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {diagnosisRecords.length > 0 ? (
                  diagnosisRecords.map((record, index) => (
                    <tr key={index}>
                      <td>
                        {new Date(record?.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <TruncateText text={record?.summary} limit={20} />
                      </td>
                      <td>
                        <TruncateText
                          text={record?.transcriptedScript}
                          limit={20}
                        />
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleViewDiagnosis(record)}
                          >
                            <i className="fas fa-eye"></i>
                          </button>
                          {userInfo?.role !== "Admin" &&
                            appointmentStatus !== "CANCELLED" && (
                              <>
                                <button
                                  className="btn btn-sm btn-outline-warning mx-1"
                                  onClick={() => handleEditDiagnosis(record)}
                                >
                                  <i className="fas fa-edit"></i>
                                </button>
                                <button
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => handleDeleteDiagnosis(record)}
                                >
                                  <i className="fas fa-trash"></i>
                                </button>
                              </>
                            )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="text-center">
                      No diagnosis records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal */}
      {/* Modal */}
{/* Modal */}
{showModal && (
  <div className="modal fade show d-block" tabIndex="-1">
    <div className="modal-dialog modal-lg">
      <div className="modal-content">
        <div className="modal-header">
          <h5 className="modal-title">
            {viewMode ? "View Diagnosis" : editId ? "Edit Diagnosis" : "Add Diagnosis"}
          </h5>
          <button
            type="button"
            className="btn-close"
            onClick={() => setShowModal(false)}
          ></button>
        </div>
        <div className="modal-body">
          <div className="mb-3">
            <label className="form-label">Summary</label>
            <textarea
              className="form-control"
              name="summary"
              value={formData.summary}
              onChange={handleChange}
              disabled={viewMode}
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Transcription Script</label>
            <textarea
              className="form-control"
              name="transcriptedScript"
              value={formData.transcriptedScript}
              onChange={handleChange}
              disabled={viewMode}
            />
          </div>
          {/* Show audio only in view mode */}
          {formData.audioFile && viewMode && (
            <audio controls src={formData.audioFile}></audio>
          )}
        </div>
        <div className="modal-footer">
          <button
            className="btn cancel-btn"
            onClick={() => setShowModal(false)}
          >
            {viewMode ? "Close" : "Cancel"}
          </button>
          {!viewMode && (
            <button className="btn save-btn" onClick={handleSubmit}>
              {editId ? "Save" : "Submit"}
            </button>
          )}
        </div>
      </div>
    </div>
  </div>
)}


      </div>

      <ConfirmModal
        show={showDeleteModal}
        message={`Are you sure you want to delete this Diagnosis?`}
        onClose={() => {
          setShowDeleteModal(false);
          setPendingAction({ actionName: "", actionValue: null });
        }}
        onConfirm={() =>
          handleConfirmAction(
            pendingAction.actionName,
            pendingAction.actionValue
          )
        }
      />
    </>
  );
};

export default AIDiagnosis;
