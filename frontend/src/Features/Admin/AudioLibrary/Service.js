import { axiosInstance } from "../../../Interceptors/axiosInterceptor";
import ApiUrlConstant from "../../Common/Shared/Utils/UrlConstants";

const Service = {
  addNewAudioLib: (data) => {
    return axiosInstance.post(ApiUrlConstant.addAudioLibService(), data);
  },
  updateAudioLib: (data) => {
    return axiosInstance.put(ApiUrlConstant.updateAudioLibsService(), data);
  },
  getListAudioLib: (data) => {
    return axiosInstance.get(ApiUrlConstant.AudioLibListService(), {
      params: data
    });
  },
  deleteAudioLib: (data) => {
    return axiosInstance.put(ApiUrlConstant.updateAudioLibStatusService(), data);
  },
  getByIdAudioLib: (data) => {
    return axiosInstance.get(ApiUrlConstant.getAudioLibDetailsService(),{
      params: data
    } );
  },
  getListCategory: (data) => {
    return axiosInstance.get(ApiUrlConstant.categoryListService(), {
      params: data
    });
  },
  getListSubCategory: (data) => {
    return axiosInstance.get(ApiUrlConstant.subcategoryListService(), {
      params: data
    });
  }
};

export default Service;
