"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Package, Loader2, ShoppingBag } from "lucide-react";
import ProductCard from "@/components/ui/ProductCard";

function ProductsContent(){
    const [products , setProducts] = useState([])
    const [isLoading , setIsLoading] = useState(true)
    const [error , setError] = useState("")
    const [searchQuery , setSearchQuery] = useState("")
    const [filteredProducts , setFilteredProducts] = useState([])


    useEffect(()=>{
        fetchProducts()
    },[])

    useEffect(()=>{
        if(searchQuery){
            const filtered = products.filter(
                (p)=>
          p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase())
            );

            setFilteredProducts(filtered)
        }else{
            setFilteredProducts(products)
        }
    },[searchQuery,products])

    const fetchProducts = async()=>{
        try{
            const res = await fetch("/api/products")
            if(!res.ok) throw new Error("Failed")

                setProducts(await res.json())
                setFilteredProducts(products)
        }catch(err){
            setError(err.message)
        }finally{
            setIsLoading(false)
        }
    };


    if(isLoading)
        return(
    <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
    </div>
    
        );

        return(
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <div className="bg-linear-to-r from-indigo-600 to-purple-600 text-white py-12">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex items-center gap-3 mb-4">
                            <ShoppingBag className="w-10 h-10" />
                            <h1 className="text-3xl font-bold">Products</h1>
                        </div>

                        <p className="text-indigo-100 text-lg">
                            Discover our collection of premium products
                        </p>


                    </div>
                    
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2
                             w-5 h-5 text-gray-400" />

                             <input 
                             type="text"
                             value={searchQuery}
                             onChange={(e)=> setSearchQuery(e.target.value)}
                             placeholder="Search products..."
                             className="w-full pl-10 pr-4 py-3 border border-gray-300
                              dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800
                              text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                             
                             
                             />
                        </div>

                    </div>

                    <div className="mt-4 text-gray-600 dark:text-gray-400">
                        {filteredProducts.length} {" "}
                        {filteredProducts.length === 1 ? "product" :"products"} found

                    </div>



                </div>

                {error &&(
                     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-red-600">{error}</p>

                    </div>

                </div>

                )}

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">

                    {filteredProducts.length === 0 ?(
                        <div className="text-center py-16">
                            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-gray-700 mb-2">
                                No products found
                            </h3>
                            <p className="text-gray-500">
                                Try adjusting rour search criteria
                            </p>
                            </div>
                    ):(
                        <div className="grid grid-cols-1 sm:grid-cols-2 
                        lg:grid-cols-3 xl:grid-cols-4 gap-6">

                            {filteredProducts.map((product)=>(
                                <ProductCard key={product._id} product={product} />
                            ))}

                            </div>
                    )}

                </div>

               


            </div>
        );
}

export default function ProductPage(){
    const [mounted , setMounted] = useState(false)
    useEffect(()=>{
        setMounted(true)
    },[])

    if(!mounted)
        return(
    <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />

    </div>
    
        );
        return <ProductsContent />;
}