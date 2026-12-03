import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  FiX,
  FiMail,
  FiLock,
  FiUser,
  FiPhone,
  FiKey,
  FiEye,
  FiEyeOff,
  FiCheckCircle,
  FiAlertCircle,
  FiBriefcase,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { VALIDATION_PATTERNS, extractApiError } from '../utils/errorHandler';

const AuthModal = () => {
  const navigate = useNavigate();
  const {
    login,
    registerJobseeker,
    registerEmployer,
    verifyOtp,
    resendOtp,
    forgotPassword,
    resetPassword,
  } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  // modes: 'login' | 'register' | 'verify-otp' | 'forgot-password' | 'reset-password'
  const [mode, setMode] = useState('login');
  // role for registration: 'JOBSEEKER' | 'EMPLOYER'
  const [role, setRole] = useState('JOBSEEKER');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    const handleOpen = (event) => {
      const detail = event.detail || {};
      setMode(detail.mode || 'login');
      if (detail.role === 'EMPLOYER' || detail.role === 'JOBSEEKER') {
        setRole(detail.role);
      }
      if (detail.email) {
        setEmail(detail.email);
      }
      setErrorMsg('');
      setSuccessMsg('');
      setIsOpen(true);
    };

    window.addEventListener('open-auth-modal', handleOpen);
    return () => window.removeEventListener('open-auth-modal', handleOpen);
  }, []);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const closeModal = () => {
    if (submitting) return;
    setIsOpen(false);
    setErrorMsg('');
    setSuccessMsg('');
    setPassword('');
    setOtp('');
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg('');
    setSuccessMsg('');
  };

  const validatePassword = (pwd) => {
    if (!VALIDATION_PATTERNS.PASSWORD.test(pwd)) {
      return 'Password must be 8–72 characters with uppercase, lowercase, number, and special character (@$!%*?&#^()_+=-).';
    }
    return '';
  };

