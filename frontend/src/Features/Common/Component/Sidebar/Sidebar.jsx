import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FaBell, FaCalendarCheck, FaDatabase, FaFileAlt, FaHeadphones, FaPoll,
  FaTachometerAlt, FaUserInjured, FaUsers, FaUserMd, FaComments,
  FaRegCreditCard,FaCalendarAlt,FaMoneyBillWave,FaChartLine,FaClock
} from "react-icons/fa";
import { MdFeedback } from "react-icons/md";
import "./Sidebar.css";
import { toggleSidebar } from "../../Shared/Slice/SidebarSlice";
import logo from "../../Assests/logo.png";

const Sidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const isOpen = useSelector((state) => state.sidebar.isOpen);
  const role = useSelector((state) =>  state?.auth?.user?.userData?.role);

  const [expandedMenus, setExpandedMenus] = useState([]);
  const [activeItem, setActiveItem] = useState("");

  const routeMap = {
    dashboard: "/admin-dashboard",
    questionnaire: "/questionnaire",
    "assignment-control": "/assignment-control",
    providers: "/providers",
    patients: "/patients",
    content: "/content-management",
    notification: "/notification",
    feedback: "/feedback",
    "provider-dashboard": "/provider-dashboard",
    availability: "/availability",
    appointment: "/appointment",
    communication: "/communication",
    subscription:"/subscription",
    paymentHistory:"/payment-history",
    assignmentControl:"/assignment-control",
    TestPatient: "/TestPatient",
    appointmentControl:"/appointment",
    master:"/master",
    audioLibrary:"/audio-library",
    sleepArticle:"/sleep-article",
    sleepReport:"/patient-sleep-report"
  };

  const adminMenu = [
    { id: "dashboard", label: "Dashboard", icon: <FaTachometerAlt /> },
    {
      id: "users", label: "User Directory", icon: <FaUsers />, subItems: [
        { id: "providers", label: "Providers", icon: <FaUserMd /> },
        { id: "patients", label: "Patients", icon: <FaUserInjured /> }
      ]
    },
    { id: "questionnaire", label: "Questionnaire", icon: <FaPoll /> },
    { id: "subscription", label: "Manage Subscription", icon: <FaRegCreditCard /> },
    { id: "assignment-control", label: "Assignment Control", icon: <FaCalendarCheck /> },
    { id: "appointmentControl", label: "Appointment Control", icon: <FaCalendarAlt /> },
    { id: "sleepReport", label: "Sleep Analytics", icon: <FaChartLine /> },
    { id: "master", label: "Master", icon: <FaDatabase />},
    { id: "audioLibrary", label: "Audio Library", icon: <FaHeadphones /> },
    { id: "sleepArticle", label: "Sleep Article", icon: <FaFileAlt/> },
    { id: "notification", label: "Notification", icon: <FaBell /> },
    { id: "feedback", label: "Feedback", icon: <MdFeedback /> },
    { id: "paymentHistory", label: "Payment History", icon: <FaMoneyBillWave /> },
    { id: "TestPatient", label: "Test-Patient", icon: <FaRegCreditCard /> }
  ];

  const providerMenu = [
    { id: "provider-dashboard", label: "Dashboard", icon: <FaTachometerAlt /> },
    { id: "availability", label: "My Availability", icon: <FaClock /> },
    { id: "appointment", label: "Appointments", icon: <FaCalendarCheck /> },
    { id: "patients", label: "My Patients", icon: <FaUserMd /> },
    { id: "sleepReport", label: "Sleep Analytics", icon: <FaChartLine /> },
    { id: "communication", label: "Communication", icon: <FaComments /> },
    { id: "notification", label: "Notification", icon: <FaBell /> },
    { id: "feedback", label: "Feedback", icon: <MdFeedback /> }
  ];

  const menuItems = role === "Admin" ? adminMenu : providerMenu;

  useEffect(() => {
    const path = location.pathname;
    const matchedKey = Object.keys(routeMap).find((key) => routeMap[key] === path);
    if (matchedKey) {
      setActiveItem(matchedKey);
      const parent = adminMenu.find((item) =>
        item.subItems?.some((sub) => sub.id === matchedKey)
      );
      if (parent) {
        setExpandedMenus((prev) =>
          prev.includes(parent.id) ? prev : [...prev, parent.id]
        );
      }
    }
  }, [location.pathname]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 768 && isOpen) {
        dispatch(toggleSidebar());
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, [dispatch, isOpen]);

  const handleMenuClick = (id, hasSubItems) => {
    if (hasSubItems) {
      setExpandedMenus((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    } else {
      setActiveItem(id);
      if (routeMap[id]) {
        navigate(routeMap[id]);
        if (window.innerWidth <= 768) {
          dispatch(toggleSidebar());
        }
      }
    }
  };

  const renderSubMenu = (subItems, parentId) => {
    if (!isOpen || !expandedMenus.includes(parentId)) return null;
    return (
      <ul className="submenu">
        {subItems.map(({ id, label, icon }) => (
          <li
            key={id}
            className={`submenu-item ${activeItem === id ? "active" : ""}`}
            onClick={() => {
              setActiveItem(id);
              if (routeMap[id]) {
                navigate(routeMap[id]);
                if (window.innerWidth <= 768) {
                  dispatch(toggleSidebar());
                }
              }
            }}
          >
            {icon && <span className="icon" title={!isOpen ? label : ""}>{icon}</span>}
            <span className="label">{label}</span>
          </li>
        ))}
      </ul>
    );
  };

  const renderMenu = () => (
    menuItems.map(({ id, label, icon, subItems }) => {
      const isActive = activeItem === id;
      const hasSubItems = !!subItems;

      return (
        <React.Fragment key={id}>
          <li
            className={`sidebar-item ${isActive ? "active" : ""}`}
            onClick={() => handleMenuClick(id, hasSubItems)}
            title={!isOpen ? label : ""}
          >
            <span className="icon" title={!isOpen ? label : ""}>{icon}</span>
            {isOpen && (
              <>
                <span className="label">{label}</span>
                {hasSubItems && (
                  <span className="arrow">{expandedMenus.includes(id) ? "▼" : "▶"}</span>
                )}
              </>
            )}
          </li>
          {hasSubItems && renderSubMenu(subItems, id)}
        </React.Fragment>
      );
    })
  );

  return (
    <>
      {isOpen && window.innerWidth <= 768 && (
        <div
          className="sidebar-overlay"
          onClick={() => dispatch(toggleSidebar())}
        />
      )}
      <div className={`sidebar-container ${isOpen ? "open" : "closed"}`}>
        <div className="sidebar-header" onClick={() => dispatch(toggleSidebar())}>
          <img
            src={logo}
            alt="Logo"
            className={isOpen ? "logo-icon" : "logo-icon-collapsed"}
          />
          {isOpen && <span className="admin-text">{role} Panel</span>}
        </div>
        <ul className="sidebar-links">{renderMenu()}</ul>
      </div>
    </>
  );
};

export default Sidebar;
