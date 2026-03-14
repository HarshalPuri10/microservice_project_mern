import { axiosInstance } from "../../../Interceptors/axiosInterceptor";
import ApiUrlConstant from "../../Common/Shared/Utils/UrlConstants";

const Service = {
  getListProviders: (data) => {
    return axiosInstance.get(ApiUrlConstant.providerListService(), {
      params: data
    });
  },
  addEditProvider: (data) => {
    return axiosInstance.post(ApiUrlConstant.addEditProviderService(), data);
  },
  getByIdProvider: (data) => {
    return axiosInstance.get(ApiUrlConstant.getByIdProviderService(), {
      params: data
    });
  },
  getProviderSlots: (data) => {
    return axiosInstance.get(ApiUrlConstant.providerSlotListService(), {
      params: data
    });
  },
  deleteProvider: (data) => {
    return axiosInstance.put(ApiUrlConstant.deleteProviderService(), data);
  },
  patientInvitation: (data) => {
    return axiosInstance.post(ApiUrlConstant.patientInvitationService(), data);
  },
  getListSpeciality: (data) => {
    return axiosInstance.get(ApiUrlConstant.specialityListService(), {
      params: data
    });
  },
  getListState: (data) => {
    return axiosInstance.get(ApiUrlConstant.stateListService(), {
      params: data
    });
  },

  // For Video calling apis
  getVideoSession: (data) => {
    return axiosInstance.post(
      ApiUrlConstant.videocallGetSessionService(),
      data
    );
  },
  getUserToken: (data) => {
    return axiosInstance.post(
      ApiUrlConstant.videocallGenerateTokenService(),
      data
    );
  },
  manageVideoCallHistory: (data) => {
    return axiosInstance.post(
      ApiUrlConstant.videocallHistoryService(),
      data
    );
  },
  chatVideoCallHistory: (data) => {
    return axiosInstance.post(
      ApiUrlConstant.videocallChatMessageService(),
      data
    );
  },
  getByCallId: (data) => {
  return axiosInstance.get(ApiUrlConstant.videocallChatByCallIdService,{
    params: data
  });
  },
  videoCallNoteHistory: (data) => {
    return axiosInstance.post(
      ApiUrlConstant.videocallNoteHistoryService(),
      data
    );
  },

  fetchAllChatHistory: (data) => {
    return axiosInstance.get(
      ApiUrlConstant.getAllChatHistoryService(),
      data
    );
  },

  saveProviderAvailability: (data) => {
    return axiosInstance.post(ApiUrlConstant.providerAvailability(), data);
  },

  getAITranscription: (data) => {
    return axiosInstance.get(ApiUrlConstant.getAITanscriptionService(), {
      params: data
    });
  },
  addAIDiagnosisAPI: (data) => {
    return axiosInstance.post(ApiUrlConstant.addAIDiagnosis(), data);
  },
  createConversation: (data) => {
    return axiosInstance.post(ApiUrlConstant.createChatRoomService(), data);
  },
  verifyEmailOtpService: (data) => {
    return axiosInstance.post(ApiUrlConstant.verifyEmailOtp(), data);
  }
};

export default Service;
