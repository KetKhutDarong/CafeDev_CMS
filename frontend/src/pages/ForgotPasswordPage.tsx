import { useState, type FormEvent } from "react";
import { Mail, Lock, Key, ArrowLeft, ArrowRight, Loader2, CheckCircle2, AlertCircle, Globe } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { forgotPassword, verifyResetOTP, resetPassword } from "@/services/authService";
import { useLanguage } from "@/LanguageContext";
import { toast } from "sonner";

type ResetStep = 'email' | 'otp' | 'password' | 'success';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<ResetStep>('email');
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const handleRequestOTP = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    try {
      await forgotPassword(email);
      toast.success("Reset code sent to your email!");
      setStep('otp');
    } catch (err: any) {
      const msg = err.response?.data?.error || "Failed to send reset code";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    try {
      await verifyResetOTP(email, otp);
      toast.success("Code verified!");
      setStep('password');
    } catch (err: any) {
      const msg = err.response?.data?.error || "Invalid reset code";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setIsLoading(true);
    setError("");
    try {
      await resetPassword({ email, otp, newPassword });
      toast.success("Password reset successful!");
      setStep('success');
    } catch (err: any) {
      const msg = err.response?.data?.error || "Failed to reset password";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 sm:p-6 font-sans transition-colors duration-300 relative">
      {/* Floating Language Switcher */}
      <div className="fixed top-8 right-8 z-50 flex items-center bg-muted/50 p-1.5 rounded-2xl border border-border shadow-xl backdrop-blur-md">
        <button 
          onClick={() => setLanguage(language === 'en' ? 'km' : 'en')}
          className="p-2 hover:bg-background hover:shadow-sm rounded-xl transition-all flex items-center gap-2 text-muted-foreground hover:text-foreground group"
        >
          <Globe size={16} className="group-hover:text-primary transition-colors" />
          <span className="text-[10px] font-black uppercase tracking-widest leading-none">
            {language === 'en' ? 'EN' : 'KM'}
          </span>
        </button>
      </div>

      <div className="max-w-md w-full bg-card rounded-[40px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-8 sm:p-12 border border-border relative overflow-hidden transition-all duration-300">
        
        {/* Progress bar */}
        <div className="absolute top-0 left-0 w-full h-1 bg-muted">
          <motion.div 
            className="h-full bg-primary"
            initial={{ width: "0%" }}
            animate={{ 
              width: step === 'email' ? '25%' : step === 'otp' ? '50%' : step === 'password' ? '75%' : '100%' 
            }}
          />
        </div>

        <Link 
          to="/login" 
          className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-primary transition-colors mb-8 group"
        >
          <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
          {t('common.back') === 'common.back' ? 'Back' : t('common.back')}
        </Link>

        <AnimatePresence mode="wait">
          {step === 'email' && (
            <motion.div
              key="email"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="mb-8">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-4">
                  <Mail size={24} />
                </div>
                <h1 className="text-2xl font-display font-bold mb-2 tracking-tight">Forgot password?</h1>
                <p className="text-sm text-muted-foreground">No worries, we'll send you reset instructions.</p>
              </div>

              <form onSubmit={handleRequestOTP} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">{t('auth.email')}</label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={18} />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="w-full pl-12 pr-4 py-4 bg-muted/30 border border-border rounded-2xl font-semibold text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                      required
                    />
                  </div>
                </div>

                {error && (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl text-xs font-bold flex items-center gap-3">
                    <AlertCircle size={16} />
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold text-sm flex items-center justify-center gap-3 hover:opacity-90 active:scale-[0.98] transition-all shadow-xl shadow-primary/20"
                >
                  {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Sent Code to Email"}
                </button>
              </form>
            </motion.div>
          )}

          {step === 'otp' && (
            <motion.div
              key="otp"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="mb-8">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-4">
                  <Key size={24} />
                </div>
                <h1 className="text-2xl font-display font-bold mb-2 tracking-tight">Check your email</h1>
                <p className="text-sm text-muted-foreground">We sent a 6-digit code to <span className="font-bold text-foreground">{email}</span></p>
              </div>

              <form onSubmit={handleVerifyOTP} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Verification Code</label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="000000"
                    className="w-full px-4 py-6 bg-muted/30 border border-border rounded-2xl font-bold text-3xl tracking-[1em] text-center focus:ring-2 focus:ring-primary focus:border-transparent transition-all overflow-hidden"
                    maxLength={6}
                    required
                  />
                </div>

                {error && (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl text-xs font-bold flex items-center gap-3">
                    <AlertCircle size={16} />
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold text-sm flex items-center justify-center gap-3 hover:opacity-90 active:scale-[0.98] transition-all"
                >
                  {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Verify Code"}
                </button>

                <p className="text-center text-xs text-muted-foreground mt-4">
                  Didn't receive the email?{' '}
                  <button type="button" onClick={handleRequestOTP} className="text-primary font-bold hover:underline">Click to resend</button>
                </p>
              </form>
            </motion.div>
          )}

          {step === 'password' && (
            <motion.div
              key="password"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="mb-8">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-4">
                  <Lock size={24} />
                </div>
                <h1 className="text-2xl font-display font-bold mb-2 tracking-tight">Set new password</h1>
                <p className="text-sm text-muted-foreground">Chosen a strong and unique password.</p>
              </div>

              <form onSubmit={handleResetPassword} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">New Password</label>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={18} />
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-12 pr-4 py-4 bg-muted/30 border border-border rounded-2xl font-semibold text-sm focus:ring-2 focus:ring-primary"
                        required
                        minLength={6}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Confirm Password</label>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={18} />
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-12 pr-4 py-4 bg-muted/30 border border-border rounded-2xl font-semibold text-sm focus:ring-2 focus:ring-primary"
                        required
                      />
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl text-xs font-bold flex items-center gap-3">
                    <AlertCircle size={16} />
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold text-sm flex items-center justify-center gap-3 hover:opacity-90 active:scale-[0.98] transition-all"
                >
                  {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Reset Password"}
                </button>
              </form>
            </motion.div>
          )}

          {step === 'success' && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center text-green-500 mx-auto mb-6">
                <CheckCircle2 size={40} />
              </div>
              <h1 className="text-2xl font-display font-bold mb-4 tracking-tight">Password reset!</h1>
              <p className="text-sm text-muted-foreground mb-8">Your password has been successfully reset. Click below to log in with your new credentials.</p>
              
              <Link
                to="/login"
                className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold text-sm flex items-center justify-center gap-3 hover:opacity-90 active:scale-[0.98] transition-all"
              >
                Back to Login
                <ArrowRight size={18} />
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
