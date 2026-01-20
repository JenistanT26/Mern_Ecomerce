import {BrowserRouter, Routes , Route} from 'react-router-dom'
import About from './pages/About'
import Home from './pages/Home'
import Contact from './pages/Contact'
import Register from './pages/Register'


const App = () => {
  return (
    <BrowserRouter>
        <Routes>
           <Route path="/" element={<Home/>} />
           <Route path="/about-us" element={<About/>} />
           <Route path="/contact" element={<Contact/>} />
           <Route path="/register" element={<Register/>} />
        </Routes>
    </BrowserRouter>
  )
}

export default App