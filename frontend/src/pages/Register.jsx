import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import FileInput from "../components/FileInput";
import { Notice } from "../components/States";
import { CheckIcon, EyeClosedIcon, EyeOpenIcon } from "../components/Icons";
import useAuth from "../hooks/useAuth";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { getErrorMessage, getErrorStatus } from "../services/api";
import { authApi } from "../services/endpoints";
import "./Register.css";

const USERNAME_PATTERN = /^[a-zA-Z0-9_.]+$/;
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
const OTP_PATTERN = /^\d{6}$/;
const RESEND_COOLDOWN_SECONDS = 30;

const isValidEmail = (value) => EMAIL_PATTERN.test(value.trim());

const Register = () => {
    useDocumentTitle("Create account");

    const navigate = useNavigate();
    const { register, login } = useAuth();

    const [form, setForm] = useState({
        fullName: "",
        username: "",
        email: "",
        password: ""
    });
    const [avatar, setAvatar] = useState(null);
    const [coverImage, setCoverImage] = useState(null);
    const [reveal, setReveal] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    // Email OTP verification state
    const [otpSent, setOtpSent] = useState(false);
    const [otpEmail, setOtpEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [emailVerified, setEmailVerified] = useState(false);
    const [sendingOtp, setSendingOtp] = useState(false);
    const [verifyingOtp, setVerifyingOtp] = useState(false);
    const [resendCooldown, setResendCooldown] = useState(0);
    const [otpFeedback, setOtpFeedback] = useState(null);

    // Latest email typed by the user, used to ignore responses for a stale address
    const latestEmailRef = useRef("");

    const normalizedEmail = () => form.email.trim().toLowerCase();

    const resetOtpFlow = () => {
        setOtpSent(false);
        setOtpEmail("");
        setOtp("");
        setEmailVerified(false);
        setResendCooldown(0);
        setOtpFeedback(null);
    };

    // Tick the resend cooldown down to zero. The timeout is cleared on unmount.
    useEffect(() => {
        if (resendCooldown <= 0) return undefined;
        const timeout = setTimeout(() => setResendCooldown((value) => value - 1), 1000);
        return () => clearTimeout(timeout);
    }, [resendCooldown]);

    // Keep a ref of the latest email the user typed, so async OTP responses can
    // detect that the address changed while a request was in flight.
    useEffect(() => {
        latestEmailRef.current = form.email;
    }, [form.email]);

    const update = (key) => (event) => {
        const { value } = event.target;
        setForm((current) => ({ ...current, [key]: value }));
        setFieldErrors((current) => ({ ...current, [key]: "" }));
        if (key === "email") resetOtpFlow();
    };

    const validate = () => {
        const errors = {};

        if (!form.fullName.trim()) errors.fullName = "Full name is required";
        if (!USERNAME_PATTERN.test(form.username.trim())) {
            errors.username = "Letters, numbers, dots and underscores only";
        }
        if (!isValidEmail(form.email)) errors.email = "Enter a valid email address";
        if (form.password.length < 8) errors.password = "Use at least 8 characters";
        if (!avatar) errors.avatar = "An avatar is required";

        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSendOtp = async () => {
        if (sendingOtp || emailVerified || resendCooldown > 0) return;

        const email = normalizedEmail();

        if (!email) {
            setFieldErrors((current) => ({ ...current, email: "Enter your email first" }));
            return;
        }
        if (!isValidEmail(email)) {
            setFieldErrors((current) => ({ ...current, email: "Enter a valid email address" }));
            return;
        }

        setSendingOtp(true);
        setOtpFeedback(null);
        try {
            await authApi.sendEmailOTP(email);

            // The user may have typed a different email while this was in flight.
            if (latestEmailRef.current.trim().toLowerCase() !== email) return;

            setOtpSent(true);
            setOtpEmail(email);
            setOtp("");
            setResendCooldown(RESEND_COOLDOWN_SECONDS);
            setOtpFeedback({
                tone: "success",
                text: `We emailed a 6-digit code to ${email}. It expires in 10 minutes.`
            });
        } catch (err) {
            console.error("Send OTP failed:", err);
            const status = getErrorStatus(err);
            if (status === 409) {
                setOtpFeedback({
                    tone: "error",
                    text: "That email is already registered. Try signing in instead."
                });
            } else {
                setOtpFeedback({
                    tone: "error",
                    text: getErrorMessage(err, "Could not send the code. Please try again.")
                });
            }
        } finally {
            setSendingOtp(false);
        }
    };

    const handleOtpChange = (event) => {
        const value = event.target.value.replace(/\D/g, "").slice(0, 6);
        setOtp(value);
        setOtpFeedback((current) => (current?.tone === "error" ? null : current));
    };

    const handleVerifyOtp = async () => {
        if (verifyingOtp || emailVerified) return;
        if (!otpEmail) return;

        if (!OTP_PATTERN.test(otp)) {
            setOtpFeedback({ tone: "error", text: "Enter the 6-digit code from your email." });
            return;
        }

        setVerifyingOtp(true);
        setOtpFeedback(null);
        try {
            await authApi.verifyEmailOTP(otpEmail, otp);

            if (latestEmailRef.current.trim().toLowerCase() !== otpEmail) return;

            setEmailVerified(true);
            setOtpFeedback({
                tone: "success",
                text: "Email verified. You can create your channel now."
            });
            setError("");
        } catch (err) {
            console.error("Verify OTP failed:", err);
            const status = getErrorStatus(err);
            if (status === 404) {
                setOtpFeedback({
                    tone: "error",
                    text: "We could not find a code for this email. Request a new one."
                });
            } else if (status === 409) {
                setOtpFeedback({
                    tone: "error",
                    text: "That email is already registered. Try signing in instead."
                });
            } else {
                setOtpFeedback({
                    tone: "error",
                    text: getErrorMessage(err, "That code is invalid or has expired.")
                });
            }
        } finally {
            setVerifyingOtp(false);
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (submitting) return;

        setError("");
        if (!validate()) return;

        if (!emailVerified || otpEmail !== normalizedEmail()) {
            setError("Please verify your email address before creating your account.");
            setOtpFeedback({
                tone: "error",
                text: otpSent
                    ? "Enter the code we emailed you and press Verify."
                    : "Send a verification code to your email, then enter it above."
            });
            return;
        }

        const payload = new FormData();
        payload.append("fullName", form.fullName.trim());
        payload.append("username", form.username.trim());
        payload.append("email", form.email.trim());
        payload.append("password", form.password);
        payload.append("avatar", avatar);
        if (coverImage) payload.append("coverImage", coverImage);

        setSubmitting(true);
        try {
            await register(payload);
            // the backend does not authenticate on register, so sign in right after
            await login({ email: form.email.trim(), password: form.password });
            navigate("/", { replace: true });
        } catch (err) {
            console.error("Registration failed:", err);
            const status = getErrorStatus(err);
            if (status === 409) setError("That username or email is already registered.");
            else if (status === 400) setError(getErrorMessage(err, "Please check the details you entered."));
            else setError(getErrorMessage(err, "Registration failed. Please try again."));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout
            title="Create your channel"
            subtitle="Pick a handle, add a face and start publishing."
            footer={
                <span className="auth__switch">
                    Already have an account?
                    <Link to="/login" className="auth__link">
                        Sign in
                    </Link>
                </span>
            }
        >
            <form className="auth__form" onSubmit={handleSubmit} noValidate>
                {error && <Notice tone="error">{error}</Notice>}

                <div className="register__grid">
                    <div className="field">
                        <label className="label" htmlFor="register-fullname">
                            Full name
                        </label>
                        <input
                            id="register-fullname"
                            className="input"
                            type="text"
                            autoComplete="name"
                            value={form.fullName}
                            onChange={update("fullName")}
                            placeholder="Ada Lovelace"
                            aria-invalid={Boolean(fieldErrors.fullName)}
                        />
                        {fieldErrors.fullName && <p className="error-text">{fieldErrors.fullName}</p>}
                    </div>

                    <div className="field">
                        <label className="label" htmlFor="register-username">
                            Username
                        </label>
                        <div className="register__username">
                            <span className="register__at">@</span>
                            <input
                                id="register-username"
                                className="input"
                                type="text"
                                autoComplete="username"
                                value={form.username}
                                onChange={update("username")}
                                placeholder="adalovelace"
                                aria-invalid={Boolean(fieldErrors.username)}
                            />
                        </div>
                        {fieldErrors.username && <p className="error-text">{fieldErrors.username}</p>}
                    </div>

                    <div className="field">
                        <label className="label" htmlFor="register-email">
                            Email
                        </label>
                        <input
                            id="register-email"
                            className="input"
                            type="email"
                            autoComplete="email"
                            value={form.email}
                            onChange={update("email")}
                            placeholder="you@example.com"
                            aria-invalid={Boolean(fieldErrors.email)}
                        />
                        {fieldErrors.email && <p className="error-text">{fieldErrors.email}</p>}
                    </div>

                    <div className="field">
                        <label className="label" htmlFor="register-password">
                            Password
                        </label>
                        <div className="input-affix">
                            <input
                                id="register-password"
                                className="input"
                                type={reveal ? "text" : "password"}
                                autoComplete="new-password"
                                value={form.password}
                                onChange={update("password")}
                                placeholder="At least 8 characters"
                                aria-invalid={Boolean(fieldErrors.password)}
                            />
                            <button
                                type="button"
                                className="input-affix__btn"
                                onClick={() => setReveal((value) => !value)}
                                aria-label={reveal ? "Hide password" : "Show password"}
                                aria-pressed={reveal}
                            >
                                {reveal ? <EyeClosedIcon size={18} /> : <EyeOpenIcon size={18} />}
                            </button>
                        </div>
                        {fieldErrors.password ? (
                            <p className="error-text">{fieldErrors.password}</p>
                        ) : (
                            <p className="hint">Minimum 8 characters.</p>
                        )}
                    </div>
                </div>

                <div className="register__verify">
                    <div className="register__verify-head">
                        <span className="label">Email verification</span>
                        {emailVerified && (
                            <span className="badge badge--success">
                                <CheckIcon size={14} />
                                Verified
                            </span>
                        )}
                    </div>

                    {otpFeedback && <Notice tone={otpFeedback.tone}>{otpFeedback.text}</Notice>}

                    {!otpSent ? (
                        <div className="register__verify-actions">
                            <p className="hint">
                                We&apos;ll email you a 6-digit code to confirm this address.
                            </p>
                            <button
                                type="button"
                                className="btn btn--outline"
                                onClick={handleSendOtp}
                                disabled={sendingOtp || !form.email.trim()}
                            >
                                {sendingOtp && <span className="spinner spinner--sm" />}
                                {sendingOtp ? "Sending…" : "Send OTP"}
                            </button>
                        </div>
                    ) : (
                        !emailVerified && (
                            <div className="register__verify-form">
                                <div className="field">
                                    <label className="label" htmlFor="register-otp">
                                        Verification code
                                    </label>
                                    <div className="register__otp-row">
                                        <input
                                            id="register-otp"
                                            className="input register__otp-input"
                                            type="text"
                                            inputMode="numeric"
                                            autoComplete="one-time-code"
                                            maxLength={6}
                                            value={otp}
                                            onChange={handleOtpChange}
                                            placeholder="123456"
                                            aria-invalid={otpFeedback?.tone === "error"}
                                        />
                                        <button
                                            type="button"
                                            className="btn btn--primary"
                                            onClick={handleVerifyOtp}
                                            disabled={verifyingOtp || !OTP_PATTERN.test(otp)}
                                        >
                                            {verifyingOtp && <span className="spinner spinner--sm" />}
                                            {verifyingOtp ? "Verifying…" : "Verify"}
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    className="btn btn--ghost btn--sm register__resend"
                                    onClick={handleSendOtp}
                                    disabled={sendingOtp || resendCooldown > 0}
                                >
                                    {sendingOtp && <span className="spinner spinner--sm" />}
                                    {resendCooldown > 0
                                        ? `Resend code in ${resendCooldown}s`
                                        : "Resend code"}
                                </button>
                            </div>
                        )
                    )}
                </div>

                <div className="register__media">
                    <FileInput
                        label="Avatar"
                        required
                        accept="image/*"
                        file={avatar}
                        onChange={(file) => {
                            setAvatar(file);
                            setFieldErrors((current) => ({ ...current, avatar: "" }));
                        }}
                        error={fieldErrors.avatar}
                        hint="Square images work best."
                    />
                    <FileInput
                        label="Cover image"
                        accept="image/*"
                        file={coverImage}
                        onChange={setCoverImage}
                        hint="Optional — used as your channel banner."
                    />
                </div>

                <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={submitting}>
                    {submitting && <span className="spinner spinner--sm" />}
                    {submitting ? "Creating your channel…" : "Create account"}
                </button>

                {!emailVerified && (
                    <p className="hint register__note">Verify your email address to enable account creation.</p>
                )}

                <p className="hint register__note">
                    Your avatar and cover image are uploaded to Cloudinary and stored with your profile.
                </p>
            </form>
        </AuthLayout>
    );
};

export default Register;
