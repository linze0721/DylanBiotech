// src/hooks/auth/useGoogleAuth.ts
import { useMutation } from "@tanstack/react-query"
import { auth, googleProvider, signInWithPopup } from "@/lib/firebaseClient"
import { useAuth } from '@/modules/auth/store/useAuthStore'

export const useGoogleAuth = () => {
  const { loginWithGoogle } = useAuth()

  return useMutation({
    mutationFn: async () => {
      if (typeof window === "undefined") {
        throw new Error("Google Sign-In is only available in browser")
      }
      if (!auth?.app || !googleProvider) {
        throw new Error("Firebase Auth is not fully configured")
      }

      try {
        console.log("🔵 Spawning Google popup navigation event...")
        const result = await signInWithPopup(auth, googleProvider)
        console.log("✅ Google popup successful. UID:", result.user.uid)
        
        // Extract real email from providerData (always available client-side)
        const googleData = result.user.providerData?.find(p => p.providerId === "google.com")
        const email = result.user.email || googleData?.email || null
        const name = result.user.displayName || googleData?.displayName || null
        const avatar = result.user.photoURL || googleData?.photoURL || null
        
        console.log("📧 Extracted Google email:", email)
        console.log("👤 Extracted Google name:", name)
        
        const idToken = await result.user.getIdToken()
        console.log("🔵 Pumping JWT + profile data into core Auth engine...")
        
        // Send email, name, avatar alongside the idToken so the backend
        // doesn't need to call admin.auth().getUser() (which requires valid service account keys)
        await loginWithGoogle(idToken, email, name, avatar)
        console.log("✅ User logged in and state persisted")

        return { success: true }
      } catch (error: any) {
        console.error("❌ Google popup sign-in error:", error)
        if (error.code === "auth/popup-closed-by-user") {
          throw new Error("Sign-in was cancelled. Please try again.")
        } else if (error.code === "auth/internal-error") {
          throw new Error("Authentication service error. Please try again later.")
        }
        throw error
      }
    },
  })
}