import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Stats from './pages/Stats'
import Favorites from './pages/Favorites'
import Hidden from './pages/Hidden'
import ReactionGame from './pages/ReactionGame'

import { TaskProvider } from './context/TaskContext'
import { FavoritesProvider } from './context/FavoritesContext'

function App() {
  return (
    <TaskProvider>
      <FavoritesProvider>
        <Navbar />
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/favorites' element={<Favorites />} />
          <Route path='/hidden' element={<Hidden />} />
          <Route path='/stats' element={<Stats />} />
          <Route path='/reaction' element={<ReactionGame />} />
        </Routes>
      </FavoritesProvider>
    </TaskProvider>
  )
}

export default App
