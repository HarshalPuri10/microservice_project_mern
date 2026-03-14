import { axiosInstance } from "../../Interceptors/axiosInterceptor";
import ApiUrlConstant from "../Common/Shared/Utils/UrlConstants";

const Service = {
  adminDashboardAPI: (data) => {
    return axiosInstance.get(ApiUrlConstant.adminDashboadrServcie(), data);
  },
  providerDashboardAPI: (data) => {
    return axiosInstance.get(ApiUrlConstant.providerDashboadrServcie(), {
      params:data
    });
  }
};

export default Service;
