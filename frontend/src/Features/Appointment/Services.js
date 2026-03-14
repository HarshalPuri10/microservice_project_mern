import { axiosInstance } from "../../Interceptors/axiosInterceptor";
import ApiUrlConstant from "../Common/Shared/Utils/UrlConstants";

const Service = {
  getAllAppointmentList: (data) => {
    return axiosInstance.get(ApiUrlConstant.allAppointmentList(), {
      params: data
    });
  },
  appointmentDetails: (data) => {
    return axiosInstance.get(ApiUrlConstant.appointmentDetails(), {
      params: data
    });
  },
  cancelAppointment: (data) => {
     return axiosInstance.post(ApiUrlConstant.cancelAppointment(),data );
  },
  addDiagnosisAPI: (data) => {
    return axiosInstance.post(ApiUrlConstant.addDiagnosis(), data);
  },
  updateDiagnosisAPI: (data) => {
    return axiosInstance.put(ApiUrlConstant.updateDiagnosis(), data);
  },
  deleteDiagnosisAPI: (data) => {
    return axiosInstance.post(ApiUrlConstant.deleteDiagnosis(), data );
  },
  listDiagnosisAPI: (data) => {
    return axiosInstance.get(ApiUrlConstant.listAppointment(), {
      params: data
    });
  },
  monthlyAvailability: (data) => {
    return axiosInstance.get(ApiUrlConstant.getProviderMonthlyAvailableDates(), {
      params: data
    });
  },
  providerSlotsAvailability: (data) => {
    return axiosInstance.get(ApiUrlConstant.getProviderDateAvailableSlots(), {
      params: data
    });
  },
  addAIDiagnosisAPI: (data) => {
    return axiosInstance.post(ApiUrlConstant.addAIDiagnosis(), data);
  },
  updateAIDiagnosisAPI: (data) => {
    return axiosInstance.post(ApiUrlConstant.updateAIDiagnosis(), data);
  },
  deleteAIDiagnosisAPI: (data) => {
    return axiosInstance.post(ApiUrlConstant.deleteAIDiagnosis(), data );
  },
  listAIDiagnosisAPI: (data) => {
    return axiosInstance.get(ApiUrlConstant.listAIDiagnosis(), {
      params: data
    });
  }
};

export default Service;
