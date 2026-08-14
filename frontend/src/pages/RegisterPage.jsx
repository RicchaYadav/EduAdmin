import { useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { Box, TextField, Button, Typography, Alert, Link } from "@mui/material";
import { authApi } from "../api/auth";
import AuthLayout from "../components/AuthLayout";
import adminImage from "../assets/admin.png";

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: 1.5,
  },
};

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.register(username, password);
      localStorage.setItem("authToken", res.data.token);
      localStorage.setItem("authUsername", res.data.username);
      navigate("/");
    } catch (err) {
      setError(err.response?.data || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout imageSrc={adminImage}>
      <Typography
        sx={{ fontFamily: "'Sora', sans-serif", fontWeight: 700, fontSize: "1.75rem", mb: 0.5 }}
      >
        Create an account
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Set up admin access to the School Admin Console.
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 1.5 }}>{error}</Alert>}

      <form onSubmit={handleSubmit}>
        <Typography variant="body2" sx={{ mb: 0.5, fontWeight: 500 }}>Username</Typography>
        <TextField
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          fullWidth
          size="small"
          sx={{ ...inputSx, mb: 2.5 }}
          autoFocus
        />

        <Typography variant="body2" sx={{ mb: 0.5, fontWeight: 500 }}>Password</Typography>
        <TextField
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          fullWidth
          size="small"
          sx={{ ...inputSx, mb: 2.5 }}
          helperText="At least 6 characters"
        />

        <Typography variant="body2" sx={{ mb: 0.5, fontWeight: 500 }}>Confirm password</Typography>
        <TextField
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          fullWidth
          size="small"
          sx={inputSx}
        />

        <Button
          type="submit"
          variant="contained"
          fullWidth
          size="large"
          disabled={loading}
          sx={{
            mt: 3.5,
            borderRadius: 1.5,
            textTransform: "none",
            fontWeight: 600,
            fontSize: "1rem",
            py: 1.2,
            bgcolor: "#1a237e",
            "&:hover": { bgcolor: "#141b5e" },
          }}
        >
          {loading ? "Creating account..." : "Register"}
        </Button>
      </form>

      <Typography variant="body2" sx={{ mt: 3, textAlign: "center" }}>
        Already have an account?{" "}
        <Link component={RouterLink} to="/login" sx={{ color: "#1a237e", fontWeight: 600 }}>
          Log in
        </Link>
      </Typography>
    </AuthLayout>
  );
}
