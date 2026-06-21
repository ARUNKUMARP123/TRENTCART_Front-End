import React, { useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Badge,
  Button,
  Box,
  Menu,
  MenuItem,
  Drawer,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import {
  ShoppingCart,
  AccountCircle,
  Menu as MenuIcon,
  Watch,
  AdminPanelSettings,
} from "@mui/icons-material";
import { useNavigate, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../../store/slices/authSlice";
import { clearCartLocal } from "../../store/slices/cartSlice";

const routes = {
  Home: "/",
  Watches: "/products",
  Cart: "/cart",
  Orders: "/orders",
};

const Navbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.cart);
  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearCartLocal());
    setAnchorEl(null);
    navigate("/");
  };

  return (
    <AppBar
      position="sticky"
      sx={{ backgroundColor: "#0D0D0D", borderBottom: "1px solid #C9A84C33" }}
    >
      <Toolbar>
        {/* Logo */}
        <IconButton
          sx={{ mr: 1, color: "#C9A84C" }}
          onClick={() => setMobileOpen(true)}
        >
          <MenuIcon />
        </IconButton>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flexGrow: 1,
            cursor: "pointer",
          }}
          onClick={() => navigate("/")}
        >
          <Watch sx={{ color: "#C9A84C", mr: 1 }} />
          <Typography
            variant="h6"
            sx={{
              color: "#C9A84C",
              fontFamily: '"Playfair Display", serif',
              letterSpacing: "0.2em",
              fontWeight: 700,
            }}
          >
            TRENDCART
          </Typography>
        </Box>

        {/* Nav Links */}
        <Box sx={{ display: { xs: "none", md: "flex" }, gap: 2, mr: 2 }}>
          <Button
            color="inherit"
            component={Link}
            to="/products"
            sx={{ color: "#B0A080", "&:hover": { color: "#C9A84C" } }}
          >
            Watches
          </Button>
          {user?.role === "ADMIN" && (
            <Button
              startIcon={<AdminPanelSettings />}
              component={Link}
              to="/admin"
              sx={{ color: "#C9A84C" }}
            >
              Admin
            </Button>
          )}
        </Box>

        {/* Cart */}
        {user && (
          <IconButton
            onClick={() => navigate("/cart")}
            sx={{ color: "#C9A84C", mr: 1 }}
          >
            <Badge badgeContent={cartCount} color="error">
              <ShoppingCart />
            </Badge>
          </IconButton>
        )}

        {/* Auth */}
        {user ? (
          <>
            <IconButton
              onClick={(e) => setAnchorEl(e.currentTarget)}
              sx={{ color: "#C9A84C" }}
            >
              <AccountCircle />
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}
            >
              <MenuItem disabled sx={{ color: "#B0A080", fontSize: "0.85rem" }}>
                {user.email}
              </MenuItem>
              <MenuItem
                onClick={() => {
                  navigate("/orders");
                  setAnchorEl(null);
                }}
              >
                My Orders
              </MenuItem>
              <MenuItem onClick={handleLogout} sx={{ color: "#F44336" }}>
                Logout
              </MenuItem>
            </Menu>
          </>
        ) : (
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              variant="outlined"
              size="small"
              onClick={() => navigate("/login")}
              sx={{ borderColor: "#C9A84C", color: "#C9A84C" }}
            >
              Login
            </Button>
            <Button
              variant="contained"
              size="small"
              onClick={() => navigate("/register")}
            >
              Sign Up
            </Button>
          </Box>
        )}
      </Toolbar>

      {/* Mobile Drawer */}
      <Drawer open={mobileOpen} onClose={() => setMobileOpen(false)}>
        <Box
          sx={{ width: 250, backgroundColor: "#0D0D0D", height: "100%", pt: 2 }}
        >
          <List>
            {Object.keys(routes).map((text) => (
              <ListItem
                key={text}
                onClick={() => {
                  navigate(routes[text]);
                  setMobileOpen(false);
                }}
              >
                <ListItemText primary={text} />
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
    </AppBar>
  );
};

export default Navbar;
