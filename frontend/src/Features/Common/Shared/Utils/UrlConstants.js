import { apiUrl } from "../../../../Utils/Environment";

const ApiUrlConstant = {
  /* Auth */
  loginService: () => `${apiUrl}/auth-service/auth/login`,
  forgotPassewordService: () => `${apiUrl}/auth-service/auth/forgot-password`,
  logoutService: () => `${apiUrl}/logout`,
  optSendService: () => `${apiUrl}/auth-service/auth/sent-otp`,
  verifyOtpService: () => `${apiUrl}/auth-service/auth/vertify-otp`,
  resetPasswordService: () => `${apiUrl}/auth-service/auth/reset-password`,
  providerListService: () => `${apiUrl}/auth-service/auth/get-user-list`,
  addEditProviderService: () => `${apiUrl}/auth-service/auth/add-update-user-profile`,
  getByIdProviderService: () => `${apiUrl}/auth-service/auth/get-user`,
  deleteProviderService: () => `${apiUrl}/auth-service/auth/update-profile-status`,
  patientInvitationService: () => `${apiUrl}/auth-service/auth/invite-patient`,
  providerSlotListService: () => `${apiUrl}/auth-service/auth/get-provider-slots`,
  /* State/Speciality */
  specialityListService: () => `${apiUrl}/auth-service/auth/get-all-specialities`,
  stateListService: () => `${apiUrl}/auth-service/auth/get-all-state`,
  /* Login-Logs */
  loginLogsService: () => `${apiUrl}/logs-service/logs/login-logs`,
  /* Questionnaire  */
  addQuestionService: () => `${apiUrl}/questionnaire-service/questionnaire/add-questions`,
  updateQuestionsService: () => `${apiUrl}/questionnaire-service/questionnaire/update-questions`,
  questionListService: () => `${apiUrl}/questionnaire-service/questionnaire/list-questions`,
  updateQuestionStatusService: () => `${apiUrl}/questionnaire-service/questionnaire/delete-activate-deactivate-questions`,
  getQuestionDetailsService: () => `${apiUrl}/questionnaire-service/questionnaire/get-questions-by-id`,
  /* Subscriptions */
  addUpdatePlanService: () => `${apiUrl}/subscription-service/subscription/add-update-plan`,
  listAllPlansService: () => `${apiUrl}/subscription-service/subscription/all-plan-list`,
  managePlanService: () => `${apiUrl}/subscription-service/subscription/delete-activate-deactivate-plan`,
  getIdByPlanService: () => `${apiUrl}/subscription-service/subscription/get-plan-by-id`,
  /* Payment */
  getAllPaymentHistory: () => `${apiUrl}/subscription-service/subscription/get-all-transaction-list`,
  /* Video Calling */
  videocallGetSessionService: () => `${apiUrl}/videocalling-service/videocalling/get-session`,
  videocallGenerateTokenService: () => `${apiUrl}/videocalling-service/videocalling/generate-token`,
  videocallHistoryService: () => `${apiUrl}/videocalling-service/videocalling/manage-call-hitory`,
  videocallChatMessageService: () => `${apiUrl}/videocalling-service/videocalling/send-message`,
  videocallChatByCallIdService: () => `${apiUrl}/videocalling-service/videocalling/all-messages`,
  videocallNoteHistoryService: () => `${apiUrl}/videocalling-service/videocalling/save-call-notes`,
  getAllChatHistoryService: () => `${apiUrl}/videocalling-service/videocalling/get-conversation-list`,
  createChatRoomService: () => `${apiUrl}/videocalling-service/videocalling/create-conversation`,
  /* Provider-Availability */
  providerAvailability: () => `${apiUrl}/auth-service/auth/save-provider-availability`,
  /* Assignment-Control */
  assignExpert: () => `${apiUrl}/appointment-service/appointment/assign-expert`,
  allAssigmentsList: () => `${apiUrl}/appointment-service/appointment/all-assignment-list`,
  detailsById: () => `${apiUrl}/appointment-service/appointment/getId-by-request-details`,
 /* Appointment */
 allAppointmentList: () => `${apiUrl}/appointment-service/appointment/appointment-list-for-admin-provider`,
 appointmentDetails: () => `${apiUrl}/appointment-service/appointment/view-appointment-details`,
 cancelAppointment: () => `${apiUrl}/appointment-service/appointment/cancel-appointment`,
 /* Diagnosis */
 addDiagnosis: () => `${apiUrl}/appointment-service/appointment/add-diagnosis`,
 updateDiagnosis: () => `${apiUrl}/appointment-service/appointment/update-diagnosis`,
 deleteDiagnosis: () => `${apiUrl}/appointment-service/appointment/delete-diagnosis`,
 listAppointment: () => `${apiUrl}/appointment-service/appointment/list-appointment-diagnosis`,
 /* Feedback */
 listAllfeedback: () => `${apiUrl}/appointment-service/appointment/feedback-list`,
 commentFeedback: () => `${apiUrl}/appointment-service/appointment/update-feedback`,
  /* Notification */
 listAllNotification: () => `${apiUrl}/common-service/common/get-all-notification`,
 markNotificationAsRead: () => `${apiUrl}/common-service/common/mark-notification-read`,
 allUnreadNotiCount: () => `${apiUrl}/common-service/common/get-unread-notio-count`,
 markAllNotiAsRead: () => `${apiUrl}/common-service/common//mark-all-notification-read`,
  /* Audio-Master-Category */
  addCategoryService: () => `${apiUrl}/common-service/common/add-category`,
  updateCategorysService: () => `${apiUrl}/common-service/common/update-category`,
  categoryListService: () => `${apiUrl}/common-service/common/list-all-category`,
  updateCategoryStatusService: () => `${apiUrl}/common-service/common/status-update-category`,
  getCategoryDetailsService: () => `${apiUrl}/common-service/common/category-details-by-Id`,
  /* Audio-Master-Category */
  addSubCategoryService: () => `${apiUrl}/common-service/common/add-sub-category`,
  updateSubCategorysService: () => `${apiUrl}/common-service/common/update-sub-category`,
  subcategoryListService: () => `${apiUrl}/common-service/common/list-all-sub-category`,
  updateSubCategoryStatusService: () => `${apiUrl}/common-service/common/status-update-sub-category`,
  getSubCategoryDetailsService: () => `${apiUrl}/common-service/common/sub-category-details-by-Id`,
  /* Audio-Library */
  addAudioLibService: () => `${apiUrl}/common-service/common/add-audio-lib`,
  updateAudioLibsService: () => `${apiUrl}/common-service/common/update-audio-lib`,
  AudioLibListService: () => `${apiUrl}/common-service/common/list-all-audio-lib`,
  updateAudioLibStatusService: () => `${apiUrl}/common-service/common/update-audio-lib-status`,
  getAudioLibDetailsService: () => `${apiUrl}/common-service/common/audio-lib-details-by-Id`,
 /* Sleep-Article */
  addSleepArticleService: () => `${apiUrl}/common-service/common/add-sleep-article`,
  updateSleepArticlesService: () => `${apiUrl}/common-service/common/update-sleep-article`,
  sleepArticleListService: () => `${apiUrl}/common-service/common/list-all-sleep-article`,
  updateSleepArticleStatusService: () => `${apiUrl}/common-service/common/update-sleep-article-status`,
  getSleepArticleDetailsService: () => `${apiUrl}/common-service/common/sleep-article-details-by-Id`,
  /*Provider-Monthly-Availability*/
  getProviderMonthlyAvailableDates: () => `${apiUrl}/appointment-service/appointment/availability-monthly`,
  getProviderDateAvailableSlots: () => `${apiUrl}/appointment-service/appointment/provider-available-slot`,
  /*Provider-Admin-Dashboard*/
  adminDashboadrServcie: () => `${apiUrl}/appointment-service/appointment/admin-dashboard`,
  providerDashboadrServcie: () => `${apiUrl}/appointment-service/appointment/provider-dashboard`,
  /*Provider-Patient-List*/
  providerPatientServcie: () => `${apiUrl}/appointment-service/appointment/provider-patient-list`,
  /*Change-password */
  changePasswordService: () => `${apiUrl}/auth-service/auth/change-password`,
  /*File-Upload-Get */
  uploadFileServcie: () => `${apiUrl}/common-service/common/upload-documents`,
  generateFileUrlServcie: () => `${apiUrl}/common-service/common/get-signed-url`,
   /* Diagnosis */
 addAIDiagnosis: () => `${apiUrl}/appointment-service/appointment/add-ai-diagnosis`,
 updateAIDiagnosis: () => `${apiUrl}/appointment-service/appointment/update-ai-diagnosis`,
 deleteAIDiagnosis: () => `${apiUrl}/appointment-service/appointment/delete-ai-diagnosis`,
 listAIDiagnosis: () => `${apiUrl}/appointment-service/appointment/list-ai-diagnosis`,
 getAITanscriptionService: () => `${apiUrl}/videocalling-service/videocalling/ai-call-transcription`,
 /* Spo2 Graph */
 spo2GraphDataService: () => `${apiUrl}/common-service/common/spo2-graph`,
 /*Sleep Diary */
 listPatientSleepDiary: () => `${apiUrl}/questionnaire-service/questionnaire/list-pre-post-assess-diary`,
 /*Sleep Report*/
 remAnalysis: () => `${apiUrl}/questionnaire-service/questionnaire/sleep-stage-graph`,
 snoreHealth: () => `${apiUrl}/questionnaire-service/questionnaire/snore-health-stage-graph`,
 sleepAnalysisCount: () => `${apiUrl}/questionnaire-service/questionnaire/latest-diary-record`,

 /* Payment-Subscription-History */
   getAllSubscriptionHistory: () => `${apiUrl}/subscription-service/subscription/get-all-user-subscription-list`,
   getPatientSubscription: () => `${apiUrl}/subscription-service/subscription/get-user-subscription-history`,
   patientAllTransaction: () => `${apiUrl}/subscription-service/subscription/patient-transaction-list`,
   /*Verify Email */
    verifyEmailOtp: () => `${apiUrl}/auth-service/auth/verify-otp-email-update`,
    /*Hupnos-Mask-graph */
    hupnosMaskService: () => `${apiUrl}/questionnaire-service/questionnaire/get-mask-data`,
    /*OSA Risk Report */
    osaRiskService: () => `${apiUrl}/questionnaire-service/questionnaire/get-osa-report`,
    /*Mallampati Report */
    mallampatiService: () => `${apiUrl}/questionnaire-service/questionnaire/get-mallampati-report`
};

export default ApiUrlConstant;
