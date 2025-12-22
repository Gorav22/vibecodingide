// import React from "react";
// import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
// import Signup from "./Signup";
// import Signin from "./Signin";
// import Dashboard from "./Dashboard";

// const App = () => {
//   return (
//     <Router>
//       <Routes>
//         <Route path="/signup" element={<Signup />} />
//         <Route path="/signin" element={<Signin />} />
//         <Route path="/dashboard" element={<Dashboard />} />
//         <Route path="*" element={<Signup />} />
//       </Routes>
//     </Router>
//   );
// };

// export default App;
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Signup from "./Signup";
import Signin from "./Signin";
import Dashboard from "./Dashboard";
import './App.css'
import Vibe from './pages/Vibe'
// import Login from './components/Login';

// 1. Import the new pages
import CommunityFeed from './pages/CommunityFeed'
import CreatePost from './pages/CreatePost'
import PostDetail from './pages/PostDetail'
import CreateCommunity from './pages/CreateCommunity' // <-- IMPORT THIS
import MockPreview from './pages/MockPreview';
import AdminPortal from './pages/AdminPortal';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Vibe />} />
        
        {/* Community routes */}
        <Route path="/community" element={<CommunityFeed />} />
        <Route path="/community/new" element={<CreatePost />} />
        <Route path="/community/post/:postId" element={<PostDetail />} />
         <Route path="/mock/:id" element={<MockPreview />} />
        {/* --- ADD THIS NEW ROUTE --- */}
        <Route path="/communities/new" element={<CreateCommunity />} />
        <Route path="/admin" element={<AdminPortal />} />

        <Route path="/signup" element={<Signup />} />
        <Route path="/signin" element={<Signin />} />
        {/* <Route path="/dashboard" element={<Dashboard />} /> */}
      </Routes>
    </Router>
  )
}

export default App