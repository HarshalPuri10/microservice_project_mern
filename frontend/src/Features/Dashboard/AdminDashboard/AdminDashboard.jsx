import React, { useEffect, useState } from "react";
import {
  Calendar,
  Users,
  UserCheck
} from "lucide-react";
import "./AdminDashboard.css";
import Service from "../Service";
import showToast from "../../Common/Shared/Utils/ToastNotification";
import { useNavigate, Link } from "react-router-dom";
const AdminDashboard = () => {
  const navigate = useNavigate();
  const [statsData, setStatsData] = useState([
    {
      title: "Active Providers",
      value: "0",
      change: "",
      changeType: "",
      icon: <UserCheck className="w-6 h-6" />
    },
    {
      title: "Active Patients",
      value: "0",
      change: "",
      changeType: "",
      icon: <Users className="w-6 h-6" />
    },
    {
      title: "Total Appointments",
      value: "0",
      change: "",
      changeType: "",
      icon: <Calendar className="w-6 h-6" />
    }
  ]);
  const [appointmentsData, setAppointmentsData] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit] = useState(5); // Fixed limit but can be made dynamic

  const getStatusClass = (status) => {
    switch (status.toLowerCase()) {
      case "confirmed":
        return "status-confirmed";
      case "pending":
        return "status-pending";
      case "scheduled":
        return "status-scheduled";
      case "cancelled":
        return "status-cancelled";
      case "approved":
        return "status-confirmed"; // Map "APPROVED" if coming from API
      default:
        return "";
    }
  };
  const dashboardAPICall = async (pageNumber = 1) => {
    try {
      const reqData = { limit, page: pageNumber };
      const response = await Service.adminDashboardAPI(reqData);
      if (response?.status === 200 && response?.data) {
        const data = response.data;

        setStatsData([
          {
            title: "Active Providers",
            value: data.activeProviders.toString(),
            change: "", // Can be computed if available
            changeType: "positive",
            icon: <UserCheck className="w-6 h-6" />
          },
          {
            title: "Active Patients",
            value: data.activePatients.toString(),
            change: "",
            changeType: "positive",
            icon: <Users className="w-6 h-6" />
          },
          {
            title: "Total Appointments",
            value: data.totalAppointments.toString(),
            change: "",
            changeType: "negative",
            icon: <Calendar className="w-6 h-6" />
          }
        ]);

        setAppointmentsData(
          data.todaysAppointments.map((app) => ({
            patient: app?.patientName,
            patientId: app?.patientId,
            provider: app?.providerName,
            providerEmail: app?.providerEmail, // Not provided, you can fetch or leave empty
            patientEmail: app?.patientEmail, // Not provided, you can fetch or leave empty
            providerId: app?.providerId,
            date: app?.consultationDate,
            time: app?.consultationTime,
            status: app?.status,
            _id: app?.id,
            appointmentNumber: app?.appointmentNumber
          }))
        );

        setPage(data.currentPage);
        setTotalPages(data.totalPages);
      }
    } catch (err) {
      showToast(
        "error",
        err?.response?.data?.message || "Failed to fetch dashboard data"
      );
    }
  };

  useEffect(() => {
    dashboardAPICall(page);
  }, [page]);

  const handlePrevious = () => {
    if (page > 1) {
      setPage((prev) => prev - 1);
    }
  };

  const handleNext = () => {
    if (page < totalPages) {
      setPage((prev) => prev + 1);
    }
  };

  return (
    <div className="dashboard-container d-flex">
      <div className="main-content">
        <div className="stats-grid">
          {statsData.map((stat, index) => (
            <div
              key={index}
              className="stat-card"
              onClick={() => {
                if (stat.title === "Active Providers") navigate("/providers");
                else if (stat.title === "Active Patients")
                  navigate("/patients");
                else if (stat.title === "Total Appointments")
                  navigate("/appointment");
              }}
              style={{ cursor: "pointer" }} // makes it clear it's clickable
            >
              <div className="stat-content">
                <div className="stat-info">
                  <div className="stat-title">{stat.title}</div>
                  <div className="stat-value">{stat.value}</div>
                </div>
                <div className={`stat-icon ${stat.changeType}`}>
                  {stat.icon}
                </div>
              </div>
            </div>
          ))}
        </div>
        <h2 className="activity-title">Recent Appointments</h2>
        <div className="admin-appointments-section">
          <div className="appointments-table">
            <div className="table-header">
              <div className="header-cell">PATIENT</div>
              <div className="header-cell">PROVIDER</div>
              <div className="header-cell">DATE & TIME</div>
              <div className="header-cell">STATUS</div>
            </div>

            <div className="table-body">
              {appointmentsData.length > 0 ? (
                appointmentsData.map((appointment, index) => (
                  <div key={index} className="table-row">
                    <div className="patient-cell">
                      <div className="patient-avatar">
                        {appointment?.patient
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </div>
                      <div className="patient-info">
                        <div
                          className="patient-name"
                          onClick={() =>
                            navigate(
                              `/patients/view-patient/${appointment?.patientId}`
                            )
                          }
                        >
                          {appointment?.patient}
                        </div>
                        <div className="patient-id">
                          <Link
                            to={`/appointment/details/${appointment?._id}`}
                            className="fw-semibold text-decoration-none"
                          >
                            ID: {appointment?.appointmentNumber}
                          </Link>
                        </div>
                      </div>
                    </div>
                    <div className="provider-cell">
                      <div className="provider-avatar">
                        {
                          appointment?.provider
                            .split(" ")
                            .slice(-1)[0]
                            .split("")[0]
                        }
                      </div>
                      <div
                        className="provider-info"
                        onClick={() =>
                          navigate(
                            `/providers/view-provider/${appointment?.providerId}`
                          )
                        }
                      >
                        <div className="provider-name">
                          {appointment?.provider}
                        </div>
                        <div className="provider-specialty">
                          {appointment?.providerEmail}
                        </div>
                      </div>
                    </div>
                    <div className="datetime-cell">
                      <div className="appointment-date">
                        {appointment?.date}
                      </div>
                      <div className="appointment-time">
                        {appointment?.time}
                      </div>
                    </div>
                    <div className="status-cell">
                      <span
                        className={`status-badge ${getStatusClass(appointment?.status)}`}
                      >
                        {appointment?.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="table-row">
                  <div
                    className="datetime-cell"
                    style={{ textAlign: "center", width: "100%" }}
                  >
                    No recent appointments available.
                  </div>
                </div>
              )}
            </div>
          </div>
          {appointmentsData.length > 0 && (
            <div className="table-footer">
              <div className="entries-info">
                Showing {appointmentsData.length > 0 ? (page - 1) * limit + 1 : 0}{" "}
                to {(page - 1) * limit + appointmentsData.length} of{" "}
                {totalPages * limit} entries
              </div>
              <div className="pagination">
                <button
                  onClick={handlePrevious}
                  className="pagination-button"
                  disabled={page === 1}
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={`pagination-button ${page === i + 1 ? "active" : ""}`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={handleNext}
                  className="pagination-button"
                  disabled={page === totalPages}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
