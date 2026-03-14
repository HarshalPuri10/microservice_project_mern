import React from "react";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { withRole } from "../Utils/WithRole";
import ProviderDashboard from "../../../Dashboard/ProviderDashboard/ProviderDashboard";
import Profile from "../../../Provider/Profile/Profile";
import ProviderEdit from "../../../Provider/Profile/ProviderEdit";
import Availability from "../../../Provider/Availability/Availability";
import Communication from "../../../Provider/Communication/ChatHistory";

const rawProviderRoutes = [
  { path: "/provider-dashboard", element: <ProviderDashboard /> },
  { path: "/provider-profile", element: <Profile /> },
  { path: "/provider-Edit/:userId", element: <ProviderEdit /> },
  {
    path: "/availability",
    element: (
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <Availability />
      </LocalizationProvider>
    )
  },
  { path: "/communication", element: <Communication /> }
];

const ProviderRoute = withRole("Provider", rawProviderRoutes);
export default ProviderRoute;
