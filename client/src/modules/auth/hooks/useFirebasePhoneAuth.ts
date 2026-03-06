import { useState, useRef, useEffect } from "react";
import { auth } from "@/lib/firebaseClient";
import { signInWithPhoneNumber, RecaptchaVerifier, ConfirmationResult } from "firebase/auth";

export const useFirebasePhoneAuth = () => {
    const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
    const [isSendingOtp, setIsSendingOtp] = useState(false);
    const [error, setError] = useState("");
    const recaptchaInitialized = useRef(false);

    useEffect(() => {
        const initRecaptcha = () => {
            if (!recaptchaInitialized.current) {
                const container = document.getElementById("recaptcha-container");
                if (container) {
                    if (window.recaptchaVerifier) {
                        window.recaptchaVerifier.clear();
                    }
                    window.recaptchaVerifier = new RecaptchaVerifier(
                        auth,
                        "recaptcha-container",
                        {
                            size: "invisible",
                            callback: (response: any) => {
                                console.log("reCAPTCHA solved:", response);
                            },
                            "expired-callback": () => {
                                console.log("reCAPTCHA expired");
                            },
                        }
                    );
                    recaptchaInitialized.current = true;
                    console.log("✅ reCAPTCHA verifier initialized");
                }
            }
        };

        // Small delay to ensure DOM is ready
        const timer = setTimeout(initRecaptcha, 500);
        return () => clearTimeout(timer);
    }, []);

    const sendPhoneOtp = async (phone: string) => {
        if (!phone || phone.length < 10) {
            setError("Please enter a valid phone number");
            return false;
        }

        setIsSendingOtp(true);
        setError("");
        try {
            const container = document.getElementById("recaptcha-container");
            if (!container) throw new Error("reCAPTCHA container not found");

            if (!window.recaptchaVerifier) {
                // Re-init if missing
                window.recaptchaVerifier = new RecaptchaVerifier(
                    auth,
                    "recaptcha-container",
                    { size: "invisible" }
                );
            }

            const confirmation = await signInWithPhoneNumber(
                auth,
                phone,
                window.recaptchaVerifier
            );
            setConfirmationResult(confirmation);
            return true;
        } catch (err: any) {
            console.error("Firebase OTP Error:", err);
            setError("Failed to send OTP. Please try again.");
            return false;
        } finally {
            setIsSendingOtp(false);
        }
    };

    const verifyPhoneOtp = async (otp: string) => {
        if (!confirmationResult || !otp) {
            setError("Invalid OTP or session expired");
            return null;
        }

        try {
            setError("");
            const credential = await confirmationResult.confirm(otp);
            return credential;
        } catch (err: any) {
            setError("Verification failed. Please try again.");
            return null;
        }
    };

    const resetPhoneAuth = () => {
        setConfirmationResult(null);
        setError("");
        if (window.recaptchaVerifier) {
            try {
                window.recaptchaVerifier.clear();
            } catch (e) {
                console.warn("Failed to clear recaptcha", e);
            }
        }
        recaptchaInitialized.current = false;
    };

    return {
        sendPhoneOtp,
        verifyPhoneOtp,
        isSendingOtp,
        confirmationResult,
        error,
        resetPhoneAuth
    };
};
