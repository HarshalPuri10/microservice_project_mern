import React, { useEffect, useState } from "react";

const EmailVerification = ({ onSubmit, loading }) => {
  const [otp, setOtp] = useState("");

  // ✅ ESC KEY DISABLE
  useEffect(() => {
    const blockEsc = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
      }
    };
    document.addEventListener("keydown", blockEsc);
    return () => document.removeEventListener("keydown", blockEsc);
  }, []);

  const handleChange = (i, val) => {
    if (!/^[0-9]?$/.test(val)) return;
    setOtp((prev) => {
      const arr = prev.split("");
      arr[i] = val;
      return arr.join("").padEnd(4, "");
    });

    if (val && document.getElementById(`otp-input-${i + 1}`)) {
      document.getElementById(`otp-input-${i + 1}`).focus();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (otp.length === 4 && onSubmit) onSubmit(otp);
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        zIndex: 99999,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        pointerEvents: "auto"
      }}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: "16px",
          padding: "32px",
          width: 360,
          textAlign: "center"
        }}
        onClick={(e) => e.stopPropagation()} // ✅ OUTSIDE CLICK BLOCK
      >
        <h2 style={{ color: "#7c3aed" }}>Enter OTP code</h2>
        <p>Verification Code Sent to your email address.</p>

        <form onSubmit={handleSubmit}>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", marginBottom: 24 }}>
            {[0,1,2,3].map((i) => (
              <input
                key={i}
                id={`otp-input-${i}`}
                type="text"
                maxLength={1}
                value={otp[i] || ""}
                onChange={(e) => handleChange(i, e.target.value)}
                style={{
                  width: 42,
                  height: 42,
                  fontSize: 22,
                  textAlign: "center",
                  border: "1px solid #ccc",
                  borderRadius: 6
                }}
                autoFocus={i === 0}
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={otp.length !== 4 || loading}
            style={{
              background: "#7c3aed",
              color: "#fff",
              border: "none",
              width: "100%",
              padding: "10px",
              borderRadius: 6,
              fontSize: 16,
              cursor: "pointer",
              opacity: otp.length !== 4 || loading ? 0.6 : 1
            }}
          >
            {loading ? "Verifying..." : "Submit"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EmailVerification;
