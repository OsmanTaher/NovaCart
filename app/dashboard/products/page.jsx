"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Package,
  Loader2,
  Plus,
  Pencil,
  Trash2,
  ArrowLeft,
  X,
  Save,
  Check,
  AlertCircle,
} from "lucide-react";


function ProductsContent() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    currency: "USD",
    category: "",
    imageUrl: "",
    stock: "",
    isActive: true,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) router.push("/auth/login");
      else if (user?.role !== "admin") router.push("/");
    }
  }, [isAuthenticated, authLoading, user, router]);

   useEffect(() => {
    if (isAuthenticated && user?.role === "admin") fetchProducts();
  }, [isAuthenticated, user]);

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/products/admin", {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed");
      setProducts(await res.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };
  const openModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        title: product.title,
        description: product.description,
        price: product.price.toString(),
        currency: product.currency,
        category: product.category,
        imageUrl: product.imageUrl,
        stock: product.stock.toString(),
        isActive: product.isActive,
      });
    } else {
      setEditingProduct(null);
      setFormData({
        title: "",
        description: "",
        price: "",
        currency: "USD",
        category: "",
        imageUrl: "",
        stock: "",
        isActive: true,
      });
    }
    setShowModal(true);
  };



  const closeModal = () => {
    setShowModal(false);
    setEditingProduct(null);
    setError("");
  };
   const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError("");
    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
      };
      const url = editingProduct
        ? `/api/products/${editingProduct._id}`
        : "/api/products";
      const res = await fetch(url, {
        method: editingProduct ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });
      if (!res.ok) throw new Error((await res.json()).message || "Failed");
      await fetchProducts();
      closeModal();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };


    const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed");
      setProducts(products.filter((p) => p._id !== id));
      setDeleteConfirm(null);
    } catch (err) {
      setError(err.message);
    }
  };

  if (authLoading || isLoading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  if (!isAuthenticated || user?.role !== "admin") return null;

  return(
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="bg-linear-to-r  from-indigo-600 to-purple-600 text-white py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <Link href="/dashboard" className="inline-flex items-center gap-2 text-indigo-200
                hover:text-white mb-4 transition-colors">
                    <ArrowLeft className="w-4 h-4" />
                    Back to Dashboard
                </Link>

                <div className="flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <Package className="w-10 h-10" />
                            <h1 className="text-3xl font-bold">Manage Products</h1>


                        </div>
                        <p className=" text-indigo-100">
                            Add , edit , or remove products
                        </p>
                    </div>
                    <button onClick={()=> openModal()}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-white
                         text-indigo-600 font-medium rounded-lg hover:bg-gray-100">
                            <Plus className="w-5 h-5" />
                            Add Product

                    </button>

                </div>

            </div>

        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {error && !showModal &&(
                <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border
                 border-red-200 rounded-lg flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                    <p className="text-red-600">
                        {error}
                    </p>

                </div>
            )}

            {products.length === 0 ?(
                <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl">
                    <Package className="w-16 h-16 text-gray-300 mx-auto mb-4"/>
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">
                        No Products yet.
                    </h3>
                    <button onClick={()=> openModal()}
                        className="inline-flex items-center gap-2 px-6 py-3
                         bg-indigo-600 text-white font-medium rounded-lg">
                            <Plus className="w-5 h-5" />
                        Add Product
                    </button>

                </div>
            ) : (
                <div className="bg-white dark:bg-gray-800 rounded-2xl 
                shadow-sm border border-gray-200 overflow-hidden">
                    <table className="w-full">
                         <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Product
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Stock
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>

                <tbody className="divide-y divide-gray-200">
                {products.map((product) => (
                  <tr key={product._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden">
                          {product.imageUrl ? (
                            <img
                              src={product.imageUrl}
                              alt={product.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="w-5 h-5 text-gray-400" />
                            </div>
                          )}
                        </div>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {product.title}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {product.category}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {product.currency} {product.price.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {product.stock}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          product.isActive
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {product.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openModal(product)}
                          className="p-2 text-gray-400 hover:text-indigo-600"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {deleteConfirm === product._id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleDelete(product._id)}
                              className="p-2 text-red-600"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(null)}
                              className="p-2 text-gray-400"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirm(product._id)}
                            className="p-2 text-gray-400 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>

                    </table>

                    </div>
            )}

        </div>

        {showModal &&(
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl 
                w-full max-w-lg max-h-[90vh] overflow-y-auto">
                    <div className="p-6 border-b border-gray-200 flex items-center 
                    justify-between">
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                            {editingProduct ? "Edit Product" : "Add Product"}
                        </h3>
                        <button onClick={closeModal} className="p-2 text-gray-400"> 
                            <X  className="w-5 h-5"/>

                        </button>

                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {error &&(
                                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                                    <p className="text-sm text-red-600">
                                        {error}
                                    </p>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Title
                                </label>
                                <input 
                                type="text"
                                value={formData.title}
                                onChange={(e)=>
                                    setFormData({...formData , title:e.target.value})
                                }
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                                
                                
                                />
                            </div>

                             <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  required
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Currency
                  </label>
                  <select
                    value={formData.currency}
                    onChange={(e) =>
                      setFormData({ ...formData, currency: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                  </select>
                </div>
              </div>


              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Stock
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) =>
                      setFormData({ ...formData, stock: e.target.value })
                    }
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

               <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Image URL
                </label>
                <input
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, imageUrl: e.target.value })
                  }
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) =>
                    setFormData({ ...formData, isActive: e.target.checked })
                  }
                  className="w-4 h-4 text-indigo-600"
                />
                <label htmlFor="isActive" className="text-sm text-gray-700">
                  Active
                </label>
              </div>


                  <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white font-medium 
                  rounded-lg disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSaving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {editingProduct ? "Update" : "Create"}
                </button>
              </div>

                        </form>
                    </div>

                </div>
        )}

    </div>

  )




}



export default function AdminProductsPage(){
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
        return <ProductsContent />
}
