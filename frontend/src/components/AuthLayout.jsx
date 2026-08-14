import { Box, Typography } from "@mui/material";
import SchoolIcon from "@mui/icons-material/School";

// Shared shell for both Login and Register - keeps the two pages visually
// identical (same panel, same brand side) so switching between them feels
// like one continuous flow, not two different screens.
//
// TO USE YOUR OWN IMAGE: replace the `imageSrc` prop below (passed from
// LoginPage/RegisterPage) or just change the default in this file. If the
// image fails to load (or you haven't added one yet), the panel gracefully
// falls back to the indigo pattern background + tagline text below, so
// nothing breaks in the meantime.
export default function AuthLayout({ children, imageSrc }) {
  return (
    <Box sx={{ minHeight: "100vh", display: "flex" }}>
      {/* Left panel - the actual form (Login or Register) */}
      <Box
        sx={{
          width: { xs: "100%", md: "45%" },
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "#fdfdfd",
          px: { xs: 3, sm: 6 },
          py: 6,
        }}
      >
        <Box sx={{ width: "100%", maxWidth: 380 }}>{children}</Box>
      </Box>

      {/* Right panel - brand side. Hidden on mobile (md breakpoint down) so
          the form gets the full screen on small devices instead of being
          squeezed next to a decorative panel. */}
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          width: "55%",
          position: "relative",
          bgcolor: "#1a237e",
          overflow: "hidden",
          alignItems: "flex-end",
          p: 6,
          // Signature element: a faint ruled-notebook-line pattern, evoking
          // school stationery without leaning on a literal notebook image -
          // quiet enough to sit behind either the fallback text or your photo.
          backgroundImage: `repeating-linear-gradient(
            to bottom,
            transparent,
            transparent 47px,
            rgba(232, 185, 106, 0.18) 47px,
            rgba(232, 185, 106, 0.18) 49px
          )`,
        }}
      >
        {imageSrc && (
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
              opacity: 0.85,
            }}
          />
        )}

        {/* Overlay gradient so text stays readable whether or not an image is present */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, rgba(26,35,126,0.15) 0%, rgba(26,35,126,0.85) 100%)",
          }}
        />

        <Box sx={{ position: "relative", color: "#fff" }}>
          <SchoolIcon sx={{ fontSize: 40, mb: 2, color: "#e8b96a" }} />
          <Typography
            sx={{
              fontFamily: "'Sora', sans-serif",
              fontWeight: 700,
              fontSize: { md: "2rem", lg: "2.5rem" },
              lineHeight: 1.15,
              mb: 1.5,
            }}
          >
            One console for<br />the whole school day.
          </Typography>
          <Typography sx={{ opacity: 0.8, maxWidth: 380, fontSize: "0.95rem" }}>
            Timetables, attendance, admissions, and staffing - kept in sync, so nothing falls through the cracks.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
