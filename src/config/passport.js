import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import bcrypt from "bcrypt";
import { User } from "../models/user.model.js";

// username is required and unique. Google does not provide one, so derive a
// stable handle from the email plus the end of the Google id.
function usernameFromGoogleProfile(profile) {
  const email = profile.emails?.[0]?.value || "";
  const local = email.split("@")[0] || profile.displayName || "user";
  const base =
    local
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 20) || "user";
  const suffix = String(profile.id).slice(-6);
  return `${base}${suffix}`;
}

// --- Local: username + password ---
passport.use(
  new LocalStrategy(async (username, password, done) => {
    try {
      const user = await User.findOne({ username });
      if (!user || !user.password)
        return done(null, false, { message: "Invalid credentials" });

      const ok = await bcrypt.compare(password, user.password);
      if (!ok) return done(null, false, { message: "Invalid credentials" });

      return done(null, user);
    } catch (err) {
      return done(err);
    }
  })
);

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value?.toLowerCase();
        let user = await User.findOne({ googleId: profile.id });

        // Same email already registered locally: attach Google instead of
        // creating a second user.
        if (!user && email) {
          const existing = await User.findOne({ email });
          if (existing?.googleId && existing.googleId !== profile.id) {
            return done(null, false, {
              message: "Email is already linked to another Google account",
            });
          }
          if (existing && !existing.googleId) {
            existing.googleId = profile.id;
            if (!existing.avatar && profile.photos?.[0]?.value) {
              existing.avatar = profile.photos[0].value;
            }
            await existing.save();
          }
          user = existing;
        }

        if (!user) {
          if (!email) {
            return done(new Error("Google account has no email"));
          }
          user = await User.create({
            googleId: profile.id,
            email,
            username: usernameFromGoogleProfile(profile),
            displayName: profile.displayName || email,
            avatar: profile.photos?.[0]?.value,
          });
        }
        return done(null, user);
      } catch (err) {
        return done(err);
      }
    }
  )
);

// --- Session glue ---
passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  try {
    done(null, await User.findById(id).select("-password"));
  } catch (err) {
    done(err);
  }
});

export default passport;