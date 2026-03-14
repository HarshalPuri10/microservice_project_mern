import React from "react";
import Service from "./Service";
import { useNavigate } from "react-router-dom";
import showToast from "../../Common/Shared/Utils/ToastNotification";
import DynamicForm from "../../Common/Shared/Components/Form/DynamicForm";
import { useSelector } from 'react-redux';

const ChangePassword = () => {
  const navigate = useNavigate();
  const userInfo = useSelector((state) => state?.auth?.user?.userData);
  const fields = [
    {
      name: "oldPassword",
      label: "Old Password",
      type: "password",
      required: true,
      placeholder: "Old Password"
    },
    {
      name: "newPassword",
      label: "New Password",
      type: "password",
      required: true,
      placeholder: "New Password"
    },
    {
      name: "confirmPassword",
      label: "Confirm Password",
      type: "password",
      required: true,
      placeholder: "Confirm Password"
    }
  ];

  const buttons = [{ label: "Submit", type: "submit" }];

  const handleSubmit = async (data) => {
    try {
      let reqData = {
        id: userInfo?._id,
        old_password: data?.oldPassword,
        new_password: data?.newPassword
      };
      const response = await Service.changePasswordCall(reqData);
      if (response?.status === 200) {
        if (response?.data?.role === "Admin") {
          navigate("/admin-dashboard");
        } else {
          navigate("/provider-dashboard");
        }
        showToast("success", response?.message);
      } else {
        showToast("error", response?.message);
      }
    } catch (err) {
      showToast("error", err?.response?.message || "Failed to resend OTP");
    }
  };

  return (
    <div className="change-password-container d-flex justify-content-center">
      <div className="form-container form-cp-container">
        <h2 className="form-title">Change Password Form</h2>
        <DynamicForm
          fields={fields}
          onSubmit={handleSubmit}
          buttons={buttons}
        />
      </div>
    </div>
  );
};

export default ChangePassword;
