import { UserService } from "../users/user.service";
import { redisClient } from "../core/config/redis.config";
import { sendEmail } from "../communications/services/email.service";
import { generateWelcomeEmail } from "../communications/templates/email.templates";
import admin from "../core/config/firebase.config";
import { IUser, UserRole } from "../users/models/user.model";
import Address from '../users/models/address.model';
import { AppError } from "../core/errors/AppError";
import { TokenService } from "./token.service";
import logger from "../core/utils/logger";

export interface AuthResponse {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  role: UserRole;
  adminLevel?: number;
  permissions?: string[];
  addresses?: any[];
  token: string;
}

export class AuthService {
  private tokenService: TokenService;

  constructor(private userService: UserService) {
    this.tokenService = new TokenService();
  }

  // 🔐 Email/Password Register
  async registerWithEmail({
    name,
    email,
    password,
  }: {
    name: string;
    email: string;
    password: string;
  }): Promise<{ user: AuthResponse; rawRefreshToken: string }> {
    const normalizedEmail = email.toLowerCase().trim();
    const existing = await this.userService.findByEmail(normalizedEmail);
    if (existing) throw new AppError("User with this email already exists", 409);

    const user = await this.userService.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: UserRole.USER,
    });

    // Send welcome email (fire-and-forget)
    if (normalizedEmail) {
      const html = generateWelcomeEmail({ name: name.trim(), email: normalizedEmail });
      sendEmail({
        to: normalizedEmail,
        subject: 'Welcome to Dylan Biotech! 🎉',
        html,
      }).catch((err) => logger.error('Welcome email failed:', err));
    }

    return this.toAuthResponse(user);
  }

  // 🔐 Email/Password Login
  async loginWithEmail(
    email: string,
    password: string
  ): Promise<{ user: AuthResponse; rawRefreshToken: string }> {
    const normalizedEmail = email.toLowerCase().trim();
    const user = await this.userService.findByEmail(normalizedEmail);

    // Combined error message for security
    if (!user) throw new AppError("Invalid email or password", 401);

    if (!user.password) {
      throw new AppError(
        "This account uses passwordless login. Please use OTP or Google.",
        400
      );
    }

    const isMatch = await user.matchPassword(password.trim());
    if (!isMatch) throw new AppError("Invalid email or password", 401);

    return this.toAuthResponse(user);
  }

  // 🔐 Google OAuth
  async loginWithGoogle(
    idToken: string,
    clientProfile?: { email?: string | null; name?: string | null; avatar?: string | null }
  ): Promise<{ user: AuthResponse; rawRefreshToken: string }> {
    let decoded;
    try {
      decoded = await admin.auth().verifyIdToken(idToken);
    } catch (error) {
      throw new AppError("Invalid Google token", 401);
    }

    // Step 1: Determine the real email from multiple sources (in priority order)
    // Priority: client-provided email > decoded JWT email > getUser() providerData > synthetic fallback
    let googleEmail = clientProfile?.email || decoded.email;
    let googleName = clientProfile?.name || decoded.name;
    let googleAvatar = clientProfile?.avatar || decoded.picture || "";

    logger.debug("🔍 Google OAuth debug:", {
      clientEmail: clientProfile?.email,
      decodedEmail: decoded.email,
      resolvedEmail: googleEmail,
      uid: decoded.uid,
    });

    // Step 2: If still no email, attempt getUser() as a last resort
    // (This requires valid Firebase Admin service account credentials)
    if (!googleEmail) {
      try {
        const firebaseUser = await admin.auth().getUser(decoded.uid);
        logger.debug("🔍 Firebase providerData:", JSON.stringify(firebaseUser.providerData));

        const gProvider = firebaseUser.providerData.find(
          (p) => p.providerId === "google.com"
        );

        if (gProvider?.email) {
          googleEmail = gProvider.email;
          googleName = googleName || gProvider.displayName || undefined;
          googleAvatar = googleAvatar || gProvider.photoURL || "";
        }

        if (!googleEmail && firebaseUser.email) {
          googleEmail = firebaseUser.email;
        }
      } catch (fetchError) {
        logger.error("⚠️ Failed to fetch Firebase user record:", fetchError);
      }
    }

    // Step 3: Build the synthetic fallback email
    const syntheticEmail = `${decoded.uid.toLowerCase()}@google-oauth.com`;

    // Step 4: If we found the real email, check if there's an old synthetic record to migrate
    if (googleEmail && googleEmail !== syntheticEmail) {
      let user = await this.userService.findByEmail(googleEmail);
      if (user) {
        return this.toAuthResponse(user);
      }

      // Check for old synthetic record and migrate
      const syntheticUser = await this.userService.findByEmail(syntheticEmail);
      if (syntheticUser) {
        logger.info(`🔄 Migrating user ${syntheticUser._id} from ${syntheticEmail} → ${googleEmail}`);
        syntheticUser.email = googleEmail;
        syntheticUser.name = googleName || syntheticUser.name;
        await syntheticUser.save();
        return this.toAuthResponse(syntheticUser);
      }

      // No existing record — create fresh
      user = await this.userService.create({
        name: googleName || googleEmail.split("@")[0],
        email: googleEmail,
        avatar: googleAvatar,
        role: UserRole.USER,
      });
      return this.toAuthResponse(user);
    }

    // Step 5: Fallback — no real email found, use synthetic
    const fallbackEmail = googleEmail || syntheticEmail;
    let user = await this.userService.findByEmail(fallbackEmail);
    if (!user) {
      user = await this.userService.create({
        name: googleName || fallbackEmail.split("@")[0],
        email: fallbackEmail,
        avatar: googleAvatar,
        role: UserRole.USER,
      });
    }

    return this.toAuthResponse(user);
  }

  // 🔐 Send OTP
  async sendOtp(email: string): Promise<void> {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    try {
      await redisClient.set(`otp:${email}`, otp, { EX: 600 });
      await sendEmail({
        to: email,
        subject: "Your Login Code",
        html: `<h2>Your OTP: <strong>${otp}</strong></h2><p>Expires in 10 minutes.</p>`,
        text: `Your OTP is: ${otp}. It expires in 10 minutes.`,
      });
    } catch (error) {
      throw new AppError("Failed to send OTP", 500);
    }
  }

  // 🔐 OTP Login
  async loginWithOtp(
    email: string,
    otp: string,
    password?: string
  ): Promise<{ user: AuthResponse; rawRefreshToken: string }> {
    const storedOtp = await redisClient.get(`otp:${email}`);
    if (!storedOtp || storedOtp !== otp)
      throw new AppError("Invalid or expired OTP", 400);

    await redisClient.del(`otp:${email}`);

    let user = await this.userService.findByEmail(email);
    if (!user) {
      if (password === undefined)
        throw new AppError("Password is required for new users", 400);

      user = await this.userService.create({
        name: email.split("@")[0],
        email: email.toLowerCase().trim(),
        password,
        role: UserRole.USER,
      });
    }

    return this.toAuthResponse(user);
  }

  // 🔐 Firebase Phone Login
  async loginWithPhone(
    idToken: string,
    phone: string
  ): Promise<{ user: AuthResponse; rawRefreshToken: string }> {
    let decoded;
    try {
      decoded = await admin.auth().verifyIdToken(idToken);
    } catch (error) {
      throw new AppError("Invalid ID token", 401);
    }

    if (decoded.phone_number !== phone)
      throw new AppError("Phone number mismatch", 400);

    let user = await this.userService.findByPhone(phone);

    // Normalization: If exact match (+91...) fails, try finding without country code
    if (!user && phone.startsWith('+91')) {
      const localPhone = phone.slice(3); // Remove +91
      const localUser = await this.userService.findByPhone(localPhone);

      if (localUser) {
        // Found user with legacy format! Update them to E.164
        logger.info(`Normalizing phone for user ${localUser._id}: ${localPhone} -> ${phone}`);
        localUser.phone = phone;
        await localUser.save();
        user = localUser;
      }
    }

    if (!user) {
      user = await this.userService.create({
        name: `User ${phone.slice(-4)}`,
        phone,
        role: UserRole.USER,
      });
    }

    return this.toAuthResponse(user);
  }

  // 🔐 Reset Password
  async resetPassword(
    email: string,
    otp: string,
    newPassword: string
  ): Promise<{ user: AuthResponse; rawRefreshToken: string }> {
    const storedOtp = await redisClient.get(`otp:${email}`);
    if (!storedOtp || storedOtp !== otp)
      throw new AppError("Invalid or expired OTP", 400);

    await redisClient.del(`otp:${email}`);

    const normalizedEmail = email.toLowerCase().trim();
    const user = await this.userService.findByEmail(normalizedEmail);
    if (!user) throw new AppError("User not found", 404);

    await this.userService.updatePassword(user._id.toString(), newPassword);
    return this.toAuthResponse(user);
  }

  // 🔁 Refresh Access Token (using DB lookup)
  async refreshTokens(rawRefreshToken: string) {
    if (!rawRefreshToken) {
      throw new AppError("Refresh token is required", 400);
    }

    // Use TokenService to verify and revoke the old token
    // This handles finding by hash, checking expiry/revocation, and deleting/revoking it
    // It returns the userId associated with the token if valid
    const userId = await this.tokenService.verifyAndRevokeToken(rawRefreshToken);

    // Issue new tokens
    try {
      const tokens = await this.tokenService.issueTokens(userId);
      return tokens;
    } catch (err) {
      throw new AppError("Unable to generate new tokens", 500);
    }
  }

  // 📬 Check email
  async checkEmailExists(email: string): Promise<boolean> {
    const user = await this.userService.findByEmail(email);
    return !!user;
  }

  // 🚪 Logout
  async logout(rawRefreshToken: string): Promise<void> {
    if (!rawRefreshToken) return;
    try {
      // Just revoke it using TokenService - we don't need the userId returned
      await this.tokenService.verifyAndRevokeToken(rawRefreshToken);
    } catch (err) {
      // Ignore errors during logout (token might be invalid/expired already)
    }
  }

  // 🎫 Internal: Convert to response + tokens
  private async toAuthResponse(
    user: IUser
  ): Promise<{ user: AuthResponse; rawRefreshToken: string }> {
    const { accessToken, rawRefreshToken } = await this.tokenService.issueTokens(
      user._id.toString()
    );

    // Fetch user's addresses
    // Note: Ideally this should come from AddressService or UserRepository if coupled
    const addresses = await Address.find({ userId: user._id }).sort({ createdAt: -1 });

    return {
      user: {
        _id: user._id.toString(),
        name: user.name || "User",
        email: user.email,
        phone: user.phone,
        role: user.role || UserRole.USER,
        adminLevel: user.role === UserRole.ADMIN ? user.adminLevel : undefined,
        permissions: user.role === UserRole.ADMIN ? user.permissions : undefined,
        addresses: addresses,
        token: accessToken,
      },
      rawRefreshToken,
    };
  }
}