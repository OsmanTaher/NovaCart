"use client";

import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";
import { useState } from "react";
import {
  Menu,
  X,
  ShoppingBag,
  User,
  LogOut,
  LayoutDashboard,
  Bell,
  MessageCircle,
  Package,
} from "lucide-react";

export default function Navbar() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    window.location.href = "/";
  };

  return (
    <nav
      className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl
        border-b border-gray-100 dark:border-gray-800"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}

          <Link href="/" className="flex items-center gap-2">
            <div
              className="w-8 h-8 bg-linear-to-br from-indigo-500 to-purple-600
                    rounded-lg flex items-center justify-center"
            >
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900 dark:text-white">
              NovaCart
            </span>
          </Link>

          {/* Desktop Nav */}

          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/products"
              className="text-gray-600 dark:text-gray-300
                         hover:text-indigo-600 dark:hover:text-indigo-400 
                         font-medium transition-colors"
            >
              Products
            </Link>

            {isLoading ? (
              <div
                className="w-20 h-10 bg-gray-200 dark:bg-gray-700 
                            rounded-lg animate-pulse"
              />
            ) : isAuthenticated ? (
              <div className="flex items-center gap-4">
                <Link
                  href="/orders"
                  className="text-gray-600 dark:text-gray-300
                                 hover:text-indigo-600 font-medium transition-colors
                                "
                >
                  Orders
                </Link>

                <Link
                  href="/notifications"
                  className="text-gray-600
                                 dark:text-gray-300 hover:text-indigo-600 transition-colors  "
                  title="Notifications"
                >
                  <Bell className="w-5 h-5" />
                </Link>

                {user?.role === "admin" && (
                  <Link
                    href="/dashboard"
                    className="flex items-center gap-2
                                     text-gray-600 dark:text-gray-300 hover:text-indigo-600
                                      font-medium transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Admin
                  </Link>
                )}

                <Link
                  href="/profile"
                  className="flex items-center gap-2 text-gray-600 dark:text-gray-300
                                 hover:text-indigo-600 font-medium transition-colors"
                >
                  <User className="w-4 h-4" />
                  {user?.name}
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2
                                 text-gray-600 dark:text-gray-300
                                 hover:text-red-600 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/auth/login"
                className="px-4 py-2 text-gray-600 dark:text-gray-300
                 hover:text-indigo-600 font-medium transition-colors">
                    Login
                
                </Link>

                <Link href="/auth/register" className="px-4 py-2 bg-indigo-600 text-white rounded-lg 
                font-medium hover:bg-indigo-700 transition-colors">
                    Sign Up
                
                </Link>

              </div>
            )}
          </div>


          {/* Mobile menu button */}

          <button className="md:hidden p-2 text-gray-600 dark:text-gray-300"
          onClick={()=> setIsMenuOpen(!isMenuOpen)}>

            {isMenuOpen ? (
                <X className="w-6 h-6" />
            ) : (
                <Menu className="w-6 h-6" />
            )}

          </button>
        </div>
      </div>

      {/* Mobile menu */}

      {isMenuOpen &&(
        <div className="md:hidden bg-white dark:bg-gray-900 border-t
         border-gray-100 dark:border-gray-800 py-4">
            <div className="flex flex-col gap-2 px-4">
                <Link href="/products" className="py-2 text-gray-600 dark:text-gray-300 
                hover:text-indigo-600" onClick={()=> setIsMenuOpen(false)}>
                    Products
                
                </Link>

                {isAuthenticated ?(
                    <>
                    <Link href="/orders" className="py-2 text-gray-600 dark:text-gray-300
                     hover:text-indigo-600" onClick={()=> setIsMenuOpen(false)}>
                        Orders
                    
                    </Link>

                    <Link href="/notifications"
                    className="py-2 text-gray-600 dark:text-gray-300 hover:text-indigo-600"
                    onClick={()=> setIsMenuOpen(false)}>
                        Notifications
                    
                    </Link>

                    {user?.role === "admin" && (
                        <Link href="/dashboard"
                        className="py-2 text-gray-600 dark:text-gray-300 hover:text-indigo-600"
                    onClick={()=> setIsMenuOpen(false)}>
                        Admin Dashboard
                        
                        </Link>
                    )}

                    <Link href="/profile"
                    className="py-2 text-gray-600 dark:text-gray-300 hover:text-indigo-600"
                    onClick={()=> setIsMenuOpen(false)}>
                        Profile
                    
                    </Link>

                    <button onClick={()=>{
                        handleLogout();
                        setIsMenuOpen(false)
                    }} className="py-2 text-left text-red-600">
                        Logout


                    </button>
                    
                    </>
                ) : (

                    <>
                    <Link href="/auth/login" className="py-2 text-gray-600 dark:text-gray-300
                     hover:text-indigo-600" onClick={()=> setIsMenuOpen(false)}> 
                     Login
                    
                    </Link>
                    <Link href="/auth/register" className="py-2 text-indigo-600 font-medium"
                    onClick={()=> setIsMenuOpen(false)}>
                        Sign Up
                    
                    </Link>
                    
                    </>
                )}

            </div>

        </div>
      )}
    </nav>
  );
}
