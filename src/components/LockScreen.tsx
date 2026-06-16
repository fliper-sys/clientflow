import React, { useState, useEffect } from 'react';
import { ShieldCheck, Eye, EyeOff, KeyRound, MonitorCheck, Fingerprint, ScanFace } from 'lucide-react';
import { motion } from 'motion/react';
import { Capacitor } from '@capacitor/core';
import { NativeBiometric, BiometryType } from 'capacitor-native-biometric';

interface LockScreenProps {
  onUnlock: () => void;
}

export default function LockScreen({ onUnlock }: LockScreenProps) {
  const [pin, setPin] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [showPin, setShowPin] = useState(false);
  const CORRECT_PIN = '1234';

  // Biometrics details State
  const [isNativeMobile, setIsNativeMobile] = useState<boolean>(false);
  const [hasBiometric, setHasBiometric] = useState<boolean>(false);
  const [biometryType, setBiometryType] = useState<BiometryType | null>(null);
  const [biometricError, setBiometricError] = useState<string | null>(null);

  useEffect(() => {
    const checkBiometricAvailability = async () => {
      const isNative = Capacitor.isNativePlatform();
      setIsNativeMobile(isNative);
      
      if (isNative) {
        try {
          const result = await NativeBiometric.isAvailable();
          if (result.isAvailable) {
            setHasBiometric(true);
            setBiometryType(result.biometryType);
            // Proactive auto-trigger on mount for native experience
            setTimeout(() => {
              triggerBiometricUnlock();
            }, 300);
          }
        } catch (err) {
          console.error("Native biometric availability check failed:", err);
        }
      }
    };
    checkBiometricAvailability();
  }, []);

  const triggerBiometricUnlock = async () => {
    setBiometricError(null);
    try {
      await NativeBiometric.verifyIdentity({
        title: "ClientFlow Lock",
        subtitle: "Secure Access Unlock",
        description: "Please verify your biometrics to access confidential clinical logs.",
        reason: "Access Practice Records",
        negativeButtonText: "Use Security PIN",
        useFallback: true,
        maxAttempts: 5,
      });

      // Unlock upon successful biometric auth
      setError(null);
      setPin('1234');
      setTimeout(() => {
        onUnlock();
      }, 150);
    } catch (err: any) {
      console.warn("Native biometric lock verification failed or cancelled:", err);
      // BiometricAuthError cases: USER_CANCEL=16, USER_FALLBACK=17, APP_CANCEL=11
      if (err?.code === 16 || err?.code === 11) {
        setBiometricError("Authentication cancelled.");
      } else {
        setBiometricError("Biometric auth failed or is not configured. Use practice PIN.");
      }
    }
  };

  const handleNumClick = (num: string) => {
    setError(null);
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      if (newPin === CORRECT_PIN) {
        setTimeout(() => {
          onUnlock();
        }, 150);
      } else if (newPin.length === 4) {
        setTimeout(() => {
          setError('Invalid Security PIN. Access Denied.');
          setPin('');
        }, 200);
      }
    }
  };

  const handleBackspace = () => {
    setPin(pin.slice(0, -1));
    setError(null);
  };

  const simulateBiometric = () => {
    setError(null);
    setBiometricError(null);
    setPin('1234');
    setTimeout(() => {
      onUnlock();
    }, 150);
  };

  const getBiometricName = () => {
    if (biometryType === null) return "Biometrics";
    switch (biometryType) {
      case BiometryType.TOUCH_ID:
        return "Touch ID";
      case BiometryType.FACE_ID:
        return "Face ID";
      case BiometryType.FINGERPRINT:
        return "Fingerprint Scan";
      case BiometryType.FACE_AUTHENTICATION:
        return "Face Unlock";
      case BiometryType.IRIS_AUTHENTICATION:
        return "Iris Scan";
      case BiometryType.MULTIPLE:
        return "Biometrics (Finger/Face)";
      default:
        return "Biometric ID";
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-center text-slate-100 z-50 p-4">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl flex flex-col items-center"
      >
        <div className="bg-emerald-500/10 text-emerald-400 p-4 rounded-full mb-4">
          <ShieldCheck className="w-12 h-12" />
        </div>
        
        <h1 className="text-2xl font-bold tracking-tight text-white mb-1">ClientFlow Security Lock</h1>
        <p className="text-xs text-slate-400 text-center uppercase tracking-widest mb-6">
          LBtech · HIPAA & NDPR Compliant
        </p>

        <p className="text-sm text-slate-300 text-center mb-8 max-w-xs">
          Therapist verification required. Enter default practice PIN <code className="bg-slate-800 px-1.5 py-0.5 rounded text-emerald-400">1234</code> or verify identity using integrated biometrics.
        </p>

        {/* PIN display indicators */}
        <div className="flex items-center space-x-3 mb-4">
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              className={`w-4 h-4 rounded-full border-2 ${
                index < pin.length 
                  ? 'bg-emerald-400 border-emerald-400' 
                  : 'bg-transparent border-slate-700'
              } transition-all duration-150`}
            />
          ))}
        </div>

        {/* Action Toggle to show text */}
        <button 
          onClick={() => setShowPin(!showPin)} 
          type="button"
          className="text-xs text-slate-500 hover:text-slate-300 mb-6 flex items-center gap-1.5"
        >
          {showPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {showPin ? 'Hide PIN characters' : 'Show typing'}
        </button>

        {showPin && pin.length > 0 && (
          <div className="text-xl font-mono text-emerald-300 tracking-widest mb-4">
            {pin}
          </div>
        )}

        {error && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-sm text-rose-400 mb-6 font-medium bg-rose-500/10 px-3 py-1.5 rounded-lg border border-rose-500/20"
          >
            {error}
          </motion.p>
        )}

        {/* Numeric Pad */}
        <div className="grid grid-cols-3 gap-4 mb-8 w-64 justify-items-center">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              onClick={() => handleNumClick(num)}
              className="w-16 h-16 rounded-full bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-xl font-semibold flex items-center justify-center transition-colors shadow-inner text-white border border-slate-800"
            >
              {num}
            </button>
          ))}
          <button
            onClick={() => setPin('')}
            className="text-xs font-semibold text-slate-400 hover:text-slate-200 uppercase tracking-wider flex items-center justify-center"
          >
            Clear
          </button>
          <button
            onClick={() => handleNumClick('0')}
            className="w-16 h-16 rounded-full bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-xl font-semibold flex items-center justify-center transition-colors shadow-inner text-white border border-slate-800"
          >
            0
          </button>
          <button
            onClick={handleBackspace}
            className="text-xs font-semibold text-slate-400 hover:text-slate-200 uppercase tracking-wider flex items-center justify-center"
          >
            Delete
          </button>
        </div>

        {/* Interactive Biometrics Area */}
        <div className="w-full border-t border-slate-800 pt-6 mt-2 space-y-4">
          <div className="text-center">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
              {isNativeMobile ? 'Native Biometric Access' : 'Biometric System Bridge'}
            </span>
          </div>

          {isNativeMobile && hasBiometric ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => triggerBiometricUnlock()}
                className="w-full py-3 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-2xl flex items-center justify-center gap-2.5 transition active:scale-98 shadow-lg shadow-emerald-500/10 cursor-pointer"
              >
                {biometryType === BiometryType.FACE_ID || biometryType === BiometryType.FACE_AUTHENTICATION ? (
                  <ScanFace className="w-5 h-5 animate-pulse" />
                ) : (
                  <Fingerprint className="w-5 h-5 animate-pulse" />
                )}
                <span>Unlock with {getBiometricName()}</span>
              </button>

              {biometricError && (
                <p className="text-[11px] text-center text-rose-450 font-medium">
                  ⚠️ {biometricError}
                </p>
              )}
            </div>
          ) : isNativeMobile ? (
            <div className="bg-slate-950 border border-amber-500/10 rounded-xl p-3 text-center">
              <p className="text-[11.5px] text-amber-400 leading-relaxed font-medium">
                Biometrics are not set up or configured on this device. Please enter your Security PIN to unlock.
              </p>
            </div>
          ) : (
            /* Web Simulator Sandbox */
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span>Capacitor Bridge:</span>
                <span className="text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" />
                  Web Engine Active
                </span>
              </div>
              
              <div className="text-[11px] text-slate-400 leading-normal">
                This secure gate utilizes the <code className="bg-slate-900 text-emerald-405 px-1 rounded font-mono">capacitor-native-biometric</code> plugin. You can test both unlock responses in the sandbox below:
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={simulateBiometric}
                  className="py-2.5 px-3 bg-emerald-500/10 hover:bg-emerald-500/15 text-emerald-400 border border-emerald-500/15 font-semibold rounded-xl flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer"
                  title="Simulate successful biometric matches"
                >
                  <Fingerprint className="w-4 h-4 text-emerald-405" />
                  <span>Pass Sim</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setBiometricError("Simulated Device lockout: Credentials signature mismatch.");
                  }}
                  className="py-2.5 px-3 bg-rose-500/10 hover:bg-rose-500/15 text-rose-400 border border-rose-500/15 font-semibold rounded-xl flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer"
                  title="Simulate fingerprint user cancel or verification failure"
                >
                  <ScanFace className="w-4 h-4 text-rose-405" />
                  <span>Fail Sim</span>
                </button>
              </div>

              {biometricError && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-[10.5px] text-rose-400 text-center font-medium bg-rose-500/5 py-1 px-2 border border-rose-500/10 rounded-lg block"
                >
                  ⚠️ {biometricError}
                </motion.p>
              )}
            </div>
          )}
        </div>

        <div className="mt-8 flex items-center gap-2 text-slate-500 text-xs text-center border-t border-slate-800 pt-4 w-full justify-center">
          <MonitorCheck className="w-3.5 h-3.5" />
          <span>ClientFlow secure offline gate</span>
        </div>
      </motion.div>
    </div>
  );
}
