import React, { useState, useEffect } from "react";
import { Edit, Trash2 } from "react-feather";
import ReuseableTable from "../../../Common/Shared/Components/Table/ReuseableTable";
import ConfirmModal from "../../../Common/Shared/Components/CustomePopup/ConfirmModal";
import showToast from "../../../Common/Shared/Utils/ToastNotification";
import Service from "../Service";
import "../Master.css";
// Mock service

const Category = () => {
  const [data, setData] = useState([]);
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [searchText, setSearchText] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [pendingAction, setPendingAction] = useState({ actionName: "", actionValue: null });
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [categoryForm, setCategoryForm] = useState({
    id: "",
    categoryName: ""
  });
  const [isEditMode, setIsEditMode] = useState(false);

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
    { key: "categoryName", label: "Category Name" },
    {
      key: "isActivated",
      label: "Status",
      render: (row) => (
        <button
          className={`btn btn-sm ${row.isActivated ? "btn-success" : "btn-secondary"}`}
          onClick={() => {
            setSelectedRow(row);
            setPendingAction({
              actionName: "isActivated",
              actionValue: !row.isActivated
            });
            setShowDeleteModal(true);
          }}
        >
          {row.isActivated ? true: false}
        </button>
      )
    }
  ];

  const actions = [
    {
      label: "Edit",
      icon: <Edit size={14} />,
      onClick: (row) => {
        setCategoryForm({ id: row._id, categoryName: row.categoryName });
        setIsEditMode(true);
        setShowCategoryModal(true);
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

  const topButtons = [
    {
      label: "Add Category",
      onClick: () => {
        setCategoryForm({ id: "", categoryName: "" });
        setIsEditMode(false);
        setShowCategoryModal(true);
      },
      className: "btn-primary"
    }
  ];

  const fetchCategories = async () => {
    try {
      const reqData = { limit, page, searchText };
      const response = await Service.getListCategory(reqData);
      if (response.status === 200) {
        setData(response.data.result);
        setTotalCount(response.data.totalRecords);
      }
    } catch (err) {
      showToast("error", err?.message || "Failed to load categories");
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [limit, page, searchText]);


  const handleConfirmAction = async (actionName, actionValue) => {
    if (!selectedRow) return;
    const reqData = {
      categoryId: selectedRow?._id,
      action_name: actionName,
      action_value: actionValue
    };
    try {
      const response = await Service.updateStatusCategory(reqData);
      if (response.status === 200) {
        showToast("success", response.message);
        fetchCategories();
      }else{
        showToast("error", response.message);
      }
    } catch (err) {
      showToast("error", err?.message || "Action failed");
    }
    setShowDeleteModal(false);
  };

  const handleSaveCategory = async () => {
    try {
      if (!categoryForm.categoryName.trim()) {
        showToast("error", "Category name cannot be empty");
        return;
      }
      const reqData = {
        categoryId: categoryForm.id,
        categoryName: categoryForm.categoryName.trim()
      };
      let response;
      if (isEditMode) {
        response = await Service.updateCategory(reqData);
      } else {
        response = await Service.addNewCategory(reqData);
      }
      if (response.status === 200) {
        showToast("success", response.message);
        fetchCategories();
        setShowCategoryModal(false);
      }else{
        showToast("error", response.message);
      }
    } catch (err) {
      showToast("error", err?.message || "Operation failed");
    }
  };
  return (
    <div className="category-container">
      <h5>Category Management</h5>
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
        searchPlaceholder="Search categories..."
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
        } this category?`}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={() => handleConfirmAction(pendingAction.actionName, pendingAction.actionValue)}
      />
      {showCategoryModal && (
        <div className="modal show fade d-block" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{isEditMode ? "Edit Category" : "Add Category"}</h5>
                <button type="button" className="btn-close" onClick={() => setShowCategoryModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Category Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={categoryForm.categoryName}
                    onChange={(e) => setCategoryForm({ ...categoryForm, categoryName: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  className="btn cancel-btn"
                  onClick={() => setShowCategoryModal(false)}
                >
                  Cancel
                </button>
                <button
                  className="btn save-btn"
                  onClick={handleSaveCategory}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Category;
