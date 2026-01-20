import { Link } from "react-router-dom"
import { Search, ShoppingBag, ShoppingCart, User } from "lucide-react"

const Navbar = () => {
  return (
    <nav className="sticky top-0 w-full bg-white shadow-md z-50">
        <div className=" mx-auto px-6 h-16 flex 
        items-center justify-between">
            {/* logo */}
            <Link to="/" className="flex items-center gap-2
            text-2xl font-bold text-green-700 ">
                <ShoppingBag/>
                <span>Shopping Hub</span>
            </Link>
            {/*Desktop menus */}
            <div className="hidden md:flex items-center gap-8 ">
                <Link to="/" className="text-gray-700 hover:text-green-600 transition font-semibold" >Home</Link>
                <Link to="/" className="text-gray-700 hover:text-green-600 transition font-semibold" >Products</Link>
                <Link to="/" className="text-gray-700 hover:text-green-600 transition font-semibold" >About Us</Link>
                <Link to="/" className="text-gray-700 hover:text-green-600 transition  font-semibold" >Contact Us</Link>
            </div>
            {/* RightSide Items*/}
            <div className="flex items-center gap-4">
                <form className="hidden md:flex items-center border border-slate-300 rounded-md overflow-hidden ">
                    <input type="text" placeholder="search Product"className="px-3 py-2 text-sm w-40 focus:outline-none"/>
                    <button className="px-3 py-3 text-gray-500 hover:bg-green-500 hover:text-white transition"><Search size={18}/></button>
                </form>
                <Link to="/cart" className="hidden md:flex relative text-gray-700 hover:text-green-500 transition"> 
                    <ShoppingCart/> 
                    <span className="absolute -top-2 -right-2 bg-green-500 text-white 
                    font-semibold min-w-5 h-5 rounded-full flex items-center justify-center">6</span>
                </Link>
                {/* Registration */}
                <Link to="/register" className="hidden sm:flex items-center gap-1 bg-green-600 text-white px-3 py-2 
                                                rounded-lg ml-1 hover:bg-green-700 hover:scale-101 transition">
                    <User size={18}/>
                    Register
                </Link>
            </div>
        </div>
    </nav>
  )
}

export default Navbar