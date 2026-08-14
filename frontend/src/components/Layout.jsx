import { useState } from "react";
import { Drawer, List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography, Box, AppBar, IconButton, useMediaQuery, Tooltip } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import MenuIcon from "@mui/icons-material/Menu";
import LogoutIcon from "@mui/icons-material/Logout";
import SchoolIcon from "@mui/icons-material/School";
import PeopleIcon from "@mui/icons-material/People";
import MeetingRoomIcon from "@mui/icons-material/MeetingRoom";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import GroupsIcon from "@mui/icons-material/Groups";
import DashboardIcon from "@mui/icons-material/Dashboard";
import ClassIcon from "@mui/icons-material/Class";
import DocumentScannerIcon from "@mui/icons-material/DocumentScanner";
import QrCodeScannerIcon from "@mui/icons-material/QrCodeScanner";

const drawerWidth = 220;

// Each entry = one page in the sidebar. Adding a new page later just means
// adding a line here + a matching <Route> in App.jsx.
const navItems = [
  { label: "Dashboard", path: "/", icon: <DashboardIcon /> },
  { label: "Teachers", path: "/teachers", icon: <PeopleIcon /> },
  { label: "Rooms", path: "/rooms", icon: <MeetingRoomIcon /> },
  { label: "Subjects", path: "/subjects", icon: <MenuBookIcon /> },
  { label: "Class Sections", path: "/class-sections", icon: <ClassIcon /> },
  { label: "Students", path: "/students", icon: <GroupsIcon /> },
  { label: "Timetable", path: "/timetable", icon: <CalendarMonthIcon /> },
  { label: "Document Reader", path: "/documents", icon: <DocumentScannerIcon /> },
  { label: "Attendance", path: "/attendance", icon: <QrCodeScannerIcon /> },
];

export default function Layout({ children }) {
  const location = useLocation();
  const theme = useTheme();
  const navigate = useNavigate();
  const username = localStorage.getItem("authUsername");

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUsername");
    navigate("/login");
  };

  // Below MUI's "sm" breakpoint (~600px) counts as mobile - drawer becomes a
  // slide-in overlay instead of taking up permanent screen space
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = () => {
    // Closing the drawer after picking a page is what makes it feel like a
    // normal mobile app nav instead of staying stuck open over the content
    if (isMobile) setMobileOpen(false);
  };

  const drawerContent = (
    <List>
      {navItems.map((item) => (
        <ListItemButton
          key={item.path}
          component={NavLink}
          to={item.path}
          selected={location.pathname === item.path}
          onClick={handleNavClick}
        >
          <ListItemIcon>{item.icon}</ListItemIcon>
          <ListItemText primary={item.label} />
        </ListItemButton>
      ))}
    </List>
  );

  return (
    <Box sx={{ display: "flex" }}>
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1, bgcolor: "#1a237e" }}>
        <Toolbar>
          {isMobile && (
            <IconButton
              color="inherit"
              edge="start"
              onClick={() => setMobileOpen(true)}
              sx={{ mr: 1.5 }}
            >
              <MenuIcon />
            </IconButton>
          )}
          <SchoolIcon sx={{ mr: 1.5 }} />
          <Typography variant="h6" noWrap sx={{ fontSize: { xs: "1rem", sm: "1.25rem" }, flexGrow: 1 }}>
            School Admin Console
          </Typography>
          {username && (
            <Typography variant="body2" sx={{ mr: 1, display: { xs: "none", sm: "block" } }}>
              {username}
            </Typography>
          )}
          <Tooltip title="Log out">
            <IconButton color="inherit" onClick={handleLogout}>
              <LogoutIcon />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      {isMobile ? (
        // "temporary" = slides in over the content and darkens the background,
        // and closes on outside-tap - the standard mobile nav pattern
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }} // better mobile performance on reopen
          sx={{ "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box" } }}
        >
          <Toolbar />
          {drawerContent}
        </Drawer>
      ) : (
        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box" },
          }}
        >
          <Toolbar />
          {drawerContent}
        </Drawer>
      )}

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 1.5, sm: 3 },
          bgcolor: "#f4f6f8",
          minHeight: "100vh",
          width: { xs: "100%", sm: `calc(100% - ${drawerWidth}px)` },
          overflowX: "hidden",
        }}
      >
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
}
