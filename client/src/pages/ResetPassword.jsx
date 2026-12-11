import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";
import AuthLayout, { Field } from "../components/AuthLayout";

const ResetPassword = () => {
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setMsg(""); setErr(""); setLoading(true);
    try {
      const res = await api.post("/auth/reset-password", { token, password });
      setMsg(res.data?.message || "Password reset successful");
      setTimeout(()=>navigate("/login"), 900);
    } catch (error) {
      setErr(error.response?.data?.message || "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout hero="Set new password" title="Reset Password" subtitle="Paste the token from your email and choose a new password." tabs={false}>
      <form onSubmit={submit} className="space-y-4">
        {msg && <div className="ci-success">{msg}</div>}
        {err && <div className="ci-error">{err}</div>}
        <Field label="Reset Token" icon="key">
          <input value={token} onChange={(e) => setToken(e.target.value)} required placeholder="Paste token from email" className="w-full rounded border border-outline-strong bg-surface pl-10 pr-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary" />
        </Field>
        <Field label="New Password" icon="lock">
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Enter new password" className="w-full rounded border border-outline-strong bg-surface pl-10 pr-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary" />
        </Field>
        <button className="ci-btn w-full" disabled={loading}>
          {loading ? "Resetting..." : "Update Password"}
        </button>
        <p className="text-center text-body-sm text-on-surface-muted pt-1">
          <Link to="/login" className="text-primary hover:underline">Back to Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default ResetPassword;