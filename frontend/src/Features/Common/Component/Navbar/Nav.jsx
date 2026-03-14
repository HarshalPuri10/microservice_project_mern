import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { FaBell, FaCog, FaSignOutAlt, FaRegUser } from "react-icons/fa";
import { setHeading } from "../../Shared/Slice/PageSlice";
import { userlogout } from "../../Shared/Slice/AuthSlice";
import { setUnreadCount, incrementUnreadCount } from "../../Shared/Slice/NotificationSlice";
import io from "socket.io-client";
import "./Nav.css";
import { socketUrl } from "../../../../Utils/Environment";
import NotiService from "../../../Notification/Services";
import AuthService from "../../../Authentication/Login/Service";
const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const profileRef = useRef(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [dropdownWidth, setDropdownWidth] = useState(0);
  const logsData = useSelector((state) => state.logs.logs);

  const loggedInUser = useSelector((state) => state?.auth?.user?.userData);
  const fullName = loggedInUser?.fullName || "Admin User";
  const loggedInUserRole = loggedInUser?.role;

  const unreadCount = useSelector((state) => state.notification.unreadCount);

  // Fetch initial unread count
  const fetchUnreadCount = async () => {
    const response = await NotiService.unReadNotiCount();
    if (response?.status === 200) {
      dispatch(setUnreadCount(response?.data?.unreadCount || 0));
    }
  };

  useEffect(() => {
    fetchUnreadCount();
  }, []);

  // Setup Socket.IO for real-time updates
  useEffect(() => {
    const socket = io(`${socketUrl}`, { withCredentials: true, transports: ["websocket", "polling"] });

    // New notification received
    socket.on("received-notification", () => {
      dispatch(incrementUnreadCount());
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (profileRef.current) {
      setDropdownWidth(profileRef.current.offsetWidth);
    }
  }, [fullName, showDropdown]);

  // Heading update
  useEffect(() => {
    const headingMap = {
      "/admin-dashboard": "Dashboard",
      "/questionnaire": "Questionnaire",
      "/appointments": "Appointments",
      "/providers": "Providers",
      "/patients": "Patients",
      "/content-management": "Content Management",
      "/audio-library": "Audio Library",
      "/sleep-article": "Sleep Article",
      "/notification": "Notification",
      "/feedback": "Feedback",
      "/provider-dashboard": "Dashboard",
      "/my-patient": "My Patient",
      "/appointment": "Appointment",
      "/communication": "Communication",
      "/subscription": "Manage Subscription",
      "/payment-history": "Payment History",
      "/assignment-control": "Assignment Control",
      "/master": "Master",
      "/patient-sleep-report": "Patient Sleep Report"
    };
    dispatch(setHeading(headingMap[location.pathname] || "Page"));
  }, [location.pathname, dispatch]);

  const getInitials = (name) => {
    if (!name) return "";
    const [first = "", last = ""] = name.trim().split(" ");
    return `${first[0] || ""}${last[0] || ""}`.toUpperCase();
  };

  const handleLogout = async () => {
    const response = await AuthService.logInLogs({ logsId: logsData?._id });
    if (response?.status === 200) dispatch(userlogout());
  };
  const markAllRead = async () =>{
    const response = await NotiService.markAllRead();
    if (response?.status === 200){
      navigate("/notification");
      dispatch(setUnreadCount(0));
    }
  };
  return (
    <div className="header-container">
      <h2 className="page-heading">{fullName}</h2>

      <div className="header-actions">
        <div className="icon-wrapper" onClick={markAllRead}>
          <FaBell className="icon notif-icon" />
          {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
        </div>

        <div
          className={`profile-wrapper ${showDropdown ? "active" : ""}`}
          onClick={() => setShowDropdown((prev) => !prev)}
          ref={profileRef}
        >
          <div className="profile-circle">{getInitials(fullName)}</div>
          <span className="profile-name">
            {fullName} <span className="dropdown-arrow">▼</span>
          </span>
          {showDropdown && (
            <div className="dropdown" style={{ width: dropdownWidth }}>
              <ul className="profile-dropdown-list">
                {loggedInUserRole === "Provider" && (
                  <li onClick={() => navigate("/provider-profile")}>
                    <FaRegUser className="dropdown-icon" /> Profile
                  </li>
                )}
                <li onClick={() => navigate("/change-password")}>
                  <FaCog className="dropdown-icon" /> Settings
                </li>
                <li className="logout" onClick={handleLogout}>
                  <FaSignOutAlt className="dropdown-icon" /> Log-out
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Header;
