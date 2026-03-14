import { axiosInstance } from "../../../Interceptors/axiosInterceptor";
import ApiUrlConstant from "../../Common/Shared/Utils/UrlConstants";

const Service = {
  allRatingReviewList: (data) => {
    return axiosInstance.get(ApiUrlConstant.listAllfeedback(), {
      params: data
    });
  },
  updateCommentService: (data) => {
    return axiosInstance.post(ApiUrlConstant.commentFeedback(), data);
  }
};

export default Service;
