import { useState, useEffect } from "react";
import { api, API_BASE } from "../api/client";

const CATEGORIES = ["Sarees", "Kurtis", "Shirts", "T-Shirts", "Kids Wear", "Jewellery", "Footwear"];

const emptyForm = {
  name: "",
  brand: "",
  category: CATEGORIES[0],
  price: "",
  original_price: "",
  description: "",
  slug: "",
  in_stock: true,
};

export default function ProductForm({ product, onSaved, onCancel }) {
  const [form, setForm] = useState(emptyForm);
  const [images, setImages] = useState([]); // array of image_url strings
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isEdit = Boolean(product);

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        brand: product.brand,
        category: product.category,
        price: product.price,
        original_price: product.original_price,
        description: product.description || "",
        slug: product.slug,
        in_stock: product.in_stock,
      });
      setImages(product.images.map((img) => img.image_url));
    } else {
      setForm(emptyForm);
      setImages([]);
    }
    setError("");
  }, [product]);

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    setError("");
    try {
      for (const file of files) {
        const res = await api.uploadImage(file);
        setImages((prev) => [...prev, res.image_url]);
      }
    } catch (err) {
      setError(err.message || "Image upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const removeImage = (url) => setImages((prev) => prev.filter((u) => u !== url));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        original_price: parseFloat(form.original_price || form.price),
        image_urls: images,
      };
      if (isEdit) {
        await api.updateProduct(product.id, payload);
      } else {
        await api.createProduct(payload);
      }
      onSaved();
    } catch (err) {
      setError(err.message || "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm px-3 py-2">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-sm font-medium text-stone-600 mb-1">Product Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            className="w-full border border-stone-300 rounded-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-maroon/40"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-600 mb-1">Brand</label>
          <input
            required
            value={form.brand}
            onChange={(e) => update("brand", e.target.value)}
            className="w-full border border-stone-300 rounded-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-maroon/40"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-600 mb-1">Category</label>
          <select
            value={form.category}
            onChange={(e) => update("category", e.target.value)}
            className="w-full border border-stone-300 rounded-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-maroon/40"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-600 mb-1">Price (₹)</label>
          <input
            required
            type="number"
            min="0"
            step="1"
            value={form.price}
            onChange={(e) => update("price", e.target.value)}
            className="w-full border border-stone-300 rounded-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-maroon/40"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-600 mb-1">Original Price (₹)</label>
          <input
            type="number"
            min="0"
            step="1"
            value={form.original_price}
            onChange={(e) => update("original_price", e.target.value)}
            placeholder="Same as price if no discount"
            className="w-full border border-stone-300 rounded-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-maroon/40"
          />
        </div>

        <div className="col-span-2">
          <label className="block text-sm font-medium text-stone-600 mb-1">
            Product URL slug
            <span className="text-stone-400 font-normal"> (editable independently -- change this to simulate a URL change)</span>
          </label>
          <input
            value={form.slug}
            onChange={(e) => update("slug", e.target.value)}
            placeholder="auto-generated from name if left blank"
            className="w-full border border-stone-300 rounded-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-maroon/40 font-mono text-sm"
          />
        </div>

        <div className="col-span-2">
          <label className="block text-sm font-medium text-stone-600 mb-1">Description</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            className="w-full border border-stone-300 rounded-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-maroon/40"
          />
        </div>

        <div className="col-span-2 flex items-center gap-2">
          <input
            id="in_stock"
            type="checkbox"
            checked={form.in_stock}
            onChange={(e) => update("in_stock", e.target.checked)}
            className="h-4 w-4"
          />
          <label htmlFor="in_stock" className="text-sm text-stone-600">In stock</label>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-600 mb-2">Product Images</label>
        <div className="flex flex-wrap gap-3 mb-3">
          {images.map((url) => (
            <div key={url} className="relative w-20 h-20 rounded-sm overflow-hidden border border-stone-300">
              <img src={`${API_BASE}${url}`} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(url)}
                className="absolute top-0 right-0 bg-maroon text-white text-xs w-5 h-5 flex items-center justify-center"
                aria-label="Remove image"
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          onChange={handleFiles}
          disabled={uploading}
          className="text-sm"
        />
        {uploading && <p className="text-xs text-stone-500 mt-1">Uploading...</p>}
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={saving || uploading}
          className="bg-maroon text-white px-5 py-2 rounded-sm hover:bg-maroon-dark disabled:opacity-50"
        >
          {saving ? "Saving..." : isEdit ? "Save Changes" : "Add Product"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-5 py-2 rounded-sm border border-stone-300 hover:bg-stone-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
