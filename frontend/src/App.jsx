import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'

import './App.css'
import Vibe from './pages/Vibe'

// 1. Import the new pages
import CommunityFeed from './pages/CommunityFeed'
import CreatePost from './pages/CreatePost'
import PostDetail from './pages/PostDetail'
import CreateCommunity from './pages/CreateCommunity' // <-- IMPORT THIS

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Vibe />} />
        
        {/* Community routes */}
        <Route path="/community" element={<CommunityFeed />} />
        <Route path="/community/new" element={<CreatePost />} />
        <Route path="/community/post/:postId" element={<PostDetail />} />
        
        {/* --- ADD THIS NEW ROUTE --- */}
        <Route path="/communities/new" element={<CreateCommunity />} />

      </Routes>
    </Router>
  )
}

export default App
