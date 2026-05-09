import Link from "next/link";

export default function ProductCard({ product }) {
  return (
    <Link href={`/products/${product._id}`}>
      <div className="group bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-100
       dark:border-gray-700 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 hover:-translate-y-1">
        <div className="relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-700">
          <img
            src={product.imageUrl}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {product.stock < 1 && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="px-4 py-2 bg-red-500 text-white font-bold rounded-full">
                Out of Stock
              </span>
            </div>
          )}
        </div>
        <div className="p-5">
          <div className="text-xs text-indigo-600 dark:text-indigo-400
           font-medium mb-2 uppercase tracking-wide">
            {product.category}
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 line-clamp-1">
            {product.title}
          </h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-4 line-clamp-2">
            {product.description}
          </p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-gray-900 dark:text-white">
              ${product.price.toFixed(2)}
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {product.stock > 0 ? `${product.stock} in stock` : "Sold out"}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
