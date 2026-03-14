import React, { useState, useEffect } from "react";
import { Edit, Trash2 } from "react-feather";
import ReuseableTable from "../../Common/Shared/Components/Table/ReuseableTable";
import ConfirmModal from "../../Common/Shared/Components/CustomePopup/ConfirmModal";
import showToast from "../../Common/Shared/Utils/ToastNotification";
import Service from "./Service";
import "./SleepArticle.css";
import TruncateText from "../../Common/Shared/Components/TruncateText";
import FileControl from "../../Common/Shared/Components/FileControl/FileControl";
import { useSelector } from 'react-redux';

const SleepArticle = () => {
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
  const [showsleepArticleModal, setShowsleepArticleModal] = useState(false);
  const [sleepArticleForm, setSleepArticleForm] = useState({
    id: "",
    articleTitle:"",
    articleType:"",
    content:"",
    writerName:"",
    articleImage:""
  });
  const [isEditMode, setIsEditMode] = useState(false);
  const [iconPreview, setIconPreview] = useState("");
  const [previewImages, setPreviewImages] = useState({});
  // Columns definition
  const columns = [
    { key: "createdAt", label: "Date of Creation",
      render: (row) => {
        const date = new Date(row.createdAt);
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
      }
    },
    {
      key: "articleTitle",
      label: "Article Title",
      render: (record) => (
        <TruncateText text={record?.articleTitle} limit={20} />
      )
    },
    { key: "writerName", label: "Writer Name" },
    { key: "articleType", label: "Article Type" },
    {
      key: "articleImage",
      label: "Article Image",
      render: (row) => {
        const previewUrl = previewImages[row._id] || row.articleImageUrl || "/placeholder.png";
        return (
          <div className="icon-image-class">
            <img
              src={previewUrl}
              alt="Image"
              className="iconImage"
            />
          </div>
        );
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
        setSleepArticleForm({
          id: row?._id,
          articleTitle: row?.articleTitle,
          articleType: row?.articleType,
          content: row?.content,
          writerName: row?.writerName,
          articleImage: row?.articleImage
        });
        // Set iconPreview to existing image URL
        if (row?.articleImage) {
          FileControl.previewFile(row?.articleImage).then((filePath) => {
            setIconPreview(filePath || "/placeholder.png");
          });
        } else {
          setIconPreview("");
        }
        setIsEditMode(true);
        setShowsleepArticleModal(true);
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
      label: "Add Article",
      onClick: () => {
        setSleepArticleForm({
          id: "",
          articleTitle:"",
          articleType:"",
          content:"",
          writerName:"",
          articleImage:""
        });
        setIsEditMode(false);
        setShowsleepArticleModal(true);
      },
      className: "btn-primary"
    }
  ];

  // Fetch audio library
  const fetchsleepArticle = async () => {
    try {
      const reqData = {
        limit,
        page,
        searchText
      };
      const response = await Service.getListSleepArticle(reqData);
      if (response.status === 200) {
        setData(response.data.result);
        setTotalCount(response.data.totalRecords);
      }
    } catch (err) {
      showToast("error", err?.message || "Failed to load audio library");
    }
  };

  useEffect(() => {
    fetchsleepArticle();
  }, [limit, page, searchText]);

  // Confirm action handler
  const handleConfirmAction = async (actionName, actionValue) => {
    if (!selectedRow) return;
    const reqData = {
      articleId: selectedRow._id,
      action_name: actionName,
      action_value: actionValue
    };
    try {
      const response = await Service.deleteSleepArticle(reqData);
      if (response.status === 200) {
        showToast("success", response.message);
        fetchsleepArticle();
      }
    } catch (err) {
      showToast("error", err?.message || "Action failed");
    }
    setShowDeleteModal(false);
  };

  // Save handler
  const handleSavesleepArticle = async () => {
    try {
      if (!sleepArticleForm?.articleTitle.trim()) {
        showToast("error", "Please enter Article Title");
        return;
      }
      if (!sleepArticleForm?.articleType.trim()) {
        showToast("error", "Please enter Article Type");
        return;
      }
      if (!sleepArticleForm?.content.trim()) {
        showToast("error", "Please enter Content");
        return;
      }
      if (!sleepArticleForm?.writerName.trim()) {
        showToast("error", "Please enter Writer Name");
        return;
      }
      if (!sleepArticleForm?.articleImage) {
        showToast("error", "Please choose image");
        return;
      }
      let reqData = {
        articleId:sleepArticleForm?.id,
        articleTitle:sleepArticleForm?.articleTitle,
        articleType:sleepArticleForm?.articleType,
        content:sleepArticleForm?.content,
        writerName:sleepArticleForm?.writerName,
        articleImage:sleepArticleForm?.articleImage
      };
      let response;
      if (isEditMode) {
        response = await Service.updateSleepArticle(reqData);
      } else {
        response = await Service.addNewSleepArticle(reqData);
      }
      if (response.status === 200) {
        showToast("success", response.message);
        fetchsleepArticle();
        // reset state
        setIconPreview("");
        setShowsleepArticleModal(false);
      }
    } catch (err) {
      showToast("error", err?.message || "Operation failed");
    }
  };
  // Handle file changes
  const handleIconChange = (file) => {
    if (!file) return;
    uploadProfilePicture(file);
    setSleepArticleForm({ ...sleepArticleForm, articleImage: file });
    setIconPreview(URL.createObjectURL(file));
  };
  const closeForm = () => {
    setShowsleepArticleModal(false);
    setIconPreview("");
  };
  const uploadProfilePicture = async (file) => {
    let reqData = {
      userId: userInfo?._id,
      docType: "sleepArticle",
      files: file
    };
    const response = await FileControl.uploadFile(reqData);
    if (response) {
      setSleepArticleForm((prev) => ({ ...prev, articleImage: response }));
    }
  };
  useEffect(() => {
    if (sleepArticleForm.articleImage && sleepArticleForm.id) {
      // update preview for this row
      const updatePreview = async () => {
        const filePath = await FileControl.previewFile(sleepArticleForm.articleImage);
        if (filePath) {
          setPreviewImages(prev => ({ ...prev, [sleepArticleForm?.id]: filePath }));
        }
      };
      updatePreview();
    }
  }, [sleepArticleForm.articleImage, sleepArticleForm.id]);
  // JSX rendering
  return (
    <div className="category-container">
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
        searchPlaceholder="Search Article name..."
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
        } this Article?`}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={() => handleConfirmAction(pendingAction.actionName, pendingAction.actionValue)}
      />

      {showsleepArticleModal && (
        <div className="modal show fade d-block" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{isEditMode ? "Edit Article" : "Add Article"}</h5>
                <button type="button" className="btn-close" onClick={() => setShowsleepArticleModal(false)}></button>
              </div>
              <div className="modal-body">
                  {/* Article Title */}
                  <div className="mb-3">
                    <label className="form-label">Article Title</label>
                    <input
                      type="text"
                      className="form-control"
                      value={sleepArticleForm.articleTitle}
                      onChange={(e) => setSleepArticleForm({ ...sleepArticleForm, articleTitle: e.target.value })}
                    />
                  </div>

                  {/* Article Type */}
                  <div className="mb-3">
                    <label className="form-label">Article Type</label>
                    <input
                      type="text"
                      className="form-control"
                      value={sleepArticleForm.articleType}
                      onChange={(e) => setSleepArticleForm({ ...sleepArticleForm, articleType: e.target.value })}
                    />
                  </div>

                  {/* Content */}
                  <div className="mb-3">
                    <label className="form-label">Content</label>
                    <textarea
                      className="form-control"
                      rows="4"
                      value={sleepArticleForm.content}
                      onChange={(e) => setSleepArticleForm({ ...sleepArticleForm, content: e.target.value })}
                    ></textarea>
                  </div>

                  {/* Writer Name */}
                  <div className="mb-3">
                    <label className="form-label">Writer Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={sleepArticleForm.writerName}
                      onChange={(e) => setSleepArticleForm({ ...sleepArticleForm, writerName: e.target.value })}
                    />
                  </div>

                 {/* Article Image Upload */}
                  <div className="mb-3">
                    <label className="form-label">Article Image</label>
                    <input
                      type="file"
                      className="form-control"
                      onChange={(e) => handleIconChange(e.target.files[0])}
                    />
                    {iconPreview && (
                      <div className="mt-2">
                        <img
                          src={iconPreview}
                          alt="Article Preview"
                          style={{ width: "100px", height: "100px", objectFit: "cover" }}
                        />
                      </div>
                    )}
                  </div>
                </div>

              <div className="modal-footer">
                <button className="btn cancel-btn" onClick={closeForm}>Cancel</button>
                <button className="btn save-btn" onClick={handleSavesleepArticle}>Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SleepArticle;
