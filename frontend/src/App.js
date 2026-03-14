import React from "react";
import { RouterProvider } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import getRoutesConfig from "./Features/Common/Shared/Utils/routesConfig";
import GlobalLoader from "./Features/Common/Shared/Components/Loader/GlobalLoader";

function App() {
  const routesConfig = getRoutesConfig();


  /* Intial Page for routing feature */
  return (
    <div>
      <GlobalLoader />
      <RouterProvider router={routesConfig} />
      <ToastContainer />
    </div>
  );
}

export default App;
