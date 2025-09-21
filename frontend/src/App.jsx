import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'

import './App.css'
import Vibe from './pages/Vibe'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Vibe />} />
      </Routes>
    </Router>
  )
}

export default App
