// import React, { useState } from "react";
// import {
//   Button,
//   TextField,
//   FormControl,
//   Select,
//   MenuItem,
//   IconButton,
//   InputAdornment,
// } from "@mui/material";
// import { Visibility, VisibilityOff } from "@mui/icons-material";
// import { useNavigate } from "react-router-dom";
// import axios from "axios"; // Import axios
// import backgroundImage from "../assets/hostelimg.jpg";

// const SignupPage = () => {
//   const [showPassword, setShowPassword] = useState(false);
//   const [name, setName] = useState("");
//   const [email, setEmail] = useState("");
//   const [phone, setPhone] = useState("");
//   const [rollNo, setRollNo] = useState("");
//   const [hostelId, setHostelId] = useState("");
//   const [role, setRole] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const navigate = useNavigate();

//   const handleSubmit = async () => {
//     try {
//       const response = await axios.post(
//         "http://localhost:5000/api/auth/signup",
//         {
//           name,
//           email,
//           phone,
//           rollNo,
//           hostelId,
//           role,
//           password,
//         }
//       );

//       localStorage.setItem("token", response.data.token); // Store token
//       localStorage.setItem("user", JSON.stringify(response.data.user)); // Store user details

//       navigate("/additional-info"); // Redirect after signup
//     } catch (err) {
//       setError(err.response?.data?.message || "Signup failed. Try again.");
//     }
//   };

//   return (
//     <div
//       className="login-container flex items-center justify-center w-screen h-screen"
//       sx={{
//         backgroundImage: `url(${backgroundImage})`,
//         backgroundSize: "cover",
//         backgroundPosition: "center",
//         position: "relative",
//         overflow: "hidden",
//       }}
//     >
//       <div className="w-full max-w-md p-8 bg-white bg-opacity-90 shadow-lg rounded-lg">
//         <h2 className="text-3xl font-bold text-center mb-4">Sign Up</h2>
//         <p className="text-center mb-6">Please fill in the details.</p>

//         {error && <p style={{ color: "red" }}>{error}</p>}

//         <TextField
//           label="Name"
//           fullWidth
//           className="mb-4"
//           value={name}
//           onChange={(e) => setName(e.target.value)}
//         />
//         <TextField
//           label="Email"
//           type="email"
//           fullWidth
//           className="mb-4"
//           value={email}
//           onChange={(e) => setEmail(e.target.value)}
//         />
//         <TextField
//           label="Contact Number"
//           type="tel"
//           fullWidth
//           className="mb-4"
//           value={phone}
//           onChange={(e) => setPhone(e.target.value)}
//         />
//         <TextField
//           label="Hostel Roll No"
//           fullWidth
//           className="mb-4"
//           value={rollNo}
//           onChange={(e) => setRollNo(e.target.value)}
//         />
//         <TextField
//           label="Hostel ID"
//           fullWidth
//           className="mb-4"
//           value={hostelId}
//           onChange={(e) => setHostelId(e.target.value)}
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

//         <FormControl fullWidth className="mb-4">
//           <Select
//             value={role}
//             onChange={(e) => setRole(e.target.value)}
//             displayEmpty
//           >
//             <MenuItem value="">Select Role</MenuItem>
//             <MenuItem value="student">Student</MenuItem>
//             <MenuItem value="canteenAdmin">Canteen Admin</MenuItem>
//             <MenuItem value="messAdmin">Mess Admin</MenuItem>
//             <MenuItem value="cashierAdmin">Cashier Admin</MenuItem>
//           </Select>
//         </FormControl>

//         <Button
//           variant="contained"
//           color="primary"
//           fullWidth
//           onClick={handleSubmit}
//         >
//           Sign Up
//         </Button>
//       </div>
//     </div>
//   );
// };

// export default SignupPage;

import React, { useState } from "react";
import {
  Button,
  TextField,
  FormControl,
  Select,
  MenuItem,
  IconButton,
  InputAdornment,
  Typography,
  Box,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import backgroundImage from "../assets/hostelimg.jpg";

const SignupPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [hostelId, setHostelId] = useState("");
  const [role, setRole] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async () => {
    try {
      const response = await axios.post(
        "http://localhost:6000/api/auth/signup",
        {
          name,
          email,
          phone,
          rollNo,
          hostelId,
          role,
          password,
        }
      );

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      navigate("/additional-info");
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed. Try again.");
    }
  };

  return (
    <div
      className="w-screen h-screen bg-cover bg-center relative flex items-center justify-center"
      style={{
        backgroundImage: `url(${backgroundImage})`,
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black opacity-50 z-0" />

      {/* Signup form box */}
      <div className="relative z-10 bg-white bg-opacity-90 shadow-xl rounded-xl p-8 w-full max-w-md">
        <Typography variant="h4" align="center" color="primary">
          Sign Up
        </Typography>
        <Typography align="center" mb={2} color="secondary">
          Please fill in the details.
        </Typography>

        {error && (
          <Typography color="error" className="mb-2">
            {error}
          </Typography>
        )}

        <TextField
          label="Name"
          fullWidth
          className="mb-4"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <TextField
          label="Email"
          type="email"
          fullWidth
          className="mb-4"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <TextField
          label="Contact Number"
          type="tel"
          fullWidth
          className="mb-4"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <TextField
          label="Hostel Roll No"
          fullWidth
          className="mb-4"
          value={rollNo}
          onChange={(e) => setRollNo(e.target.value)}
        />
        <TextField
          label="Hostel ID"
          fullWidth
          className="mb-4"
          value={hostelId}
          onChange={(e) => setHostelId(e.target.value)}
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
        <FormControl fullWidth className="mb-4">
          <Select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            displayEmpty
          >
            <MenuItem value="">Select Role</MenuItem>
            <MenuItem value="student">Student</MenuItem>
            <MenuItem value="canteenAdmin">Canteen Admin</MenuItem>
            <MenuItem value="messAdmin">Mess Admin</MenuItem>
            <MenuItem value="cashierAdmin">Cashier Admin</MenuItem>
          </Select>
        </FormControl>
        <Button
          variant="contained"
          color="primary"
          fullWidth
          onClick={handleSubmit}
        >
          Sign Up
        </Button>
      </div>
    </div>
  );
};

export default SignupPage;
