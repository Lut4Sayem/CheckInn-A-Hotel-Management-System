import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";
import AuthLayout, { Field } from "../components/AuthLayout";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    setErr("");
    setLoading(true);

    try {
      const res = await api.post("/auth/request-password-reset", { email });
      setMsg(res.data?.message || "If the email exists, a reset token has been sent.");

      // ✅ redirect to reset page
      setTimeout(() => navigate("/reset-password"), 600);
    } catch (error) {
      setErr(error.response?.data?.message || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout hero="Forgot password?" title="Forgot Password" subtitle="Enter your email and we will send you a reset token.">
      <form onSubmit={submit} className="space-y-5">
        {msg && <div className="ci-success">{msg}</div>}
        {err && <div className="ci-error">{err}</div>}
        <Field label="Email" icon="mail">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="Enter your registered email" className="w-full rounded border border-outline-strong bg-surface pl-10 pr-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary" />
        </Field>
        <button className="ci-btn w-full" disabled={loading}>
          {loading ? "Sending..." : "Send reset token"}
        </button>
        <p className="text-center text-body-sm text-on-surface-muted pt-1">
          Already have a reset token? <Link to="/reset-password" className="text-primary font-medium hover:underline">Reset password</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default ForgotPassword;