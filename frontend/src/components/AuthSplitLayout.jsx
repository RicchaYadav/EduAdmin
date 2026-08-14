import { Box } from "@mui/material";
import SchoolIcon from "@mui/icons-material/School";

// Design tokens for the auth pages specifically:
// - Navy (#12184A -> #1a237e gradient) carries over the app's existing primary
//   color, so login doesn't feel like a different product
// - The right panel's grid-line pattern is a quiet nod to the actual subject -
//   timetables and structured schedules - rather than a generic gradient blob
// - Sora (display) + Inter (body) for a confident, modern admin-tool feel
//
// Swap YOUR OWN photo in easily: replace the `imageSrc` prop below (or pass
// a different one from LoginPage/RegisterPage) - drop your image file into
// the /public folder and reference it as "/your-file-name.jpg"
export default function AuthSplitLayout({ children, imageSrc = "/auth-illustration.jpg" }) {
  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {/* Form panel */}
      <Box
        sx={{
          width: { xs: "100%", md: "45%" },
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "#F7F8FC",
          p: { xs: 3, sm: 6 },
        }}
      >
        <Box sx={{ width: "100%", maxWidth: 380 }}>{children}</Box>
      </Box>

      {/* Image / brand panel - hidden on mobile so the form gets full width
          on small screens instead of squeezing both panels in */}
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          width: "55%",
          position: "relative",
          overflow: "hidden",
          bgcolor: "#12184A",
        }}
      >
        {/* Your image goes here - object-fit: cover crops it to fill the panel
            cleanly regardless of its original aspect ratio */}
        <Box
          component="img"
          src={imageSrc}
          alt=""
          onError={(e) => { e.target.style.display = "none"; }}
          sx={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />

        {/* Subtle grid-line pattern as a fallback backdrop (shows through if
            no image is set, and softly under a semi-transparent image too) -
            a quiet reference to timetables/structure rather than decoration
            for its own sake */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        {/* Gradient wash so overlay text stays legible regardless of what
            image gets dropped in */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(160deg, rgba(18,24,74,0.55) 0%, rgba(18,24,74,0.85) 100%)",
          }}
        />

        {/* Overlay content */}
        <Box
          sx={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            p: 6,
            color: "#fff",
            width: "100%",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <SchoolIcon fontSize="large" />
            <Box sx={{ fontFamily: "Sora, sans-serif", fontWeight: 700, fontSize: "1.15rem" }}>
              School Admin Console
            </Box>
          </Box>

          <Box>
            <Box
              sx={{
                fontFamily: "Sora, sans-serif",
                fontWeight: 800,
                fontSize: { md: "2.25rem", lg: "2.75rem" },
                lineHeight: 1.15,
                mb: 2,
                maxWidth: 420,
              }}
            >
              Run your school from one place.
            </Box>
            <Box sx={{ fontFamily: "Inter, sans-serif", fontSize: "1rem", opacity: 0.85, maxWidth: 380 }}>
              Timetables, attendance, and admissions - organized, automated, and always up to date.
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
