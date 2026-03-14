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
  getListproviderPatient: (data) => {
    return axiosInstance.get(ApiUrlConstant.providerPatientServcie(), {
      params: data
    });
  },
  getSpo2GraphData: (data) => {
    return axiosInstance.get(ApiUrlConstant.spo2GraphDataService(), {
      params: data
    });
  },
  listSleepDiary: (data) => {
    return axiosInstance.get(ApiUrlConstant.listPatientSleepDiary(), {
      params: data
    });
  },
  sleepStageGraph: (data) => {
    return axiosInstance.get(ApiUrlConstant.remAnalysis(), {
      params: data
    });
  },
  snoreHealthGraph: (data) => {
    return axiosInstance.get(ApiUrlConstant.snoreHealth(), {
      params: data
    });
  },
  snoreAnalyze: (data) => {
    return axiosInstance.get(ApiUrlConstant.sleepAnalysisCount(), {
      params: data
    });
  },
  hupnosMaskGraph: (data) => {
    return axiosInstance.get(ApiUrlConstant.hupnosMaskService(), {
      params: data
    });
  },
  osaRiskreport : (data) => {
    return axiosInstance.get(ApiUrlConstant.osaRiskService(), {
      params: data
    });
  },
  mallampatiReport : (data) => {
    return axiosInstance.get(ApiUrlConstant.mallampatiService(), {
      params: data
    });
  }
};

export default Service;
