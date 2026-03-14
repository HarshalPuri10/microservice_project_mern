import { axiosInstance } from "../../../Interceptors/axiosInterceptor";
import ApiUrlConstant from "../../Common/Shared/Utils/UrlConstants";

const Service = {
  changePasswordCall: (data) => {
    return axiosInstance.post(ApiUrlConstant.changePasswordService(), data);
  }
};

export default Service;
