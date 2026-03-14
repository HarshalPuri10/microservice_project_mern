// routes/commonRoutes.js
import React from "react";
import ChangePassword from "../../../Authentication/ChangePassword/ChangePassword";
import ErrorComponent from "../Components/ErrorPage/ErrorComponent";
import AppointmentList from "../../../Appointment/List/AppointmentList";
import AppointmentDetails from "../../../Appointment/Details/AppointmentDetails";
import CalendarScheduler from "../../../Appointment/Calender/CalendarScheduler";
import Notification from "../../../Notification/Notification";
import FeedBack from "../../../Admin/Feedback/Feedback";
import AdminPatient from "../../../Admin/UserManagement/Patient/List";
import AddUpdatePatient from "../../../Admin/UserManagement/Patient/AddEdit";
import ViewDetailsPatient from "../../../Admin/UserManagement/Patient/ViewDetails";
import SleepReport from "../../../PatientSleepReport/SleepReport";

const CommonRoute = [
  { path: "/change-password", element: <ChangePassword /> },
  { path: "/notification", element: <Notification />},
  { path: "/calendar-scheduler", element: <CalendarScheduler />},
  { path: "/appointment", element: <AppointmentList />,
    children: [
      { path: "details/:appointmentId", element: <AppointmentDetails /> }
    ]
   },
   {
    path: "/feedback",
    element: <FeedBack />
  },
  {
    path: "/patients",
    element: <AdminPatient />,
     children: [
      { path: "add-patient", element: <AddUpdatePatient /> },
      { path: "edit-patient/:userId", element: <AddUpdatePatient /> },
      { path: "view-patient/:userId", element: <ViewDetailsPatient /> }
    ]
  },
  {path:"/patient-sleep-report", element:<SleepReport/>},
  { path: "/unauthorized", element: <ErrorComponent /> }
];

export default CommonRoute;
