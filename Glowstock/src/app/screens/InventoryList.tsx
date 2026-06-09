import { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, Eye, Filter, Download, Package2 } from 'lucide-react';
import { getProducts, deleteProduct, updateProductStock } from '../utils/storage';
import { getCurrentUser } from '../utils/auth';
import { Link } from 'react-router';
import { Product } from '../types';

export default function InventoryList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [updateStockProduct, setUpdateStockProduct] = useState<Product | null>(null);
  const [newQuantity, setNewQuantity] = useState(0);

  useEffect(() => {
    setProducts(getProducts());
  }, []);

  const categories = ['All', 'Sunscreen', 'Serum', 'Moisturizing Cream', 'Face Mask', 'Toner'];

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    const matchesStatus = selectedStatus === 'All' || product.stockStatus === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      deleteProduct(id, getCurrentUser() || 'User');
      setProducts(getProducts());
    }
  };

  const handleUpdateStock = () => {
    if (updateStockProduct) {
      updateProductStock(updateStockProduct.id, newQuantity, getCurrentUser() || 'User');
      setProducts(getProducts());
      setUpdateStockProduct(null);
      setNewQuantity(0);
    }
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Name', 'Brand', 'Category', 'Quantity', 'Unit Price', 'Total Value', 'Stock Status', 'Reorder Level', 'Last Updated', 'Expiry Date', 'Batch Number', 'Supplier'];
    const rows = filteredProducts.map((p) => [
      p.id,
      p.name,
      p.brand,
      p.category,
      String(p.quantity),
      `$${p.unitPrice.toFixed(2)}`,
      `$${(p.quantity * p.unitPrice).toFixed(2)}`,
      p.stockStatus,
      String(p.reorderLevel),
      p.lastUpdated,
      p.expiryDate || '',
      p.batchNumber || '',
      p.supplier || '',
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `glowstock-inventory-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="pb-20 md:pb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-3xl text-gray-900 dark:text-gray-100 dark:text-gray-100">Inventory Management</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your product inventory</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
          <Link
            to="/dashboard/inventory/add"
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Product
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
              <input
                type="text"
                placeholder="Search by name, brand, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
          </div>
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
              <option value="All">All Status</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">
                  Product
                </th>
                <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">
                  Quantity
                </th>
                <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">
                  Last Updated
                </th>
                <th className="px-6 py-4 text-center text-xs text-gray-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div>
                        <p className="text-sm text-gray-900">{product.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">{product.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {product.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                    {product.category}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {product.quantity}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${product.unitPrice.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-3 py-1 rounded-full text-xs ${
                        product.stockStatus === 'In Stock'
                          ? 'bg-green-100 text-green-700'
                          : product.stockStatus === 'Low Stock'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {product.stockStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                    {product.lastUpdated}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => setSelectedProduct(product)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setUpdateStockProduct(product);
                          setNewQuantity(product.quantity);
                        }}
                        className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition"
                        title="Update Stock"
                      >
                        <Package2 className="w-4 h-4" />
                      </button>
                      <Link
                        to={`/dashboard/inventory/edit/${product.id}`}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <p className="text-sm text-gray-600 dark:text-gray-400 dark:text-gray-500">
            Showing {filteredProducts.length} of {products.length} products
          </p>
          <div className="flex gap-2">
            <button className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-700 hover:bg-gray-100">
              Previous
            </button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
              1
            </button>
            <button className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-700 hover:bg-gray-100">
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-4">
        {filteredProducts.map((product) => (
          <div key={product.id} className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 dark:border-gray-700">
            <div className="flex gap-3 mb-3">
              <img src={product.image} alt={product.name} className="w-20 h-20 rounded-lg object-cover" />
              <div className="flex-1">
                <h3 className="text-sm text-gray-900 dark:text-gray-100 mb-1">{product.name}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{product.brand}</p>
                <span
                  className={`px-2 py-1 rounded-full text-xs ${
                    product.stockStatus === 'In Stock'
                      ? 'bg-green-100 text-green-700'
                      : product.stockStatus === 'Low Stock'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {product.stockStatus}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs mb-3">
              <div>
                <span className="text-gray-500 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">ID:</span> {product.id}
              </div>
              <div>
                <span className="text-gray-500 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">Qty:</span> {product.quantity}
              </div>
              <div>
                <span className="text-gray-500 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">Price:</span> ${product.unitPrice.toFixed(2)}
              </div>
              <div>
                <span className="text-gray-500 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">Category:</span> {product.category}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedProduct(product)}
                className="flex-1 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg text-xs flex items-center justify-center gap-1"
              >
                <Eye className="w-3 h-3" />
                View
              </button>
              <button
                onClick={() => {
                  setUpdateStockProduct(product);
                  setNewQuantity(product.quantity);
                }}
                className="flex-1 px-3 py-2 bg-purple-50 text-purple-600 rounded-lg text-xs flex items-center justify-center gap-1"
              >
                <Package2 className="w-3 h-3" />
                Stock
              </button>
              <Link
                to={`/dashboard/inventory/edit/${product.id}`}
                className="flex-1 px-3 py-2 bg-green-50 text-green-600 rounded-lg text-xs flex items-center justify-center gap-1"
              >
                <Edit className="w-3 h-3" />
                Edit
              </Link>
              <button
                onClick={() => handleDelete(product.id)}
                className="px-3 py-2 bg-red-50 text-red-600 rounded-lg text-xs"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Product Details Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedProduct(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex items-start justify-between mb-6">
                <h2 className="text-2xl text-gray-900">Product Details</h2>
                <button onClick={() => setSelectedProduct(null)} className="text-gray-400 hover:text-gray-600 dark:text-gray-400 dark:text-gray-500">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <img
                    src={selectedProduct.image}
                    alt={selectedProduct.name}
                    className="w-full h-64 object-cover rounded-lg mb-4"
                  />
                </div>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg text-gray-900">{selectedProduct.name}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 dark:text-gray-500">{selectedProduct.brand}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">Product ID</p>
                      <p className="text-gray-900">{selectedProduct.id}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">Category</p>
                      <p className="text-gray-900">{selectedProduct.category}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">Quantity</p>
                      <p className="text-gray-900">{selectedProduct.quantity}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">Unit Price</p>
                      <p className="text-gray-900">${selectedProduct.unitPrice.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">Reorder Level</p>
                      <p className="text-gray-900">{selectedProduct.reorderLevel}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">Status</p>
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          selectedProduct.stockStatus === 'In Stock'
                            ? 'bg-green-100 text-green-700'
                            : selectedProduct.stockStatus === 'Low Stock'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {selectedProduct.stockStatus}
                      </span>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">Supplier</p>
                      <p className="text-gray-900">{selectedProduct.supplier}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">Expiry Date</p>
                      <p className="text-gray-900">{selectedProduct.expiryDate}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">Batch Number</p>
                      <p className="text-gray-900">{selectedProduct.batchNumber}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">Last Updated</p>
                      <p className="text-gray-900">{selectedProduct.lastUpdated}</p>
                    </div>
                  </div>
                  {selectedProduct.notes && (
                    <div>
                      <p className="text-gray-500 dark:text-gray-400 text-sm">Notes</p>
                      <p className="text-gray-900 dark:text-gray-100 text-sm">{selectedProduct.notes}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Update Stock Modal */}
      {updateStockProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setUpdateStockProduct(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl text-gray-900 dark:text-gray-100 mb-4">Update Stock Quantity</h2>
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-1">Product: {updateStockProduct.name}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 dark:text-gray-500">Current Quantity: {updateStockProduct.quantity}</p>
            </div>
            <div className="mb-6">
              <label className="block text-sm text-gray-700 mb-2">New Quantity</label>
              <input
                type="number"
                min="0"
                value={newQuantity}
                onChange={(e) => setNewQuantity(parseInt(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleUpdateStock}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition"
              >
                Update
              </button>
              <button
                onClick={() => setUpdateStockProduct(null)}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
