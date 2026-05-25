import { useState, useEffect, useRef } from "react";
import { User, Mail, Lock, Camera, Save, ArrowLeft, Shield, Phone, FileText, Upload, Star, CreditCard, History, CheckCircle2, X, Globe, ShieldCheck, QrCode, Copy, Download } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";
import { useAuth } from "../AuthContext";
import { useLanguage } from "../LanguageContext";
import { updateProfile, changePassword, uploadImage, setup2FA, verifyAndEnable2FA, disable2FA } from "../services/authService";
import { toast } from "sonner";
import Cropper from "react-easy-crop";
import getCroppedImg from "../lib/cropImage";

export default function ProfilePage() {
  const { user, login } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [image, setImage] = useState(user?.image || "");
  
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [isLoading, setIsLoading] = useState(false);
  const [isPasswordLoading, setIsPasswordLoading] = useState(false);
  const [is2FALoading, setIs2FALoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // 2FA States
  const [is2FASetupOpen, setIs2FASetupOpen] = useState(false);
  const [twoFactorData, setTwoFactorData] = useState<{ secret: string, qrCode: string } | null>(null);
  const [twoFactorToken, setTwoFactorToken] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);
  const [isDisableConfOpen, setIsDisableConfOpen] = useState(false);
  const [disablePassword, setDisablePassword] = useState("");

  // Profile Picture States
  const [showPhotoOptions, setShowPhotoOptions] = useState(false);
  const [showFullPhoto, setShowFullPhoto] = useState(false);
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);
  const [tempImage, setTempImage] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setPhone(user.phone || "");
      setBio(user.bio || "");
      setImage(user.image || "");
    }
  }, [user]);

  const onCropComplete = (_: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      return toast.error(t('profile.uploadImageError'));
    }

    const reader = new FileReader();
    reader.addEventListener('load', () => {
      setTempImage(reader.result as string);
      setIsCropModalOpen(true);
      setShowPhotoOptions(false);
    });
    reader.readAsDataURL(file);
  };

  const handleSaveCrop = async () => {
    if (!tempImage || !croppedAreaPixels) return;

    setIsUploading(true);
    try {
      const croppedImageBlob = await getCroppedImg(tempImage, croppedAreaPixels);
      if (!croppedImageBlob) throw new Error("Cropping failed");

      const file = new File([croppedImageBlob], "profile.jpg", { type: "image/jpeg" });
      const formData = new FormData();
      formData.append("image", file);

      const response = await uploadImage(formData);
      const newImageUrl = response.url;
      setImage(newImageUrl);
      
      const updateResponse = await updateProfile({ image: newImageUrl });
      login(updateResponse.user);
      
      toast.success(t('profile.photoSuccess'));
      setIsCropModalOpen(false);
      setTempImage(null);
    } catch (error: any) {
      console.error("Crop save error:", error);
      toast.error(error.response?.data?.error || t('profile.photoError'));
    } finally {
      setIsUploading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await updateProfile({ name, email, phone, bio, image });
      login(response.user);
      toast.success(t('profile.updateSuccess'));
    } catch (error: any) {
      toast.error(error.response?.data?.error || t('profile.updateError'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      return toast.error(t('profile.passwordMatchError'));
    }
    
    setIsPasswordLoading(true);
    try {
      await changePassword({ currentPassword, newPassword });
      toast.success(t('profile.passwordSuccess'));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      toast.error(error.response?.data?.error || t('profile.passwordError'));
    } finally {
      setIsPasswordLoading(false);
    }
  };

  const handleDisable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setIs2FALoading(true);
    try {
      await disable2FA(disablePassword);
      const updatedUser = { ...user, twoFactorEnabled: false };
      login(updatedUser);
      toast.success(t('profile.2faDisabled'));
      setIsDisableConfOpen(false);
      setDisablePassword("");
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to disable 2FA");
    } finally {
      setIs2FALoading(false);
    }
  };

  const handleStart2FASetup = async () => {
    setIs2FALoading(true);
    try {
      const data = await setup2FA();
      setTwoFactorData(data);
      setIs2FASetupOpen(true);
    } catch (error: any) {
      toast.error("Failed to start 2FA setup");
    } finally {
      setIs2FALoading(false);
    }
  };

  const handleVerify2FA = async () => {
    if (!twoFactorData || twoFactorToken.length < 6) return;
    setIs2FALoading(true);
    try {
      const response = await verifyAndEnable2FA({
        secret: twoFactorData.secret,
        token: twoFactorToken
      });
      setBackupCodes(response.backupCodes);
      const updatedUser = { ...user, twoFactorEnabled: true };
      login(updatedUser);
      toast.success(t('profile.2faEnabled'));
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Invalid verification code");
    } finally {
      setIs2FALoading(false);
    }
  };

  const copyBackupCodes = () => {
    if (!backupCodes) return;
    navigator.clipboard.writeText(backupCodes.join("\n"));
    toast.success("Backup codes copied to clipboard");
  };

  const downloadBackupCodes = () => {
    if (!backupCodes) return;
    const element = document.createElement("a");
    const file = new Blob([`CafeDev Backup Codes\n\n${backupCodes.join("\n")}\n\nKeep these codes safe!`], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = "cafedev-backup-codes.txt";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans transition-colors duration-300 relative">
      {/* Floating Language Switcher */}
      <div className="fixed top-8 right-8 z-40 flex items-center bg-muted/50 p-1.5 rounded-2xl border border-border shadow-xl backdrop-blur-md">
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

      <div className="max-w-6xl w-full mx-auto p-4 sm:p-10">
        <button 
          onClick={() => navigate(-1)}
          className="mb-8 flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft size={20} />
          <span>{t('common.back')}</span>
        </button>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Sidebar / Photo */}
            <div className="md:col-span-1 space-y-6">
              {/* Profile Card */}
              <div className="bg-card p-6 rounded-[32px] shadow-sm border border-border text-center transition-colors duration-300 relative">
                <div className="relative inline-block mb-4">
                  <div 
                    className="w-32 h-32 rounded-full overflow-hidden bg-muted border-4 border-card shadow-md mx-auto cursor-pointer group"
                    onClick={() => setShowPhotoOptions(!showPhotoOptions)}
                  >
                    {image ? (
                      <img src={image} alt={name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground/30">
                        <User size={48} />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                      <Camera className="text-white opacity-0 group-hover:opacity-100 transition-opacity" size={24} />
                    </div>
                  </div>
                  
                  {/* Photo Options Dropdown */}
                  <AnimatePresence>
                    {showPhotoOptions && (
                      <>
                        <div 
                          className="fixed inset-0 z-10" 
                          onClick={() => setShowPhotoOptions(false)}
                        />
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.95, y: -10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: -10 }}
                          className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 translate-y-full z-20 w-48 bg-card border border-border shadow-2xl rounded-2xl overflow-hidden py-2"
                        >
                          <button 
                            onClick={() => {
                              setShowFullPhoto(true);
                              setShowPhotoOptions(false);
                            }}
                            className="w-full px-4 py-3 flex items-center gap-3 text-sm font-bold text-card-foreground hover:bg-muted transition-colors"
                          >
                            <User size={16} className="text-primary" />
                            See profile picture
                          </button>
                          <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full px-4 py-3 flex items-center gap-3 text-sm font-bold text-card-foreground hover:bg-muted transition-colors"
                          >
                            <Upload size={16} className="text-primary" />
                            Choose profile picture
                          </button>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>

                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    className="hidden"
                    accept="image/*"
                  />
                </div>
                <h2 className="text-xl font-bold text-card-foreground">{name}</h2>
                <p className="text-sm text-muted-foreground capitalize">{user.role}</p>
                
                <div className="mt-6 pt-6 border-t border-border space-y-3 text-left">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground uppercase tracking-widest font-bold">{t('profile.status')}</span>
                    <span className="px-2 py-1 bg-primary/10 text-primary rounded-full font-bold uppercase tracking-tighter">{t('profile.active')}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground uppercase tracking-widest font-bold">{t('profile.memberSince')}</span>
                    <span className="text-card-foreground font-bold">{new Date(user.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              {user.role === 'customer' && (
                <div className="bg-gradient-to-br from-[#C47C2B] to-[#A8661E] p-6 rounded-[32px] shadow-xl text-white">
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                      <Star className="text-yellow-400 fill-yellow-400" size={20} />
                    </div>
                    <span className="px-3 py-1 bg-white/10 rounded-full text-[10px] font-bold uppercase tracking-widest border border-white/10">
                      {user.membershipLevel || 'Bronze'}
                    </span>
                  </div>
                  
                  <div className="mb-6">
                    <p className="text-[10px] text-white/60 font-bold uppercase tracking-widest mb-1">{t('profile.loyaltyPoints')}</p>
                    <h4 className="text-3xl font-bold">{user.points || 0} <span className="text-sm font-medium text-white/60">{t('profile.pts')}</span></h4>
                  </div>

                  <div className="space-y-4 pt-6 border-t border-white/10">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 text-white/60">
                        <History size={14} />
                        <span>{t('profile.lastVisit')}</span>
                      </div>
                      <span className="font-bold">{user.lastVisit ? new Date(user.lastVisit).toLocaleDateString() : t('profile.today')}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 text-white/60">
                        <CreditCard size={14} />
                        <span>{t('profile.totalSpent')}</span>
                      </div>
                      <span className="font-bold">${(user.totalSpent || 0).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}

            <div className="bg-card p-6 rounded-[32px] shadow-sm border border-border transition-colors duration-300">
              <h3 className="text-sm font-bold text-card-foreground mb-4 flex items-center gap-2">
                <Shield size={18} className="text-primary" />
                {t('profile.securityStatus')}
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Mail size={16} className="text-muted-foreground" />
                    <span className="text-xs text-muted-foreground font-medium">{t('profile.emailVerified')}</span>
                  </div>
                  <CheckCircle2 size={16} className="text-primary" />
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="md:col-span-2 space-y-8">


            {/* Profile Settings */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card p-8 rounded-[40px] shadow-sm border border-border transition-colors duration-300"
            >
              <h2 className="text-2xl font-bold text-card-foreground mb-8">{t('profile.settings')}</h2>
              
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest ml-4">{t('auth.fullName')}</label>
                    <div className="relative group">
                      <User className="absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full pl-16 pr-6 py-4 bg-muted border-none rounded-[24px] font-bold text-sm focus:ring-2 focus:ring-primary transition-all text-card-foreground"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest ml-4">{t('auth.emailAddress')}</label>
                    <div className="relative group">
                      <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-16 pr-6 py-4 bg-muted border-none rounded-[24px] font-bold text-sm focus:ring-2 focus:ring-primary transition-all text-card-foreground"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest ml-4">{t('profile.phoneNumber')}</label>
                    <div className="relative group">
                      <Phone className="absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={t('profile.phonePlaceholder')}
                        className="w-full pl-16 pr-6 py-4 bg-muted border-none rounded-[24px] font-bold text-sm focus:ring-2 focus:ring-primary transition-all text-card-foreground"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest ml-4">{t('profile.bio')}</label>
                  <div className="relative group">
                    <FileText className="absolute left-6 top-6 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      rows={4}
                      placeholder={t('profile.bioPlaceholder')}
                      className="w-full pl-16 pr-6 py-5 bg-muted border-none rounded-[24px] font-bold text-sm focus:ring-2 focus:ring-primary transition-all resize-none text-card-foreground"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-8 py-4 bg-primary text-primary-foreground rounded-[24px] font-bold text-sm flex items-center gap-3 hover:opacity-90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Save size={18} />
                      {t('profile.saveChanges')}
                    </>
                  )}
                </button>
              </form>
            </motion.div>

            {/* Password Change */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-card p-8 rounded-[40px] shadow-sm border border-border transition-colors duration-300"
            >
              <h2 className="text-2xl font-bold text-card-foreground mb-8">{t('profile.changePassword')}</h2>
              
              <form onSubmit={handleChangePassword} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest ml-4">{t('profile.currentPassword')}</label>
                  <div className="relative group">
                    <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-16 pr-6 py-4 bg-muted border-none rounded-[24px] font-bold text-sm focus:ring-2 focus:ring-primary transition-all text-card-foreground"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest ml-4">{t('profile.newPassword')}</label>
                    <div className="relative group">
                      <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-16 pr-6 py-4 bg-muted border-none rounded-[24px] font-bold text-sm focus:ring-2 focus:ring-primary transition-all text-card-foreground"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest ml-4">{t('profile.confirmPassword')}</label>
                    <div className="relative group">
                      <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-16 pr-6 py-4 bg-muted border-none rounded-[24px] font-bold text-sm focus:ring-2 focus:ring-primary transition-all text-card-foreground"
                        required
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isPasswordLoading}
                  className="px-8 py-4 bg-primary text-primary-foreground rounded-[24px] font-bold text-sm flex items-center gap-3 hover:opacity-90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
                >
                  {isPasswordLoading ? (
                    <div className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Lock size={18} />
                      {t('profile.updatePassword')}
                    </>
                  )}
                </button>
              </form>
            </motion.div>

            {/* Security Settings (2FA) */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-card p-8 rounded-[40px] shadow-sm border border-border transition-colors duration-300"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-card-foreground">{t('profile.2faStatus')}</h2>
                  <p className="text-sm text-muted-foreground font-medium mt-1">
                    {user?.twoFactorEnabled ? t('profile.2faEnabled') : t('profile.2faDisabled')}
                  </p>
                </div>
                <div className={cn(
                  "p-3 rounded-2xl",
                  user?.twoFactorEnabled ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                )}>
                  <ShieldCheck size={24} />
                </div>
              </div>

              {user?.twoFactorEnabled ? (
                <button
                  onClick={() => setIsDisableConfOpen(true)}
                  className="px-8 py-4 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-[24px] font-bold text-sm transition-all flex items-center gap-2"
                >
                  <Shield size={18} />
                  {t('profile.disable2fa')}
                </button>
              ) : (
                <button
                  onClick={handleStart2FASetup}
                  disabled={is2FALoading}
                  className="px-8 py-4 bg-primary text-primary-foreground rounded-[24px] font-bold text-sm flex items-center gap-3 hover:opacity-90 transition-all shadow-lg shadow-primary/20"
                >
                  {is2FALoading ? (
                    <div className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Lock size={18} />
                      {t('profile.enable2fa')}
                    </>
                  )}
                </button>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      {/* 2FA Setup Modal */}
      <AnimatePresence>
        {is2FASetupOpen && twoFactorData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-card w-full max-w-lg rounded-[40px] overflow-hidden shadow-2xl flex flex-col max-h-[95vh] border border-border"
            >
              <div className="p-8 border-b border-border flex items-center justify-between">
                <h3 className="text-2xl font-bold text-card-foreground">
                  {backupCodes ? t('profile.2faBackupTitle') : t('profile.2faSetupTitle')}
                </h3>
                <button 
                  onClick={() => {
                    setIs2FASetupOpen(false);
                    setBackupCodes(null);
                    setTwoFactorToken("");
                  }}
                  className="p-2 hover:bg-muted rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="p-8 overflow-y-auto">
                {!backupCodes ? (
                  <div className="space-y-8">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground font-medium mb-8">
                        {t('profile.2faSetupDesc')}
                      </p>
                      <div className="bg-white p-6 rounded-3xl inline-block shadow-inner ring-8 ring-muted/50 border border-border">
                        <img src={twoFactorData.qrCode} alt="QR Code" className="w-48 h-48" />
                      </div>
                      <div className="mt-8 p-4 bg-muted rounded-2xl border border-border">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Secret Key (Manual Entry)</p>
                        <code className="text-sm font-mono font-bold tracking-wider text-card-foreground break-all">{twoFactorData.secret}</code>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <label className="text-[10px] text-muted-foreground font-black uppercase tracking-widest ml-4">
                        {t('profile.2faVerifyDesc')}
                      </label>
                      <div className="relative">
                        <ShieldCheck className="absolute left-6 top-1/2 -translate-y-1/2 text-primary" size={24} />
                        <input
                          type="text"
                          maxLength={6}
                          value={twoFactorToken}
                          onChange={(e) => setTwoFactorToken(e.target.value.replace(/[^0-9]/g, ''))}
                          placeholder="000000"
                          className="w-full pl-16 pr-6 py-5 bg-muted border-none rounded-[24px] text-3xl font-bold tracking-[0.4em] text-center focus:ring-4 focus:ring-primary/20 transition-all text-card-foreground placeholder:text-muted-foreground/20"
                        />
                      </div>
                      <button
                        onClick={handleVerify2FA}
                        disabled={is2FALoading || twoFactorToken.length < 6}
                        className="w-full py-5 bg-primary text-primary-foreground rounded-[24px] font-bold text-lg hover:opacity-90 transition-all shadow-xl shadow-primary/20 disabled:opacity-50"
                      >
                        {is2FALoading ? <div className="w-6 h-6 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mx-auto" /> : t('common.confirm')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-8">
                    <p className="text-sm text-muted-foreground font-medium">
                      {t('profile.2faBackupDesc')}
                    </p>
                    
                    <div className="grid grid-cols-2 gap-3 p-6 bg-muted rounded-[32px] border border-border">
                      {backupCodes.map((code, i) => (
                        <div key={i} className="font-mono text-base font-bold text-card-foreground tracking-wider flex items-center gap-3">
                          <span className="text-[10px] text-muted-foreground opacity-50">{i + 1}.</span>
                          {code}
                        </div>
                      ))}
                    </div>

                    <div className="p-5 bg-amber-500/10 border border-amber-500/20 rounded-2xl">
                      <p className="text-xs font-bold text-amber-600 leading-relaxed text-center">
                        {t('profile.2faBackupNote')}
                      </p>
                    </div>

                    <div className="flex gap-4">
                      <button
                        onClick={copyBackupCodes}
                        className="flex-1 py-4 bg-muted text-foreground rounded-[24px] font-bold text-sm hover:bg-muted/80 transition-all flex items-center justify-center gap-2"
                      >
                        <Copy size={18} />
                        {t('profile.copyCodes')}
                      </button>
                      <button
                        onClick={downloadBackupCodes}
                        className="flex-1 py-4 bg-muted text-foreground rounded-[24px] font-bold text-sm hover:bg-muted/80 transition-all flex items-center justify-center gap-2"
                      >
                        <Download size={18} />
                        {t('profile.downloadCodes')}
                      </button>
                    </div>

                    <button
                      onClick={() => {
                        setIs2FASetupOpen(false);
                        setBackupCodes(null);
                        setTwoFactorToken("");
                      }}
                      className="w-full py-5 bg-primary text-primary-foreground rounded-[24px] font-bold text-base hover:opacity-90 transition-all shadow-xl shadow-primary/20"
                    >
                      Done
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Disable 2FA Modal */}
      <AnimatePresence>
        {isDisableConfOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-card w-full max-w-md rounded-[40px] overflow-hidden shadow-2xl border border-border"
            >
              <div className="p-8 border-b border-border flex items-center justify-between">
                <h3 className="text-xl font-bold text-card-foreground">Disable 2FA</h3>
                <button 
                  onClick={() => setIsDisableConfOpen(false)}
                  className="p-2 hover:bg-muted rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
              
              <form onSubmit={handleDisable2FA} className="p-8 space-y-6">
                <p className="text-sm text-muted-foreground font-medium">
                  {t('profile.2faDisableConfirm')}
                </p>

                <div className="space-y-2">
                  <label className="text-[10px] text-muted-foreground font-black uppercase tracking-widest ml-4">
                    {t('auth.password')}
                  </label>
                  <div className="relative group">
                    <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
                    <input
                      type="password"
                      value={disablePassword}
                      onChange={(e) => setDisablePassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-16 pr-6 py-4 bg-muted border-none rounded-[24px] font-bold text-sm focus:ring-2 focus:ring-primary transition-all text-card-foreground"
                      autoFocus
                      required
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setIsDisableConfOpen(false)}
                    className="flex-1 py-4 bg-muted text-foreground rounded-[24px] font-bold text-sm hover:bg-muted/80 transition-all font-sans"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={is2FALoading || !disablePassword}
                    className="flex-1 py-4 bg-red-500 text-white rounded-[24px] font-bold text-sm hover:opacity-90 transition-all shadow-lg shadow-red-500/20 disabled:opacity-50"
                  >
                    {is2FALoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" /> : "Disable"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Crop Modal */}
      <AnimatePresence>
        {isCropModalOpen && tempImage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-card w-full max-w-lg rounded-[32px] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-border flex items-center justify-between">
                <h3 className="text-xl font-bold text-card-foreground">Edit Profile Picture</h3>
                <button 
                  onClick={() => setIsCropModalOpen(false)}
                  className="p-2 hover:bg-muted rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="relative flex-1 min-h-[400px] bg-black">
                <Cropper
                  image={tempImage}
                  crop={crop}
                  zoom={zoom}
                  aspect={1}
                  cropShape="round"
                  showGrid={false}
                  onCropChange={setCrop}
                  onCropComplete={onCropComplete}
                  onZoomChange={setZoom}
                />
              </div>
              
              <div className="p-8 space-y-6">
                <div className="space-y-4">
                  <div className="flex justify-between text-xs font-bold text-muted-foreground uppercase tracking-widest">
                    <span>Zoom</span>
                    <span>{Math.round(zoom * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    value={zoom}
                    min={1}
                    max={3}
                    step={0.1}
                    aria-labelledby="Zoom"
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                </div>
                
                <div className="flex gap-4">
                  <button
                    onClick={() => setIsCropModalOpen(false)}
                    className="flex-1 py-4 bg-muted text-foreground rounded-[24px] font-bold text-sm hover:bg-muted/80 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveCrop}
                    disabled={isUploading}
                    className="flex-1 py-4 bg-primary text-primary-foreground rounded-[24px] font-bold text-sm hover:opacity-90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isUploading ? (
                      <div className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Save size={18} />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Full Photo Overlay */}
      <AnimatePresence>
        {showFullPhoto && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md cursor-pointer"
            onClick={() => setShowFullPhoto(false)}
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative max-w-2xl w-full p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setShowFullPhoto(false)}
                className="absolute top-8 right-8 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors backdrop-blur-md z-10"
              >
                <X size={24} />
              </button>
              
              <div className="aspect-square rounded-[40px] overflow-hidden bg-muted shadow-2xl border-4 border-white/10">
                {image ? (
                  <img src={image} alt={name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/20">
                    <User size={120} />
                  </div>
                )}
              </div>
              
              <div className="mt-8 text-center">
                <h3 className="text-2xl font-bold text-white mb-2">{name}</h3>
                <p className="text-white/60 capitalize">{user.role}</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
