// import React, { useState } from "react";
// import {
//   Button,
//   TextField,
//   InputAdornment,
//   IconButton,
//   Typography,
//   Box,
// } from "@mui/material";
// import { Visibility, VisibilityOff } from "@mui/icons-material";
// import { useNavigate } from "react-router-dom";
// import axios from "axios";
// import backgroundImage from "../assets/hostelimg.jpg";

// const LoginPage = () => {
//   const [showPassword, setShowPassword] = useState(false);
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const navigate = useNavigate();

//   const handleSignIn = async () => {
//     try {
//       const response = await axios.post(
//         "http://localhost:5000/api/auth/login",
//         {
//           email,
//           password,
//         }
//       );

//       const { token, user } = response.data;
//       localStorage.setItem("token", token);
//       localStorage.setItem("user", JSON.stringify(user));

//       switch (user.role) {
//         case "student":
//           navigate("/userprofile");
//           break;
//         case "canteenAdmin":
//           navigate("/canteenadmin");
//           break;
//         case "messAdmin":
//           navigate("/messadmin");
//           break;
//         case "cashierAdmin":
//           navigate("/cashieradmin");
//           break;
//         default:
//           navigate("/");
//           break;
//       }
//     } catch (err) {
//       setError(err.response?.data?.message || "Login failed. Try again.");
//     }
//   };

//   return (
//     <Box
//       className="login-container flex items-center justify-center w-screen h-screen"
//       sx={{
//         backgroundImage: `url(${backgroundImage})`,
//         backgroundSize: "cover",
//         backgroundPosition: "center",
//         position: "relative",
//         overflow: "hidden",
//       }}
//     >
//       {/* Black overlay */}
//       <Box
//         className="absolute inset-0"
//         sx={{ backgroundColor: "black", opacity: 0.5 }}
//       />

//       {/* Login box */}
//       <Box
//         className="w-full max-w-md p-8 bg-white bg-opacity-90 shadow-lg rounded-lg z-10"
//         sx={{
//           transition: "transform 0.3s ease",
//           "&:hover": { transform: "scale(1.02)" },
//         }}
//       >
//         <Typography variant="h4" align="center" color="primary">
//           Welcome to PuhReV!
//         </Typography>
//         <Typography align="center" mb={2} color="secondary">
//           Enter your details to log in.
//         </Typography>

//         {error && <Typography color="error">{error}</Typography>}

//         <TextField
//           label="Email"
//           fullWidth
//           className="mb-4"
//           value={email}
//           onChange={(e) => setEmail(e.target.value)}
//         />

//         <TextField
//           label="Password"
//           type={showPassword ? "text" : "password"}
//           fullWidth
//           className="mb-4"
//           value={password}
//           onChange={(e) => setPassword(e.target.value)}
//           InputProps={{
//             endAdornment: (
//               <InputAdornment position="end">
//                 <IconButton onClick={() => setShowPassword(!showPassword)}>
//                   {showPassword ? <Visibility /> : <VisibilityOff />}
//                 </IconButton>
//               </InputAdornment>
//             ),
//           }}
//         />

//         <Button
//           variant="contained"
//           color="primary"
//           fullWidth
//           onClick={handleSignIn}
//         >
//           Sign In
//         </Button>

//       </Box>
//     </Box>
//   );
// };

// export default LoginPage;

import React, { useState } from "react";
import {
  Button,
  TextField,
  InputAdornment,
  IconButton,
  Typography,
  Box,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import backgroundImage from "../assets/hostelimg.jpg";

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSignIn = async () => {
    try {
      const response = await axios.post(
        "http://localhost:6000/api/auth/login",
        {
          email,
          password,
        }
      );

      const { token, user } = response.data;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      switch (user.role) {
        case "student":
          navigate("/userprofile");
          break;
        case "canteenAdmin":
          navigate("/canteenadmin");
          break;
        case "messAdmin":
          navigate("/messadmin");
          break;
        case "cashierAdmin":
          navigate("/cashieradmin");
          break;
        default:
          navigate("/");
          break;
      }
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Try again.");
    }
  };

  return (
    <Box
      className="login-container flex items-center justify-center w-screen h-screen"
      sx={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Black overlay */}
      <Box
        className="absolute inset-0"
        sx={{ backgroundColor: "black", opacity: 0.5 }}
      />

      {/* Login box */}
      <Box
        className="w-full max-w-md p-8 bg-white bg-opacity-90 shadow-lg rounded-lg z-10"
        sx={{
          transition: "transform 0.3s ease",
          "&:hover": { transform: "scale(1.02)" },
        }}
      >
        <Typography variant="h4" align="center" color="primary">
          Welcome to PuhReV!
        </Typography>
        <Typography align="center" mb={2} color="secondary">
          Enter your details to log in.
        </Typography>

        {error && <Typography color="error">{error}</Typography>}

        <TextField
          label="Email"
          fullWidth
          className="mb-4"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <TextField
          label="Password"
          type={showPassword ? "text" : "password"}
          fullWidth
          className="mb-4"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <Visibility /> : <VisibilityOff />}
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        <Button
          variant="contained"
          color="primary"
          fullWidth
          onClick={handleSignIn}
          className="mb-4"
        >
          Sign In
        </Button>

        <Typography align="center" mt={2}>
          Don't have an account?{" "}
          <span
            onClick={() => navigate("/signup")}
            style={{
              color: "#1976d2",
              fontWeight: "bold",
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            Sign Up
          </span>
        </Typography>
      </Box>
    </Box>
  );
};

export default LoginPage;
