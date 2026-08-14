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

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await authApi.login(username, password);
      localStorage.setItem("authToken", res.data.token);
      localStorage.setItem("authUsername", res.data.username);
      navigate("/");
    } catch (err) {
      setError(err.response?.data || "Login failed - check your username and password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout imageSrc={adminImage}>
      <Typography
        sx={{ fontFamily: "'Sora', sans-serif", fontWeight: 700, fontSize: "1.75rem", mb: 0.5 }}
      >
        Welcome back
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Log in to your School Admin Console.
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
          {loading ? "Logging in..." : "Log in"}
        </Button>
      </form>

      <Typography variant="body2" sx={{ mt: 3, textAlign: "center" }}>
        Don't have an account?{" "}
        <Link component={RouterLink} to="/register" sx={{ color: "#1a237e", fontWeight: 600 }}>
          Register
        </Link>
      </Typography>
    </AuthLayout>
  );
}
