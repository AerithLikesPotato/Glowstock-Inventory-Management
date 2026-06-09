import { AlertTriangle, Package, TrendingDown, PhoneCall } from 'lucide-react';
import { products } from '../data';
import { Link } from 'react-router';
import { StockAlert, Priority } from '../types';

export default function StockAlerts() {
  const alerts: StockAlert[] = products
    .filter((p) => p.stockStatus !== 'In Stock')
    .map((product) => {
      let priority: Priority = 'Normal';
      let recommendation = '';

      if (product.stockStatus === 'Out of Stock') {
        priority = 'Critical';
        recommendation = 'Restock Immediately - Product unavailable for sale';
      } else if (product.quantity <= product.reorderLevel * 0.5) {
        priority = 'Critical';
        recommendation = 'Restock Immediately - Stock critically low';
      } else {
        priority = 'Warning';
        recommendation = 'Monitor Stock Movement - Approaching reorder level';
      }

      return { product, priority, recommendation };
    })
    .sort((a, b) => {
      const priorityOrder = { Critical: 0, Warning: 1, Normal: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

  const criticalAlerts = alerts.filter((a) => a.priority === 'Critical');
  const warningAlerts = alerts.filter((a) => a.priority === 'Warning');

  return (
    <div className="pb-20 md:pb-6">
      <div className="mb-6">
        <h1 className="text-3xl text-gray-900 dark:text-gray-100 dark:text-gray-100">Stock Alerts</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Monitor low stock and out-of-stock products</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-6 border border-red-200">
          <div className="flex items-center justify-between mb-2">
            <AlertTriangle className="w-8 h-8 text-red-600" />
            <span className="text-3xl text-red-900">{criticalAlerts.length}</span>
          </div>
          <h3 className="text-red-900">Critical Alerts</h3>
          <p className="text-sm text-red-700 mt-1">Immediate action required</p>
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl p-6 border border-amber-200">
          <div className="flex items-center justify-between mb-2">
            <TrendingDown className="w-8 h-8 text-amber-600" />
            <span className="text-3xl text-amber-900">{warningAlerts.length}</span>
          </div>
          <h3 className="text-amber-900">Warning Alerts</h3>
          <p className="text-sm text-amber-700 mt-1">Monitor closely</p>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
          <div className="flex items-center justify-between mb-2">
            <Package className="w-8 h-8 text-blue-600" />
            <span className="text-3xl text-blue-900">{alerts.length}</span>
          </div>
          <h3 className="text-blue-900">Total Alerts</h3>
          <p className="text-sm text-blue-700 mt-1">Requires attention</p>
        </div>
      </div>

      {/* Critical Alerts Section */}
      {criticalAlerts.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <h2 className="text-xl text-gray-900 dark:text-gray-100 dark:text-gray-100">Critical Alerts</h2>
            <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs">
              {criticalAlerts.length}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {criticalAlerts.map((alert) => (
              <div
                key={alert.product.id}
                className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border-l-4 border-red-600 hover:shadow-md transition"
              >
                <div className="flex gap-4">
                  <img
                    src={alert.product.image}
                    alt={alert.product.name}
                    className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                  />
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-gray-900 dark:text-gray-100 dark:text-gray-100">{alert.product.name}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">{alert.product.brand}</p>
                      </div>
                      <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs">
                        {alert.priority}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                      <div>
                        <span className="text-gray-500 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">Current Stock:</span>
                        <span className="text-red-600 ml-2">{alert.product.quantity}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">Reorder Level:</span>
                        <span className="text-gray-900 dark:text-gray-100 ml-2">{alert.product.reorderLevel}</span>
                      </div>
                    </div>
                    <div className="bg-red-50 rounded-lg p-3 mb-3">
                      <p className="text-sm text-red-900">{alert.recommendation}</p>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        to={`/dashboard/inventory/edit/${alert.product.id}`}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm text-center transition"
                      >
                        Update Stock
                      </Link>
                      <button className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 text-sm flex items-center gap-2 transition">
                        <PhoneCall className="w-4 h-4" />
                        Contact Supplier
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Warning Alerts Section */}
      {warningAlerts.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <TrendingDown className="w-5 h-5 text-amber-600" />
            <h2 className="text-xl text-gray-900 dark:text-gray-100 dark:text-gray-100">Warning Alerts</h2>
            <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded text-xs">
              {warningAlerts.length}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {warningAlerts.map((alert) => (
              <div
                key={alert.product.id}
                className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border-l-4 border-amber-600 hover:shadow-md transition"
              >
                <div className="flex gap-4">
                  <img
                    src={alert.product.image}
                    alt={alert.product.name}
                    className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                  />
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-gray-900 dark:text-gray-100 dark:text-gray-100">{alert.product.name}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">{alert.product.brand}</p>
                      </div>
                      <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs">
                        {alert.priority}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                      <div>
                        <span className="text-gray-500 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">Current Stock:</span>
                        <span className="text-amber-600 ml-2">{alert.product.quantity}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">Reorder Level:</span>
                        <span className="text-gray-900 dark:text-gray-100 ml-2">{alert.product.reorderLevel}</span>
                      </div>
                    </div>
                    <div className="bg-amber-50 rounded-lg p-3 mb-3">
                      <p className="text-sm text-amber-900">{alert.recommendation}</p>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        to={`/dashboard/inventory/edit/${alert.product.id}`}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm text-center transition"
                      >
                        Update Stock
                      </Link>
                      <button className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 text-sm transition">
                        Monitor
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {alerts.length === 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-12 text-center shadow-sm border border-gray-100 dark:border-gray-700 dark:border-gray-700">
          <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl text-gray-900 dark:text-gray-100 mb-2">No Stock Alerts</h3>
          <p className="text-gray-600 dark:text-gray-400 dark:text-gray-400 dark:text-gray-500">All products are adequately stocked</p>
        </div>
      )}
    </div>
  );
}
