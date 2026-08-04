import { useEffect, useState, useCallback } from "react";
import { api, API_BASE } from "../api/client";
import ProductForm from "../components/ProductForm";
import Modal from "../components/Modal";

const CATEGORIES = ["Sarees", "Kurtis", "Shirts", "T-Shirts", "Kids Wear", "Jewellery", "Footwear"];

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.listProducts({ q: search, category, sort: "newest" });
      setProducts(res.items);
      setTotal(res.total);
    } catch (err) {
      setError(err.message || "Failed to load products. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }, [search, category]);

  useEffect(() => {
    const t = setTimeout(load, 250); // debounce search typing
    return () => clearTimeout(t);
  }, [load]);

  const openAdd = () => {
    setEditingProduct(null);
    setShowForm(true);
  };
  const openEdit = (product) => {
    setEditingProduct(product);
    setShowForm(true);
  };
  const closeForm = () => setShowForm(false);
  const onSaved = () => {
    setShowForm(false);
    load();
  };

  const confirmDelete = async () => {
    if (!deletingProduct) return;
    try {
      await api.deleteProduct(deletingProduct.id);
      setDeletingProduct(null);
      load();
    } catch (err) {
      setError(err.message || "Failed to delete product");
      setDeletingProduct(null);
    }
  };

  return (
    <div className="min-h-screen bg-cream">
      <header className="bg-maroon text-cream">
        <div className="max-w-6xl mx-auto px-4 py-5 flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-gold-light">Vastraloka Admin</h1>
            <p className="text-xs text-cream/70 mt-0.5">
              Manage the storefront catalog &middot; changes appear on the site immediately
            </p>
          </div>
          <a
            href={API_BASE}
            target="_blank"
            rel="noreferrer"
            className="text-sm border border-gold/50 px-3 py-1.5 rounded-sm hover:bg-gold hover:text-maroon-dark transition-colors"
          >
            View Storefront ↗
          </a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-stone-300 rounded-sm px-3 py-2 flex-1 min-w-[200px] focus:outline-none focus:ring-2 focus:ring-maroon/40"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border border-stone-300 rounded-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-maroon/40"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <button
            onClick={openAdd}
            className="bg-maroon text-white px-4 py-2 rounded-sm hover:bg-maroon-dark ml-auto"
          >
            + Add Product
          </button>
        </div>

        <p className="text-sm text-stone-500 mb-3">{total} product{total === 1 ? "" : "s"}</p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm px-3 py-2 mb-4">
            {error}
          </div>
        )}

        <div className="bg-white rounded-sm shadow-sm border border-stone-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 text-stone-500 text-left uppercase text-xs tracking-wide">
              <tr>
                <th className="px-4 py-3">Image</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Brand</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">URL</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-stone-400">Loading...</td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-stone-400">No products found.</td></tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} className="border-t border-stone-100 hover:bg-stone-50">
                    <td className="px-4 py-2">
                      {p.images[0] ? (
                        <img src={`${API_BASE}${p.images[0].image_url}`} alt="" className="w-12 h-14 object-cover rounded-sm border border-stone-200" />
                      ) : (
                        <div className="w-12 h-14 bg-stone-100 rounded-sm" />
                      )}
                    </td>
                    <td className="px-4 py-2 font-medium text-stone-800 max-w-[220px] truncate">{p.name}</td>
                    <td className="px-4 py-2 text-stone-600">{p.brand}</td>
                    <td className="px-4 py-2 text-stone-600">{p.category}</td>
                    <td className="px-4 py-2">
                      <span className="font-semibold text-maroon">₹{p.price}</span>
                      {p.original_price > p.price && (
                        <span className="text-xs text-stone-400 line-through ml-1">₹{p.original_price}</span>
                      )}
                    </td>
                    <td className="px-4 py-2 text-stone-400 font-mono text-xs max-w-[160px] truncate" title={p.product_url}>
                      {p.product_url}
                    </td>
                    <td className="px-4 py-2">
                      {p.in_stock ? (
                        <span className="text-green-700 text-xs font-medium">In Stock</span>
                      ) : (
                        <span className="text-red-600 text-xs font-medium">Out</span>
                      )}
                    </td>
                    <td className="px-4 py-2 text-right whitespace-nowrap">
                      <button onClick={() => openEdit(p)} className="text-maroon hover:underline text-sm mr-3">Edit</button>
                      <button onClick={() => setDeletingProduct(p)} className="text-red-600 hover:underline text-sm">Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>

      {showForm && (
        <Modal title={editingProduct ? "Edit Product" : "Add Product"} onClose={closeForm}>
          <ProductForm product={editingProduct} onSaved={onSaved} onCancel={closeForm} />
        </Modal>
      )}

      {deletingProduct && (
        <Modal title="Delete Product" onClose={() => setDeletingProduct(null)}>
          <p className="text-stone-600 mb-5">
            Delete <span className="font-medium">{deletingProduct.name}</span>? This cannot be undone.
          </p>
          <div className="flex gap-3">
            <button onClick={confirmDelete} className="bg-red-600 text-white px-4 py-2 rounded-sm hover:bg-red-700">
              Delete
            </button>
            <button onClick={() => setDeletingProduct(null)} className="px-4 py-2 rounded-sm border border-stone-300 hover:bg-stone-50">
              Cancel
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
