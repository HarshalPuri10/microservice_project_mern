import { axiosInstance } from "../../../Interceptors/axiosInterceptor";
import ApiUrlConstant from "../../Common/Shared/Utils/UrlConstants";

const Service = {
  addNewSleepArticle: (data) => {
    return axiosInstance.post(ApiUrlConstant.addSleepArticleService(), data);
  },
  updateSleepArticle: (data) => {
    return axiosInstance.put(ApiUrlConstant.updateSleepArticlesService(), data);
  },
  getListSleepArticle: (data) => {
    return axiosInstance.get(ApiUrlConstant.sleepArticleListService(), {
      params: data
    });
  },
  deleteSleepArticle: (data) => {
    return axiosInstance.put(ApiUrlConstant.updateSleepArticleStatusService(), data);
  }
};

export default Service;
