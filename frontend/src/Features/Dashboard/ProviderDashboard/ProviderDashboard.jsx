import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle, Clock, User } from 'lucide-react';
import './ProviderDashboard.css';
import Service from "../Service";
import showToast from "../../Common/Shared/Utils/ToastNotification";
import { useNavigate, Link } from "react-router-dom";

const ProviderDashboard = () => {
  const navigate = useNavigate();
  const getLastDayOfMonth = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = today.getMonth() + 1; // not padded yet
    const lastDay = new Date(yyyy, mm, 0).getDate(); // 0 gives last day of prev month → effectively last day of current
    return `${yyyy}-${String(mm).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  };
  const getFirstDayOfMonth = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    return `${yyyy}-${mm}-01`;
  };
  const [fromDate, setFromDate] = useState(getFirstDayOfMonth());
  const [toDate, setToDate] = useState(getLastDayOfMonth());
  const [statsData, setStatsData] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const dashboardAPICall = async () => {
    try {
      // Convert fromDate and toDate to YYYY/MM/DD format
    const formatDate = (dateStr) => {
      const [yyyy, mm, dd] = dateStr.split('-');
      return `${yyyy}-${mm}-${dd}`;
    };

    const reqData = {
      fromDate: formatDate(fromDate),
      toDate: formatDate(toDate)
    };
      const response = await Service.providerDashboardAPI(reqData);
      if (response?.status === 200 && response?.data) {
        const data = response.data;

        // Map API stats to dashboard stats
        setStatsData([
          {
            title: 'Total Appointments',
            value: data.totalAppointments,
            subtitle: 'All time',
            changeType: 'positive',
            icon: Calendar,
            iconBg: 'blue'
          },
          {
            title: 'Total Completed Appointments',
            value: data.completedAppointments,
            subtitle: 'All time',
            changeType: 'positive',
            icon: CheckCircle,
            iconBg: 'green'
          },
          {
            title: 'Booked Appointment Requests',
            value: data.activeRequests,
            subtitle: 'Booked',
            changeType: 'neutral',
            icon: Clock,
            iconBg: 'yellow'
          }
        ]);

        // Map recent activities
        const mappedActivities = data.recentActivities.map(act => ({
          name: act?.patientName,
          _id: act?.id,
          appointmentNumber:act.appointmentNumber,
          action: `Appointment ${act.status.toLowerCase()}`,
          time: new Date(act.updatedAt).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          }),
          status: act?.status.toLowerCase(), // can use for styling
          icon:
            act?.status === 'COMPLETED'
              ? CheckCircle
              : act?.status === 'APPROVED'
              ? User
              : Clock
        }));

        setRecentActivity(mappedActivities);
      }
    } catch (err) {
      showToast(
        "error",
        err?.response?.data?.message || "Failed to fetch dashboard data"
      );
    }
  };

  useEffect(() => {
    dashboardAPICall();
  }, []);

  return (
    <div className="dashboard">
      <div className="filter-section">
        <h2 className="filter-title">Filter by Date Range</h2>
        <div className="date-inputs">
          <div className="input-group">
            <label className="input-label">From</label>
            <input
              type="date"
              className="date-input"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>
          <div className="input-group">
            <label className="input-label">To</label>
            <input
              type="date"
              className="date-input"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
          <button className="apply-filter-btn" onClick={dashboardAPICall}>
            Apply Filter
          </button>
        </div>
      </div>

      <div className="stats-grid">
        {statsData.map((stat, index) => (
          <div key={index}
          className="stat-card"
          onClick={() => navigate("/appointment")}
          style={{ cursor: "pointer" }}
          >
            <div className="stat-header">
              <h3 className="stat-title">{stat.title}</h3>
              <div className={`stat-icon ${stat.iconBg}`}>
                <stat.icon size={24} />
              </div>
            </div>
            <div className="stat-value">{stat.value}</div>
            <div className="stat-subtitle">{stat.subtitle}</div>
            <div className="stat-footer">
            </div>
          </div>
        ))}
      </div>

      <div className="activity-section">
        <h2 className="activity-title">Recent Appointment Activity</h2>
        <div className="activity-list">
          {recentActivity.map((activity, index) => (
            <div key={index} className="activity-item">
              <div className={`activity-icon ${activity?.status}`}>
                <activity.icon size={20} />
              </div>
              <div className="activity-content">
                <div className="activity-name">{activity?.name}</div>
                <div className="activity-action">{activity?.action}</div>
              </div>
              <div className="activity-time">
                <Link
                  to={`/appointment/details/${activity?._id}`}
                  className="fw-semibold text-decoration-none"
                >
                  {activity?.appointmentNumber}
                </Link>
              </div>
              <div className="activity-time">{activity?.time}</div>
            </div>
          ))}
        </div>
        <div className="view-all">
          <button
            className="view-all-btn"
            onClick={() => navigate(`/appointment`)}
          >
            View all appointments
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProviderDashboard;
