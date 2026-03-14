// routes/adminRoutes.js
import React from "react";
import { withRole } from "../Utils/WithRole";
import AdminDashboard from "../../../Dashboard/AdminDashboard/AdminDashboard";
import AdminProvider from "../../../Admin/UserManagement/Provider/List";
import AddUpdateProvider from "../../../Admin/UserManagement/Provider/AddEdit";
import ViewDetailsProvider from "../../../Admin/UserManagement/Provider/ViewDetails";
import Questionnaire from "../../../Admin/Questionniare/ListQuestions/Questionnaire";
import AddUpdateQuestions from "../../../Admin/Questionniare/AddUpdateQuestions/AddUpdateQuestions";
import SubscriptionList from "../../../Admin/Subscription/SubscriptionList";
import AssignmentControl from "../../../Admin/AssigmentControl/ListControl/AssignmentControl";
import TestPatient from "../../../Admin/UserManagement/Patient/TestPatient";
import Master from "../../../Admin/Master/Master";
import AudioLibrary from "../../../Admin/AudioLibrary/AudioLibrary";
import SleepArticle from "../../../Admin/SleepArticle/SleepArticle";
import SubscriptionHistory from "../../../Admin/PaymentHistory/PatientPurchased";
import PurchasedPlanHistory from "../../../Admin/PaymentHistory/SubscriptionHistory";

const rawAdminRoutes = [
  { path: "/admin-dashboard", element: <AdminDashboard /> },
  {
    path: "/providers",
    element: <AdminProvider />,
    children: [
      { path: "add-provider", element: <AddUpdateProvider /> },
      { path: "edit-provider/:userId", element: <AddUpdateProvider /> },
      { path: "view-provider/:userId", element: <ViewDetailsProvider /> }
    ]
  },
  {
    path: "/questionnaire",
    element: <Questionnaire />,
    children: [
      { path: "add-question", element: <AddUpdateQuestions /> },
      { path: "edit-question/:id", element: <AddUpdateQuestions /> }
    ]
  },
  {
    path: "/subscription",
    element: <SubscriptionList />
  },
  {
    path: "/payment-history",
    element: <SubscriptionHistory />,
    children: [
      { path: "subscription-history/:userId", element: <PurchasedPlanHistory /> }
    ]
  },
  {
    path: "/assignment-control",
    element: <AssignmentControl />
  },
  { path: "/TestPatient", element: <TestPatient /> },
  { path: "/master", element: <Master /> },
  { path: "/audio-library", element: <AudioLibrary/> },
  { path: "/sleep-article", element: <SleepArticle/> }


];

const AdminRoute = withRole("Admin", rawAdminRoutes);
export default AdminRoute;
