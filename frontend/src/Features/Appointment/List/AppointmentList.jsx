import React, { useEffect, useState } from "react";
import "./AppointmentList.css";
import { useNavigate, Outlet, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import Service from "../Services";
import showToast from "../../Common/Shared/Utils/ToastNotification";

const AppointmentList = () => {
  const navigate = useNavigate();
  const isChildRoute = location.pathname !== "/appointment";
  const userInfo = useSelector((state) => state?.auth?.user?.userData);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState({
    totalAppointment: 0,
    totalApproved: 0,
    totalCancelled: 0,
    totalCompleted: 0,
    totalMissed: 0,
    totalPending: 0,
    totalRecords: 0
  });
  const [filters, setFilters] = useState({
    limit: limit,
    page: page,
    patientName: "",
    providerName: "",
    status: "ALL",
    fromDate: "",
    toDate: ""
  });
  const appointmentListing = async (filterParams = filters) => {
    try {
      const response = await Service.getAllAppointmentList(filterParams);
      if (response?.status === 200 && response?.data) {
        const {
          result = [],
          totalAppointment = 0,
          totalApproved = 0,
          totalCancelled = 0,
          totalCompleted = 0,
          totalMissed = 0,
          totalPending = 0,
          totalRecords = 0
        } = response.data;

        setAppointments(result);
        setStats({
          totalAppointment,
          totalApproved,
          totalCancelled,
          totalCompleted,
          totalMissed,
          totalPending,
          totalRecords
        });
        setTotalRecords(totalRecords);
      }
    } catch (err) {
      showToast(
        "error",
        err?.response?.message || "Failed to fetch appointments"
      );
    }
  };
  // Handle filter changes
  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value, page: page };
    setFilters(newFilters);
    appointmentListing(newFilters);
  };
  // Handle search/filter with current filter values
  const handleSearch = () => {
    const searchFilters = { ...filters, page: page };
    setFilters(searchFilters);
    appointmentListing(searchFilters);
  };
  // Reset filters
  const handleResetFilters = () => {
    const resetFilters = {
      limit: limit,
      page: page,
      patientName: "",
      providerName: "",
      status: "ALL",
      fromDate: "",
      toDate: ""
    };
    setFilters(resetFilters);
    appointmentListing(resetFilters);
  };
  useEffect(() => {
    appointmentListing({
      limit,
      page,
      patientName: filters.patientName,
      providerName: filters.providerName,
      status: filters.status,
      fromDate: filters.fromDate,
      toDate: filters.toDate
    });
  }, [page, limit]);
  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  };
  // Get status badge class and display text
  const getStatusBadge = (status) => {
    const statusMap = {
      COMPLETED: { class: "status_badge-completed", text: "Completed" },
      APPROVED: { class: "status_badge-confirmed", text: "Booked" },
      CANCELLED: { class: "status_badge-cancelled", text: "Cancelled" },
      PENDING: { class: "status_badge-pending", text: "Pending" },
      MISSED: { class: "status_badge-missed", text: "Missed" }
    };
    const statusInfo = statusMap[status] || {
      class: "status_badge-pending",
      text: status
    };
    return {
      className: `status_badge ${statusInfo.class}`,
      text: statusInfo.text
    };
  };
  return (
    <>
      {!isChildRoute && (
        <div className="container-fluid p-4 dashboard-container">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h5 className="card-title mb-0">Appointments</h5>
            {userInfo?.role !== "Admin" && (
              <button
                className="btn btn-primary new-appointment-btn"
                style={{ marginRight: "4px" }}
                onClick={() => navigate(`/calendar-scheduler`)}
                title="Calendar View"
              >
                <i className="fas fa-calendar"></i>
              </button>
            )}
          </div>
          {/* Statistics Cards */}
          {userInfo?.role !== "Provider" && (
            <div className="row mb-4">
              <div className="col-md-3 mb-3">
                <div className="card stat-card stat-card-total">
                  <div className="card-body d-flex align-items-center">
                    <div className="stat-icon stat-icon-total me-3">
                      <i className="fas fa-calendar-alt"></i>
                    </div>
                    <div>
                      <div className="stat-label">Total Appointments</div>
                      <div className="stat-value">{stats.totalAppointment}</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-md-3 mb-3">
                <div className="card stat-card stat-card-confirmed">
                  <div className="card-body d-flex align-items-center">
                    <div className="stat-icon stat-icon-confirmed me-3">
                      <i className="fas fa-check-circle"></i>
                    </div>
                    <div>
                      <div className="stat-label">Booked</div>
                      <div className="stat-value">{stats.totalApproved}</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-md-3 mb-3">
                <div className="card stat-card stat-card-cancelled">
                  <div className="card-body d-flex align-items-center">
                    <div className="stat-icon stat-icon-cancelled me-3">
                      <i className="fas fa-times-circle"></i>
                    </div>
                    <div>
                      <div className="stat-label">Cancelled</div>
                      <div className="stat-value">{stats.totalCancelled}</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-md-3 mb-3">
                <div className="card stat-card stat-card-completed">
                  <div className="card-body d-flex align-items-center">
                    <div className="stat-icon stat-icon-completed me-3">
                      <i className="fas fa-check-double"></i>
                    </div>
                    <div>
                      <div className="stat-label">Completed</div>
                      <div className="stat-value">{stats.totalCompleted}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* Filter Section */}
          <div className="card mb-4 filter-card">
            <div className="card-body">
              <div className="row align-items-end">
                <div className="col-md-3">
                  <label className="form-label filter-label">Patient</label>
                  <div className="appointment-list-search-wrapper">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search by patient name"
                      value={filters.patientName}
                      onChange={(e) =>
                        setFilters({ ...filters, patientName: e.target.value })
                      }
                    />
                    <span className="appointment-list-search-icon">🔍</span>
                  </div>
                </div>
                {userInfo?.role !== "Provider" && (
                  <div className="col-md-3">
                    <label className="form-label filter-label">Provider</label>
                    <div className="appointment-list-search-wrapper">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Search by provider name"
                        value={filters.providerName}
                        onChange={(e) =>
                          setFilters({
                            ...filters,
                            providerName: e.target.value
                          })
                        }
                      />
                      <span className="appointment-list-search-icon">🔍</span>
                    </div>
                  </div>
                )}
                <div className="col-md-2">
                  <label className="form-label filter-label">Status</label>
                  <select
                    className="form-select"
                    value={filters.status}
                    onChange={(e) =>
                      handleFilterChange("status", e.target.value)
                    }
                  >
                    <option value="ALL">All Status</option>
                    <option value="PENDING">Pending</option>
                    <option value="APPROVED">Booked</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                    <option value="MISSED">Missed</option>
                  </select>
                </div>
                <div className="col-md-2">
                  <label className="form-label filter-label">From Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={filters.fromDate}
                    onChange={(e) =>
                      handleFilterChange("fromDate", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label filter-label">To Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={filters.toDate}
                    onChange={(e) =>
                      handleFilterChange("toDate", e.target.value)
                    }
                  />
                </div>
              </div>
              <div className="row mt-3">
                <div className="col-12">
                  <button
                    className="btn btn-primary me-2"
                    onClick={handleSearch}
                  >
                    <i className="fas fa-search me-1"></i>
                    Search
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={handleResetFilters}
                  >
                    <i className="fas fa-refresh me-1"></i>
                    Reset
                  </button>
                </div>
              </div>
            </div>
          </div>
          {/* Appointments Table */}
          <div className="card appointments-card">
            <div className="card-body">
              <>
                <div className="table-responsive">
                  <table className="table appointments-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>PATIENT</th>
                        {userInfo?.role === "Admin" && <th>DOCTOR</th>}
                        <th>DATE & TIME</th>
                        <th>STATUS</th>
                        <th>ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.length > 0 ? (
                        appointments.map((appointment) => {
                          const statusInfo = getStatusBadge(
                            appointment?.status
                          );
                          return (
                            <tr key={appointment?._id}>
                              <td className="appointment-id">
                                {appointment?.appointment_id}
                              </td>
                              <td>
                                <div className="d-flex align-items-center">
                                  <div className="patient-avatar me-3">
                                    <div
                                      className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center"
                                      style={{
                                        width: "40px",
                                        height: "40px",
                                        fontSize: "16px"
                                      }}
                                    >
                                      {appointment?.patient?.fullName
                                        ?.charAt(0)
                                        ?.toUpperCase() || "P"}
                                    </div>
                                  </div>
                                  <div>
                                    <Link
                                      to={`/patients/view-patient/${appointment?.patient?._id}`}
                                      className="fw-semibold text-decoration-none"
                                    >
                                      {appointment?.patient?.fullName}
                                    </Link>
                                    <div className="patient-email">
                                      {appointment?.patient?.email}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              {userInfo?.role === "Admin" && (
                                <td className="doctor-name">
                                  <Link
                                    to={`/providers/view-provider/${appointment?.provider?._id}`}
                                    className="fw-semibold text-decoration-none"
                                  >
                                    {appointment?.provider?.fullName}
                                  </Link>
                                </td>
                              )}
                              <td>
                                <div className="appointment-date">
                                  {formatDate(appointment?.consultationDate)}
                                </div>
                                <div className="appointment-time">
                                  {appointment?.consultationTime}
                                </div>
                              </td>
                              <td>
                                <span className={statusInfo.className}>
                                  {statusInfo.text}
                                </span>
                              </td>
                              <td>
                                <button
                                  className="btn btn-sm btn-outline-primary action-icon-btn"
                                  title="View Appointment"
                                  onClick={() =>
                                    navigate(
                                      `/appointment/details/${appointment?._id}`
                                    )
                                  }
                                >
                                  <i className="fas fa-eye"></i>
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan="6" className="text-center py-4">
                            <div className="text-muted">
                              <i className="fas fa-calendar-times fa-3x mb-3"></i>
                              <p>No appointments found.</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                {/* Pagination */}
                <div className="pagination-wrapper mt-3 d-flex justify-content-between align-items-center flex-wrap">
                  <div className="d-flex align-items-center mb-2 mb-md-0">
                    <span className="me-2 text-muted small">
                      Rows per page:
                    </span>
                    <select
                      className="form-select form-select-sm assignment-control-page-btn"
                      style={{ width: "70px" }}
                      value={limit}
                      onChange={(e) => {
                        const newLimit = Number(e.target.value);
                        setLimit(newLimit);
                        setPage(1); //reset to first page on page size change
                        setFilters({ ...filters, limit: newLimit, page: 1 });
                      }}
                    >
                      {[10, 20, 50, 100].map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>

                    <span className="ms-3 text-muted small">
                      {totalRecords > 0 ? (
                        <>
                          Showing <strong>{(page - 1) * limit + 1}</strong>–
                          <strong>
                            {Math.min(page * limit, totalRecords)}
                          </strong>{" "}
                          of <strong>{totalRecords}</strong> records
                        </>
                      ) : (
                        "No records found"
                      )}
                    </span>
                  </div>
                  <div>
                    <button
                      className="btn btn-sm assignment-control-custom-btn me-2"
                      disabled={page === 1}
                      onClick={() => {
                        setPage(page - 1);
                        setFilters({ ...filters, page: page - 1 });
                      }}
                    >
                      Previous
                    </button>
                    {[...Array(Math.ceil(totalRecords / limit))].map((_, i) => (
                      <button
                        key={i}
                        className={`btn btn-sm ${
                          page === i + 1
                            ? "assignment-control-custom-btn"
                            : "assignment-control-page-btn"
                        } me-1`}
                        onClick={() => {
                          setPage(i + 1);
                          setFilters({ ...filters, page: i + 1 });
                        }}
                      >
                        {i + 1}
                      </button>
                    ))}
                    <button
                      className="btn btn-sm assignment-control-custom-btn"
                      disabled={page === Math.ceil(totalRecords / limit)}
                      onClick={() => {
                        setPage(page + 1);
                        setFilters({ ...filters, page: page + 1 });
                      }}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </>
            </div>
          </div>
        </div>
      )}
      <Outlet />
    </>
  );
};

export default AppointmentList;
