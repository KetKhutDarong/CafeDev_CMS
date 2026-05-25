import React, { useState, useEffect } from "react";
import { Mail, CheckCircle2, ShieldCheck, ArrowRight, Loader2, RefreshCw, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { requestEmailOTP, verifyEmailOTP } from "../services/authService";
import { useAuth } from "../AuthContext";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router-dom";

interface EmailVerificationProps {
  email: string;
  onSuccess?: (userData: any) => void;
}

export const EmailVerification: React.FC<EmailVerificationProps> = ({ email, onSuccess }) => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (resendTimer > 0) {
      const interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [resendTimer]);

  const handleResend = async () => {
    if (resendTimer > 0) return;
    
    setLoading(true);
    setError(null);
    try {
      await requestEmailOTP(email);
      toast.success("A new code has been sent to " + email);
      setResendTimer(60);
    } catch (err: any) {
      const msg = err.response?.data?.error || "Failed to resend code";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) {
      toast.error("Please enter the 6-digit code");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await verifyEmailOTP(email, otp);
      toast.success("Email verified! Redirecting...");
      
      // If the backend returns user data and token, log them in
      if (response.user && response.token) {
        login(response.user);
        if (onSuccess) onSuccess(response);
      } else {
        // Otherwise redirect to login
        setTimeout(() => navigate("/login"), 2000);
      }
    } catch (err: any) {
      const msg = err.response?.data?.error || "Invalid verification code";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border shadow-2xl rounded-3xl p-8 space-y-8"
      >
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mx-auto mb-4">
            <ShieldCheck size={32} />
          </div>
          <h2 className="text-3xl font-display font-bold tracking-tight">Verify your email</h2>
          <p className="text-muted-foreground text-sm">
            We've sent a 6-digit verification code to<br />
            <span className="font-bold text-foreground">{email}</span>
          </p>
        </div>

        <form onSubmit={handleVerify} className="space-y-6">
          <div className="space-y-4">
            <div className="flex justify-center">
              <input
                type="text"
                maxLength={6}
                placeholder="0 0 0 0 0 0"
                className="w-full max-w-[240px] bg-secondary border-none rounded-2xl py-4 px-4 text-center text-3xl font-display font-bold tracking-[0.5em] focus:ring-2 focus:ring-primary placeholder:text-muted-foreground/30"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                autoFocus
                required
              />
            </div>
            
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="flex items-center gap-2 text-destructive text-xs font-medium bg-destructive/10 p-3 rounded-xl"
              >
                <AlertCircle size={14} />
                {error}
              </motion.div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || otp.length !== 6}
            className="w-full bg-primary text-primary-foreground font-bold py-4 rounded-2xl flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 transition-all shadow-lg shadow-primary/20 active:scale-[0.98]"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <>Verify Code <ArrowRight size={20} /></>}
          </button>
        </form>

        <div className="text-center space-y-4">
          <p className="text-sm text-muted-foreground">
            Didn't receive the email?
          </p>
          <button
            type="button"
            onClick={handleResend}
            disabled={loading || resendTimer > 0}
            className="text-primary font-bold hover:underline inline-flex items-center gap-2 disabled:opacity-50 disabled:no-underline"
          >
            {resendTimer > 0 ? (
              <>Resend in {resendTimer}s</>
            ) : (
              <><RefreshCw size={16} /> Resend verification code</>
            )}
          </button>
          
          <div className="pt-4">
            <button 
              onClick={() => navigate("/login")}
              className="text-muted-foreground text-xs hover:text-foreground transition-colors"
            >
              Back to Sign In
            </button>
          </div>
        </div>
      </motion.div>
      
      <div className="mt-8 text-center">
        <p className="text-xs text-muted-foreground/50">
          Check your spam folder if you don't see the email in your inbox.
        </p>
      </div>
    </div>
  );
};
