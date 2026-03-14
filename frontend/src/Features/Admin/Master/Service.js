import { axiosInstance } from "../../../Interceptors/axiosInterceptor";
import ApiUrlConstant from "../../Common/Shared/Utils/UrlConstants";

const Service = {
  addNewCategory: (data) => {
    return axiosInstance.post(ApiUrlConstant.addCategoryService(), data);
  },
  updateCategory: (data) => {
    return axiosInstance.put(ApiUrlConstant.updateCategorysService(), data);
  },
  getListCategory: (data) => {
    return axiosInstance.get(ApiUrlConstant.categoryListService(), {
      params: data
    });
  },
  updateStatusCategory: (data) => {
    return axiosInstance.put(ApiUrlConstant.updateCategoryStatusService(), data);
  },
  getByIdCategory: (data) => {
    return axiosInstance.get(ApiUrlConstant.getCategoryDetailsService(),{
      params: data
    } );
  },
  addNewSubCategory: (data) => {
    return axiosInstance.post(ApiUrlConstant.addSubCategoryService(), data);
  },
  updateSubCategory: (data) => {
    return axiosInstance.put(ApiUrlConstant.updateSubCategorysService(), data);
  },
  getListSubCategory: (data) => {
    return axiosInstance.get(ApiUrlConstant.subcategoryListService(), {
      params: data
    });
  },
  deleteSubCategory: (data) => {
    return axiosInstance.put(ApiUrlConstant.updateSubCategoryStatusService(), data);
  },
  getByIdSubCategory: (data) => {
    return axiosInstance.get(ApiUrlConstant.getSubCategoryDetailsService(),{
      params: data
    } );
  }
};

export default Service;