const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const authData = await login({ email: email.trim(), password });
      const userRole = authData?.user?.role;
      closeModal();
      if (userRole === 'EMPLOYER') {
        navigate('/employer/dashboard');
      } else if (userRole === 'ADMIN') {
        navigate('/admin/dashboard');
      }
    } catch (err) {
      const msg = extractApiError(err, 'Invalid email or password.');
      setErrorMsg(msg);
      if (msg.toLowerCase().includes('verif')) {
        setSuccessMsg('Need to verify your email? Enter the 6-digit OTP sent to your inbox.');
      }
    } finally {
      setSubmitting(false);
    }
  };
  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const trimmedName = fullName.trim();
    if (trimmedName.length < 2 || trimmedName.length > 150) {
      setErrorMsg('Full name must be between 2 and 150 characters.');
      return;
    }
    if (phone && !VALIDATION_PATTERNS.PHONE.test(phone.trim())) {
      setErrorMsg('Enter a valid phone number (7–25 digits, optional + prefix).');
      return;
    }
    const pwdError = validatePassword(password);
    if (pwdError) {
      setErrorMsg(pwdError);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        fullName: trimmedName,
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
      };
      const regData =
        role === 'EMPLOYER'
          ? await registerEmployer(payload)
          : await registerJobseeker(payload);

      setResendCooldown(regData?.resendCooldownSeconds || 60);
      setOtp('');
      setMode('verify-otp');
      setSuccessMsg(`We sent a 6-digit verification code to ${email.trim()}.`);
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Registration failed. Please check your details.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!VALIDATION_PATTERNS.OTP.test(otp.trim())) {
      setErrorMsg('Please enter the 6-digit numeric OTP.');
      return;
    }

    setSubmitting(true);
    try {
      await verifyOtp({ email: email.trim(), otp: otp.trim() });
      setOtp('');
      setMode('login');
      setSuccessMsg('Email verified successfully! You can now sign in.');
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Invalid or expired OTP.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async (purpose) => {
    if (resendCooldown > 0 || !email.trim()) return;
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      await resendOtp({ email: email.trim(), purpose });
      setResendCooldown(60);
      setSuccessMsg(`A new 6-digit OTP has been sent to ${email.trim()}.`);
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Could not resend OTP right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      await forgotPassword(email.trim());
      setResendCooldown(60);
      setOtp('');
      setPassword('');
      setMode('reset-password');
      setSuccessMsg(`If an account exists for ${email.trim()}, a 6-digit reset OTP has been sent.`);
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Unable to send password reset OTP.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!VALIDATION_PATTERNS.OTP.test(otp.trim())) {
      setErrorMsg('Please enter the 6-digit numeric OTP.');
      return;
    }
    const pwdError = validatePassword(password);
    if (pwdError) {
      setErrorMsg(pwdError);
      return;
    }

    setSubmitting(true);
    try {
      await resetPassword({
        email: email.trim(),
        otp: otp.trim(),
        newPassword: password,
      });
      setOtp('');
      setPassword('');
      setMode('login');
      setSuccessMsg('Password reset successful. Please sign in with your new password.');
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Failed to reset password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-100"
          >
            {/* Header */}
            <div className="bg-slate-900 px-6 py-5 flex items-center justify-between text-white">
              <div>
                <h2 className="text-xl font-bold">
                  {mode === 'login' && 'Welcome Back to ChefSetu'}
                  {mode === 'register' && 'Create Your ChefSetu Account'}
                  {mode === 'verify-otp' && 'Verify Your Email'}
                  {mode === 'forgot-password' && 'Reset Password'}
                  {mode === 'reset-password' && 'Set New Password'}
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  {mode === 'login' && 'Sign in to access jobs, applications & hiring tools'}
                  {mode === 'register' && 'Join India’s dedicated hospitality talent network'}
                  {mode === 'verify-otp' && 'Enter the 6-digit OTP sent to your email'}
                  {mode === 'forgot-password' && 'We’ll email you a 6-digit verification code'}
                  {mode === 'reset-password' && 'Enter your OTP and choose a strong password'}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="text-slate-300 hover:text-white p-1.5 rounded-lg transition-colors"
                aria-label="Close authentication modal"
              >
                <FiX size={22} />
              </button>
            </div>

            <div className="p-6">
              {/* Alerts */}
              {errorMsg && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
                  <FiAlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-start gap-2">
                  <FiCheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* LOGIN FORM */}
              {mode === 'login' && (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                    <div className="relative">
                      <FiMail className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-sm font-medium text-slate-700">Password</label>
                      <button
                        type="button"
                        onClick={() => switchMode('forgot-password')}
                        className="text-xs font-semibold text-orange-600 hover:text-orange-700"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <FiLock className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full pl-10 pr-10 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors shadow-md"
                  >
                    {submitting ? 'Signing In...' : 'Sign In'}
                  </button>

                  <div className="pt-2 text-center text-sm text-slate-600 space-y-1.5">
                    <p>
                      Don&apos;t have an account?{' '}
                      <button
                        type="button"
                        onClick={() => switchMode('register')}
                        className="text-orange-600 hover:text-orange-700 font-semibold"
                      >
                        Register now
                      </button>
                    </p>
                    {email && (
                      <p>
                        <button
                          type="button"
                          onClick={() => switchMode('verify-otp')}
                          className="text-xs text-slate-500 hover:text-orange-600 underline"
                        >
                          Verify email with OTP
                        </button>
                      </p>
                    )}
                  </div>
                </form>
              )}

              {/* REGISTER FORM */}
              {mode === 'register' && (
                <form onSubmit={handleRegister} className="space-y-3.5">
                  {/* Role Selector */}
                  <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setRole('JOBSEEKER')}
                      className={`flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-semibold transition-all ${
                        role === 'JOBSEEKER'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <FiUser size={14} />
                      Chef / Job Seeker
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('EMPLOYER')}
                      className={`flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-semibold transition-all ${
                        role === 'EMPLOYER'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <FiBriefcase size={14} />
                      Hotel / Employer
                    </button>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                    <div className="relative">
                      <FiUser className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type="text"
                        required
                        minLength={2}
                        maxLength={150}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={role === 'EMPLOYER' ? 'Recruiter / Owner Name' : 'Chef Arjun Nair'}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                    <div className="relative">
                      <FiMail className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type="email"
                        required
                        maxLength={255}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Phone <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <div className="relative">
                      <FiPhone className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 9876543210"
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                    <div className="relative">
                      <FiLock className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        maxLength={72}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 8 chars, A-Z, a-z, 0-9 & symbol"
                        className="w-full pl-10 pr-10 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors shadow-md"
                  >
                    {submitting
                      ? 'Creating Account...'
                      : `Register as ${role === 'EMPLOYER' ? 'Employer' : 'Job Seeker'}`}
                  </button>

                  <p className="pt-1 text-center text-sm text-slate-600">
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="text-orange-600 hover:text-orange-700 font-semibold"
                    >
                      Sign In
                    </button>
                  </p>
                </form>
              )}

              {/* VERIFY OTP FORM */}
              {mode === 'verify-otp' && (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                    <div className="relative">
                      <FiMail className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">6-Digit OTP</label>
                    <div className="relative">
                      <FiKey className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                        placeholder="482910"
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm tracking-widest font-mono focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors shadow-md"
                  >
                    {submitting ? 'Verifying...' : 'Verify OTP'}
                  </button>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <button
                      type="button"
                      disabled={resendCooldown > 0 || submitting}
                      onClick={() => handleResendOtp('EMAIL_VERIFICATION')}
                      className="text-orange-600 hover:text-orange-700 font-semibold disabled:text-slate-400"
                    >
                      {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : 'Resend OTP'}
                    </button>
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="text-slate-500 hover:text-slate-700"
                    >
                      Back to Sign In
                    </button>
                  </div>
                </form>
              )}

              {/* FORGOT PASSWORD FORM */}
              {mode === 'forgot-password' && (
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Registered Email</label>
                    <div className="relative">
                      <FiMail className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors shadow-md"
                  >
                    {submitting ? 'Sending Reset OTP...' : 'Send Reset OTP'}
                  </button>

                  <p className="text-center text-sm text-slate-600">
                    Remembered your password?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="text-orange-600 hover:text-orange-700 font-semibold"
                    >
                      Sign In
                    </button>
                  </p>
                </form>
              )}

              {/* RESET PASSWORD FORM */}
              {mode === 'reset-password' && (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">6-Digit Reset OTP</label>
                    <div className="relative">
                      <FiKey className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                        placeholder="482910"
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm tracking-widest font-mono focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">New Password</label>
                    <div className="relative">
                      <FiLock className="absolute left-3.5 top-3 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        maxLength={72}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 8 chars, A-Z, a-z, 0-9 & symbol"
                        className="w-full pl-10 pr-10 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors shadow-md"
                  >
                    {submitting ? 'Updating Password...' : 'Reset Password'}
                  </button>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <button
                      type="button"
                      disabled={resendCooldown > 0 || submitting}
                      onClick={() => handleResendOtp('PASSWORD_RESET')}
                      className="text-orange-600 hover:text-orange-700 font-semibold disabled:text-slate-400"
                    >
                      {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : 'Resend OTP'}
                    </button>
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="text-slate-500 hover:text-slate-700"
                    >
                      Back to Sign In
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AuthModal;