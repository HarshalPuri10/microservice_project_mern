import React, { useState, useEffect } from "react";
import { Edit, Trash2 } from "react-feather";
import ReuseableTable from "../../../Common/Shared/Components/Table/ReuseableTable";
import ConfirmModal from "../../../Common/Shared/Components/CustomePopup/ConfirmModal";
import showToast from "../../../Common/Shared/Utils/ToastNotification";
import Service from "../Service";
import Select from "react-select";
import "../Master.css";

const SubCategory = () => {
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
  const [showSubCategoryModal, setShowSubCategoryModal] = useState(false);
  const [subCategoryForm, setSubCategoryForm] = useState({
    id: "",
    categoryId: "",
    subCategoryName: ""
  });
  const [isEditMode, setIsEditMode] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [categories, setCategories] = useState([]);
  // prepare options
  const categoryOptions = [
    { value: "", label: "All Categories" },
    ...categories.map((cat) => ({
      value: cat._id,
      label: cat.categoryName
    }))
  ];
  const handleDropdownChange = (value) => {
    setCategoryFilter(value);
    setPage(1);
  };
  const categoryDropdownOptions = categories.map(cat => ({
    label: cat.categoryName,
    value: cat._id
  }));

  useEffect(() => {
    fetchAllCategories();
  }, []);
  const fetchAllCategories = async () => {
    try {
      let reqData ={
        limit:0, page:1
      };
      const response = await Service.getListCategory(reqData); // Implement in Service.js
      if (response.status === 200) {
        setCategories(response?.data?.result);
      }
    } catch (err) {
      showToast("error", err?.message || "Failed to load categories");
    }
  };

  const columns = [
    {
      key: "createdAt",
      label: "Date of Creation",
      render: (row) => {
        const date = new Date(row.createdAt);
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
      }
    },
    {
      key: "categoryName",
      label: "Category Name",
      render: (row) => row.categoryId ? row.categoryId.categoryName : ""
    },
    { key: "subCategoryName", label: "Sub Category Name" },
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
          {row.isActivated ? true : false}
        </button>
      )
    }
  ];

  const actions = [
    {
      label: "Edit",
      icon: <Edit size={14} />,
      onClick: (row) => {
        setSubCategoryForm({ id: row?._id, categoryId: row?.categoryId?._id, subCategoryName: row?.subCategoryName });
        setIsEditMode(true);
        setShowSubCategoryModal(true);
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
      label: "Add Sub Category",
      onClick: () => {
        setSubCategoryForm({ id: "", categoryId: "", subCategoryName: "" });
        setIsEditMode(false);
        setShowSubCategoryModal(true);
      },
      className: "btn-primary"
    }
  ];

  const fetchSubCategories = async () => {
    try {
      const reqData = { limit, page, searchText,categoryId: categoryFilter };
      const response = await Service.getListSubCategory(reqData);
      if (response.status === 200) {
        setData(response.data.result);
        setTotalCount(response.data.totalRecords);
      }
    } catch (err) {
      showToast("error", err?.message || "Failed to load categories");
    }
  };

  useEffect(() => {
    fetchSubCategories();
  }, [limit, page, searchText, categoryFilter]);

  const handleConfirmAction = async (actionName, actionValue) => {
    if (!selectedRow) return;
    const reqData = {
      subCategoryId: selectedRow?._id,
      action_name: actionName,
      action_value: actionValue
    };
    try {
      const response = await Service.deleteSubCategory(reqData);
      if (response.status === 200) {
        showToast("success", response.message);
        fetchSubCategories();
      }
    } catch (err) {
      showToast("error", err?.message || "Action failed");
    }
    setShowDeleteModal(false);
  };

  const handleSaveSubCategory = async () => {
    try {
      if (!subCategoryForm?.categoryId.trim()) {
        showToast("error", "Please select a category");
        return;
      }
      if (!subCategoryForm?.subCategoryName.trim()) {
        showToast("error", "Sub category name cannot be empty");
        return;
      }
      const reqData = {
        subCategoryId: subCategoryForm?.id,
        categoryId: subCategoryForm?.categoryId,
        subCategoryName: subCategoryForm?.subCategoryName.trim()
      };
      let response;
      if (isEditMode) {
        response = await Service.updateSubCategory(reqData);
      } else {
        response = await Service.addNewSubCategory(reqData);
      }
      if (response.status === 200) {
        showToast("success", response.message);
        fetchSubCategories();
        setShowSubCategoryModal(false);
      }
    } catch (err) {
      showToast("error", err?.message || "Operation failed");
    }
  };
  return (
    <div className="category-container">
      <h5>Sub Category Management</h5>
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
      searchPlaceholder="Search sub category..."
      onSearch={(val) => setSearchText(val)}
      showTopButtons={true}
      topButtons={topButtons}
      showDropdownFilter={true}
      dropdownPlaceholder="Filter by Category"
      dropdownOptions={categoryDropdownOptions}
      onDropdownChange={handleDropdownChange}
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
        } this sub category?`}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={() =>
          handleConfirmAction(
            pendingAction.actionName,
            pendingAction.actionValue
          )
        }
      />
     {showSubCategoryModal && (
      <div className="modal show fade d-block" tabIndex="-1">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">
                {isEditMode ? "Edit Sub Category" : "Add Sub Category"}
              </h5>
              <button
                type="button"
                className="btn-close"
                onClick={() => setShowSubCategoryModal(false)}
              ></button>
            </div>
            <div className="modal-body">
              {/* Category Dropdown with Search */}
              <div className="mb-3">
                <label className="form-label">Select Category</label>
                <Select
                  options={categoryOptions}
                  value={categoryOptions.find(opt => opt.value === subCategoryForm.categoryId) || categoryOptions[0]}
                  onChange={(selected) =>
                    setSubCategoryForm({
                      ...subCategoryForm,
                      categoryId: selected.value
                    })
                  }
                  placeholder="Search or select category"
                  isSearchable={true}
                />
              </div>

              {/* Sub Category Name */}
              <div className="mb-3">
                <label className="form-label">Sub Category Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={subCategoryForm.subCategoryName}
                  onChange={(e) =>
                    setSubCategoryForm({
                      ...subCategoryForm,
                      subCategoryName: e.target.value
                    })
                  }
                />
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="btn cancel-btn"
                onClick={() => setShowSubCategoryModal(false)}
              >
                Cancel
              </button>
              <button
                className="btn save-btn"
                onClick={handleSaveSubCategory}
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

export default SubCategory;
