import React, { useState, useEffect } from "react";
import { Edit, Trash2 } from "react-feather";
import ReuseableTable from "../../Common/Shared/Components/Table/ReuseableTable";
import ConfirmModal from "../../Common/Shared/Components/CustomePopup/ConfirmModal";
import showToast from "../../Common/Shared/Utils/ToastNotification";
import Service from "./Service";
import Select from "react-select";
import "./AudioLibrary.css";
import FileControl from "../../Common/Shared/Components/FileControl/FileControl";
import { useSelector } from 'react-redux';

const AudioLibrary = () => {
  const userInfo = useSelector((state) => state?.auth?.user?.userData);
  // States
  const [data, setData] = useState([]);
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [searchText, setSearchText] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [pendingAction, setPendingAction] = useState({
    actionName: "",
    actionValue: null
  });
  const [showAudioLibModal, setShowAudioLibModal] = useState(false);
  const [audioLibForm, setAudioLibForm] = useState({
    id: "",
    categoryId: "",
    subCategoryId: "",
    accessType: "FREE",
    audioName: "",
    iconImage: "",
    audioFile: ""
  });
  const [isEditMode, setIsEditMode] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [subCategoryFilter, setSubCategoryFilter] = useState("");
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [iconPreview, setIconPreview] = useState("");
  const [audioPreview, setAudioPreview] = useState("");
  // Prepare options
  const categoryOptions = [
    { value: "", label: "All Categories" },
    ...categories.map((cat) => ({
      value: cat._id,
      label: cat.categoryName
    }))
  ];

  const listingSubCategoryOptions = [
    { value: "", label: "All Sub Categories" },
    ...subCategories.map((sub) => ({
      value: sub._id,
      label: sub.subCategoryName
    }))
  ];

  const formSubCategoryOptions = [
    { value: "", label: "Select Sub Category" },
    ...subCategories.map((sub) => ({
      value: sub._id,
      label: sub.subCategoryName
    }))
  ];

  // Handle dropdown changes
  const handleDropdownChange1 = (value) => {
    setCategoryFilter(value);
    setSubCategoryFilter("");
    setPage(1);
  };

  const handleDropdownChange2 = (value) => {
    setSubCategoryFilter(value);
    setPage(1);
  };

  // Fetch categories
  useEffect(() => {
    fetchAllCategories();
  }, []);

  const fetchAllCategories = async () => {
    try {
      const reqData = { limit: 0, page: 1 };
      const response = await Service.getListCategory(reqData);
      if (response.status === 200) {
        setCategories(response.data.result);
      }
    } catch (err) {
      showToast("error", err?.message || "Failed to load categories");
    }
  };

  // Generalized fetch for subcategories
  const fetchSubCategories = async (categoryId, callback) => {
    try {
      if (!categoryId) {
        callback([]);
        return;
      }
      const reqData = { limit: 0, page: 1, categoryId };
      const response = await Service.getListSubCategory(reqData);
      if (response.status === 200) {
        callback(response.data.result);
      }
    } catch (err) {
      showToast("error", err?.message || "Failed to load subcategories");
    }
  };

  // Load subcategories for listing filter
  useEffect(() => {
    fetchSubCategories(categoryFilter, setSubCategories);
  }, [categoryFilter]);

  // Load subcategories for form modal
  useEffect(() => {
    fetchSubCategories(audioLibForm.categoryId, setSubCategories);
  }, [audioLibForm.categoryId]);

  // Columns definition
  const columns = [
    { key: "audioName", label: "Audio" },
    { key: "categoryName", label: "Category" },
    { key: "subCategoryName", label: "Sub-Category" },
    {
      key: "iconImage",
      label: "Icon",
      render: (row) => (
        <div className="icon-image-class">
          <img
            src={row?.iconImageUrl ? row?.iconImageUrl : "/placeholder.png"}
            alt="Image"
            className="iconImage"
          />
        </div>
      )
    },
    // {
    //   key: "audioFile",
    //   label: "File",
    //   render: (row) => (
    //     <audio controls style={{ width: "150px" }}>
    //       <source src={row?.audioFileUrl} type="audio/mpeg" />
    //     </audio>
    //   )
    // },
    {
      key: "accessType",
      label: "UsedAs",
      render: (row) => {
        const baseStyle = {
          display: "inline-block",
          padding: "6px 10px",
          borderRadius: "999px",
          fontWeight: 600,
          fontSize: "0.78rem",
          textTransform: "capitalize"
        };
        const styles = {
          FREE: {
            ...baseStyle,
            background: "#e1e8f3",
            color: "#0d6efd",
            border: "1px solid rgba(15, 157, 88, 0.12)"
          },
          PAID: {
            ...baseStyle,
            background: "#fff4e5",
            color: "#ff9900",
            border: "1px solid rgba(255, 153, 0, 0.3)"
          }
        };
        const style = row?.accessType === "PAID" ? styles.PAID : styles.FREE;
        return <span style={style}>{row?.accessType}</span>;
      }
    },
    {
      key: "isActivated",
      label: "Status",
      render: (row) => (
        <button
          className={`btn btn-sm ${row?.isActivated ? "btn-success" : "btn-secondary"}`}
          onClick={() => {
            setSelectedRow(row);
            setPendingAction({
              actionName: "isActivated",
              actionValue: !row?.isActivated
            });
            setShowDeleteModal(true);
          }}
        >
          {row?.isActivated ? "Active" : "Inactive"}
        </button>
      )
    }
  ];

  // Actions
  const actions = [
    {
      label: "Edit",
      icon: <Edit size={14} />,
      onClick: (row) => {
        setAudioLibForm({
          id: row?._id,
          categoryId: row?.categoryId,
          subCategoryId: row?.subCategoryId,
          accessType: row?.accessType,
          audioName: row?.audioName,
          iconImage: row?.iconImage,
          audioFile: row?.audioFile
        });
        setIsEditMode(true);
        setShowAudioLibModal(true);
      }
    },
    {
      label: "Delete",
      icon: <Trash2 size={14} />,
      btnClass: "btn-outline-danger",
      onClick: (row) => {
        setSelectedRow(row);
        setPendingAction({ actionName: "isDeleted", actionValue: true });
        setShowDeleteModal(true);
      }
    }
  ];

  // Top button
  const topButtons = [
    {
      label: "Add Audio",
      onClick: () => {
        setAudioLibForm({
          id: "",
          categoryId: "",
          subCategoryId: "",
          accessType: "FREE",
          audioName: "",
          iconImage: "",
          audioFile: ""
        });
        setIsEditMode(false);
        setShowAudioLibModal(true);
      },
      className: "btn-primary"
    }
  ];

  // Fetch audio library
  const fetchAudioLib = async () => {
    try {
      const reqData = {
        limit,
        page,
        searchText,
        categoryId: categoryFilter,
        subCategoryId: subCategoryFilter
      };
      const response = await Service.getListAudioLib(reqData);
      if (response.status === 200) {
        setData(response.data.result);
        setTotalCount(response.data.totalRecords);
      }
    } catch (err) {
      showToast("error", err?.message || "Failed to load audio library");
    }
  };

  useEffect(() => {
    fetchAudioLib();
  }, [limit, page, searchText, categoryFilter, subCategoryFilter]);

  // Confirm action handler
  const handleConfirmAction = async (actionName, actionValue) => {
    if (!selectedRow) return;
    const reqData = {
      audioId: selectedRow._id,
      action_name: actionName,
      action_value: actionValue
    };
    try {
      const response = await Service.deleteAudioLib(reqData);
      if (response.status === 200) {
        showToast("success", response.message);
        fetchAudioLib();
      }
    } catch (err) {
      showToast("error", err?.message || "Action failed");
    }
    setShowDeleteModal(false);
  };

  // Save handler
  const handleSaveAudioLib = async () => {
    try {
      if (!audioLibForm?.categoryId.trim()) {
        showToast("error", "Please select a category");
        return;
      }
      if (!audioLibForm?.subCategoryId.trim()) {
        showToast("error", "Please select a subcategory");
        return;
      }
      if (!audioLibForm?.audioName.trim()) {
        showToast("error", "Please enter audio name");
        return;
      }
      if (!audioLibForm?.iconImage) {
        showToast("error", "Please enter audio name");
        return;
      }
      if (!audioLibForm?.audioFile) {
        showToast("error", "Please enter audio name");
        return;
      }
      let reqData ={
        audioId:audioLibForm?.id || "",
        categoryId:audioLibForm?.categoryId,
        subCategoryId:audioLibForm?.subCategoryId,
        accessType:audioLibForm?.accessType,
        audioName:audioLibForm?.audioName,
        iconImage:audioLibForm?.iconImage,
        audioFile:audioLibForm?.audioFile
      };
      let response;
      if (isEditMode) {
        response = await Service.updateAudioLib(reqData);
      } else {
        response = await Service.addNewAudioLib(reqData);
      }
      if (response.status === 200) {
        showToast("success", response.message);
        fetchAudioLib();
        // Get updated audio file names from backend response
        const updatedAudio = response?.data; // Make sure backend returns saved audioFile & iconImage
        if (isEditMode) {
          setData((prev) =>
            prev.map((item) =>
              item?._id === updatedAudio?._id ? updatedAudio : item
            )
          );
        } else {
          setData((prev) => [updatedAudio, ...prev]); // Add new audio at top
        }
        // Reset previews
        setIconPreview("");
        setAudioPreview("");
        // Close modal
        setShowAudioLibModal(false);
      }else{
        showToast("errro", response?.message);

      }
    } catch (err) {
      showToast("error", err?.message || "Operation failed");
    }
  };

  // Previews
  useEffect(() => {
    if (isEditMode && audioLibForm?.iconImage) {
      FileControl.previewFile(audioLibForm?.iconImage).then(setIconPreview);
    }
    if (isEditMode && audioLibForm?.audioFile) {
      FileControl.previewFile(audioLibForm?.audioFile).then(setAudioPreview);
    }
  }, [isEditMode, audioLibForm]);

  // Handle file changes
  const handleIconChange = (file) => {
    if (!file) return;
    setAudioLibForm({ ...audioLibForm, iconImage: file });
    handleFileUpload(file, "iconImage");
  };

  const handleAudioChange = (file) => {
    if (!file) return;
    setAudioLibForm({ ...audioLibForm, audioFile: file });
    handleFileUpload(file, "audioFile");
  };
  const closeForm = () => {
    setShowAudioLibModal(false);
    setIconPreview("");
    setAudioPreview("");
  };
  const handleFileUpload = async (file, field) => {
    if (!file) return;
    // Upload to server
    const reqData = {
      userId: userInfo?._id,
      docType: "audioLibrary",
      files: file
    };
    const uploadedFile = await FileControl.uploadFile(reqData);
      if (uploadedFile) {
      // Update form
      setAudioLibForm((prev) => ({ ...prev, [field]: uploadedFile }));
      // Update preview
      if (field === "iconImage") {
        setIconPreview(uploadedFile);
      } else if (field === "audioFile") {
        setIconPreview(uploadedFile);
      }
    }
  };
  // JSX rendering
  return (
    <div className="category-container">
      <div className="d-flex gap-3 mb-3">
        <h5>Filter By:</h5>
        <Select
          options={categoryOptions}
          value={categoryOptions.find((opt) => opt.value === categoryFilter) || categoryOptions[0]}
          onChange={(selected) => handleDropdownChange1(selected.value)}
          placeholder="Filter by Category"
          isSearchable={true}
          className="select-width-200"
        />
        <Select
          options={listingSubCategoryOptions}
          value={listingSubCategoryOptions.find((opt) => opt.value === subCategoryFilter) || listingSubCategoryOptions[0]}
          onChange={(selected) => handleDropdownChange2(selected.value)}
          placeholder="Filter by Sub Category"
          isSearchable={true}
          className="select-width-200"
        />
      </div>

      <ReuseableTable
        columns={columns}
        data={data}
        actions={actions}
        pageSize={limit}
        currentPage={page}
        totalCount={totalCount}
        onPageChange={(newPage) => setPage(newPage)}
        onPageSizeChange={(newLimit) => setLimit(newLimit)}
        showSearch={true}
        searchPlaceholder="Search Audio name..."
        onSearch={(val) => setSearchText(val)}
        showTopButtons={true}
        topButtons={topButtons}
        enableToggleStatus={true}
        onToggleStatus={(row, field, newValue) => {
          setSelectedRow(row);
          setPendingAction({ actionName: field, actionValue: newValue });
          setShowDeleteModal(true);
        }}
      />

      <ConfirmModal
        show={showDeleteModal}
        message={`Are you sure you want to ${
          pendingAction.actionName === "isDeleted"
            ? "delete"
            : pendingAction.actionValue
              ? "activate"
              : "deactivate"
        } this Audio?`}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={() => handleConfirmAction(pendingAction.actionName, pendingAction.actionValue)}
      />

      {showAudioLibModal && (
        <div className="modal show fade d-block" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{isEditMode ? "Edit Audio" : "Add Audio"}</h5>
                <button type="button" className="btn-close" onClick={() => setShowAudioLibModal(false)}></button>
              </div>
              <div className="modal-body">
                {/* Audio Name */}
                <div className="mb-3">
                  <label className="form-label">Audio Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={audioLibForm.audioName}
                    onChange={(e) => setAudioLibForm({ ...audioLibForm, audioName: e.target.value })}
                  />
                </div>
                {/* Category Dropdown */}
                <div className="mb-3">
                  <label className="form-label">Select Category</label>
                  <Select
                    options={categoryOptions}
                    value={categoryOptions.find((opt) => opt.value === audioLibForm.categoryId) || categoryOptions[0]}
                    onChange={(selected) => {
                      setAudioLibForm({ ...audioLibForm, categoryId: selected.value, subCategoryId: "" });
                    }}
                    placeholder="Select Category"
                    isSearchable={true}
                  />
                </div>

                {/* Subcategory Dropdown */}
                <div className="mb-3">
                  <label className="form-label">Select Sub Category</label>
                  <Select
                    options={formSubCategoryOptions}
                    value={formSubCategoryOptions.find((opt) => opt.value === audioLibForm.subCategoryId) || formSubCategoryOptions[0]}
                    onChange={(selected) => {
                      setAudioLibForm({ ...audioLibForm, subCategoryId: selected.value });
                    }}
                    placeholder="Select Sub Category"
                    isSearchable={true}
                  />
                </div>
                {/* Access Type */}
                <div className="mb-3">
                  <label className="form-label d-block">Access Type</label>
                  <div className="form-check form-check-inline">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="accessType"
                      id="freeRadio"
                      value="FREE"
                      checked={audioLibForm.accessType === "FREE"}
                      onChange={(e) => setAudioLibForm({ ...audioLibForm, accessType: e.target.value })}
                    />
                    <label className="form-check-label" htmlFor="freeRadio">FREE</label>
                  </div>
                  <div className="form-check form-check-inline">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="accessType"
                      id="paidRadio"
                      value="PAID"
                      checked={audioLibForm.accessType === "PAID"}
                      onChange={(e) => setAudioLibForm({ ...audioLibForm, accessType: e.target.value })}
                    />
                    <label className="form-check-label" htmlFor="paidRadio">PAID</label>
                  </div>
                </div>

                {/* Icon Image Upload */}
                <div className="mb-3">
                  <label className="form-label">Icon Image</label>
                  <input
                    type="file"
                    className="form-control"
                    onChange={(e) => handleIconChange(e.target.files[0])}
                  />
                  {iconPreview && (
                    <div className="mt-2">
                      <img src={iconPreview} alt="Icon Preview" style={{ width: "100px", height: "100px", objectFit: "cover" }} />
                    </div>
                  )}
                  <small className="form-text text-muted">Allowed types: jpeg, png, gif, jpg. Max size: 10MB.</small>
                </div>

                {/* Audio File Upload */}
                <div className="mb-3">
                  <label className="form-label">Audio File</label>
                  <input
                    type="file"
                    className="form-control"
                    onChange={(e) => handleAudioChange(e.target.files[0])}
                  />
                  {audioPreview && (
                    <div className="mt-2">
                      <audio controls style={{ width: "100%" }}>
                        <source src={audioPreview} type="audio/mpeg" />
                        Your browser does not support the audio element.
                      </audio>
                    </div>
                  )}
                  <small className="form-text text-muted">Allowed types: mp3, wav, mpeg. Max size: 10MB.</small>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn cancel-btn" onClick={closeForm}>Cancel</button>
                <button className="btn save-btn" onClick={handleSaveAudioLib}>Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AudioLibrary;
