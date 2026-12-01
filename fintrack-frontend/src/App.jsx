// //
// // import { useAuth } from "./context/AuthContext";
// //
// // function App() {
// //
// //   const {
// //     user,
// //     loading,
// //     isAuthenticated,
// //     login,
// //     logout,
// //   } = useAuth();
// //
// //   if (loading) {
// //     return <h2>Checking authentication...</h2>;
// //   }
// //
// //   const handleLogin = async () => {
// //
// //     try {
// //       await login({
// //         email: "adarsha@example.com",
// //         password: "Password@123",
// //       });
// //
// //       alert("Login successful!");
// //
// //     } catch (error) {
// //       alert(
// //           error.response?.data?.message ||
// //           "Login failed"
// //       );
// //     }
// //   };
// //
// //   return (
// //       <div className="p-8">
// //
// //         <h1 className="text-2xl font-bold">
// //           FinTrack Authentication Test
// //         </h1>
// //
// //         {isAuthenticated ? (
// //
// //             <div className="mt-5">
// //
// //               <h2>Welcome, {user?.name}</h2>
// //
// //               <button
// //                   onClick={logout}
// //                   className="mt-4 bg-red-500 text-white px-4 py-2 rounded"
// //               >
// //                 Logout
// //               </button>
// //
// //             </div>
// //
// //         ) : (
// //
// //             <button
// //                 onClick={handleLogin}
// //                 className="mt-4 bg-blue-600 text-white px-4 py-2 rounded"
// //             >
// //               Test Login
// //             </button>
// //
// //         )}
// //
// //       </div>
// //   );
// // }
// //
// // export default App;
//
//
// // import { BrowserRouter } from "react-router-dom";
// // import AppRoutes from "./routes/AppRoutes";
// //
// // function App() {
// //   return (
// //       <BrowserRouter>
// //         <AppRoutes />
// //       </BrowserRouter>
// //   );
// // }
// //
// // export default App;
//
//
// import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
//
// import Login from "./auth/Login";
// import Register from "./auth/Register";
//
//
// function App() {
//   return (
//       <BrowserRouter>
//         <Routes>
//           <Route path="/" element={<Navigate to="/login" />} />
//
//           <Route path="/login" element={<Login />} />
//           <Route path="/register" element={<Register />} />
//
//           <Route path="*" element={<h2>404 - Page Not Found</h2>} />
//         </Routes>
//       </BrowserRouter>
//   );
// }
//
// export default App;


import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";

export default function App() {
    return (
        <BrowserRouter>
            <AppRoutes />
        </BrowserRouter>
    );
}
