import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Download, FileText, Printer, TrendingUp, Package, DollarSign, Activity } from 'lucide-react';
import { products } from '../data';

export default function Reports() {
  const totalValue = products.reduce((sum, p) => sum + p.quantity * p.unitPrice, 0);
  const avgInventoryTurnover = 4.5;
  const deadStockValue = 850;

  const topSellingData = products
    .sort((a, b) => b.quantity * b.unitPrice - a.quantity * a.unitPrice)
    .slice(0, 6)
    .map((p) => ({
      name: p.name.substring(0, 20),
      value: p.quantity * p.unitPrice,
    }));

  const categoryData = [
    {
      name: 'Sunscreen',
      value: products
        .filter((p) => p.category === 'Sunscreen')
        .reduce((sum, p) => sum + p.quantity * p.unitPrice, 0),
      color: '#3b82f6',
    },
    {
      name: 'Serum',
      value: products
        .filter((p) => p.category === 'Serum')
        .reduce((sum, p) => sum + p.quantity * p.unitPrice, 0),
      color: '#8b5cf6',
    },
    {
      name: 'Moisturizer',
      value: products
        .filter((p) => p.category === 'Moisturizing Cream')
        .reduce((sum, p) => sum + p.quantity * p.unitPrice, 0),
      color: '#10b981',
    },
    {
      name: 'Face Mask',
      value: products
        .filter((p) => p.category === 'Face Mask')
        .reduce((sum, p) => sum + p.quantity * p.unitPrice, 0),
      color: '#f59e0b',
    },
    {
      name: 'Toner',
      value: products
        .filter((p) => p.category === 'Toner')
        .reduce((sum, p) => sum + p.quantity * p.unitPrice, 0),
      color: '#ef4444',
    },
  ];

  const monthlyStockData = [
    { month: 'Nov', inbound: 2400, outbound: 1800 },
    { month: 'Dec', inbound: 2100, outbound: 2200 },
    { month: 'Jan', inbound: 2800, outbound: 2400 },
    { month: 'Feb', inbound: 2600, outbound: 2100 },
    { month: 'Mar', inbound: 3100, outbound: 2700 },
    { month: 'Apr', inbound: 2900, outbound: 2500 },
    { month: 'May', inbound: 3300, outbound: 2800 },
  ];

  // ── Export handlers ──────────────────────────────────────────────────────────

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    const categories = ['Sunscreen', 'Serum', 'Moisturizing Cream', 'Face Mask', 'Toner'];

    const rows: string[][] = [
      ['GlowStock – Inventory Report', '', '', '', ''],
      [`Generated: ${new Date().toLocaleString()}`, '', '', '', ''],
      [''],
      ['Category Summary'],
      ['Category', 'Products', 'Total Units', 'Total Value', 'Avg Price'],
    ];

    categories.forEach((category) => {
      const categoryProducts = products.filter((p) => p.category === category);
      const totalUnits = categoryProducts.reduce((sum, p) => sum + p.quantity, 0);
      const totalVal = categoryProducts.reduce((sum, p) => sum + p.quantity * p.unitPrice, 0);
      const avgPrice = totalUnits > 0 ? totalVal / totalUnits : 0;
      rows.push([
        category,
        String(categoryProducts.length),
        String(totalUnits),
        `$${totalVal.toFixed(2)}`,
        `$${avgPrice.toFixed(2)}`,
      ]);
    });

    rows.push(['']);
    rows.push(['Product Details']);
    rows.push(['ID', 'Name', 'Brand', 'Category', 'Quantity', 'Unit Price', 'Total Value', 'Stock Status', 'Last Updated']);
    products.forEach((p) => {
      rows.push([
        p.id,
        p.name,
        p.brand,
        p.category,
        String(p.quantity),
        `$${p.unitPrice.toFixed(2)}`,
        `$${(p.quantity * p.unitPrice).toFixed(2)}`,
        p.stockStatus,
        p.lastUpdated,
      ]);
    });

    const csv = rows.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `glowstock-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPDF = () => {
    // Build a self-contained HTML page and open the browser print dialog
    const categories = ['Sunscreen', 'Serum', 'Moisturizing Cream', 'Face Mask', 'Toner'];

    const tableRows = categories
      .map((category) => {
        const categoryProducts = products.filter((p) => p.category === category);
        const totalUnits = categoryProducts.reduce((sum, p) => sum + p.quantity, 0);
        const totalVal = categoryProducts.reduce((sum, p) => sum + p.quantity * p.unitPrice, 0);
        const avgPrice = totalUnits > 0 ? totalVal / totalUnits : 0;
        return `
          <tr>
            <td>${category}</td>
            <td>${categoryProducts.length}</td>
            <td>${totalUnits}</td>
            <td>$${totalVal.toFixed(2)}</td>
            <td>$${avgPrice.toFixed(2)}</td>
          </tr>`;
      })
      .join('');

    const productRows = products
      .map(
        (p) => `
          <tr>
            <td>${p.id}</td>
            <td>${p.name}</td>
            <td>${p.brand}</td>
            <td>${p.category}</td>
            <td>${p.quantity}</td>
            <td>$${p.unitPrice.toFixed(2)}</td>
            <td>$${(p.quantity * p.unitPrice).toFixed(2)}</td>
            <td>${p.stockStatus}</td>
          </tr>`
      )
      .join('');

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>GlowStock Report</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 24px; color: #111; }
    h1 { color: #2563eb; margin-bottom: 4px; }
    h2 { margin-top: 24px; margin-bottom: 8px; font-size: 16px; }
    p { color: #6b7280; font-size: 13px; margin-bottom: 20px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { background: #eff6ff; padding: 8px 12px; text-align: left; border-bottom: 2px solid #bfdbfe; }
    td { padding: 8px 12px; border-bottom: 1px solid #e5e7eb; }
    tr:hover td { background: #f9fafb; }
    .kpi { display: flex; gap: 16px; margin-bottom: 20px; }
    .kpi-card { flex: 1; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; }
    .kpi-label { font-size: 12px; color: #6b7280; }
    .kpi-value { font-size: 22px; font-weight: bold; color: #1e3a8a; }
    @media print { button { display: none; } }
  </style>
</head>
<body>
  <h1>GlowStock – Inventory Report</h1>
  <p>Generated: ${new Date().toLocaleString()}</p>

  <div class="kpi">
    <div class="kpi-card">
      <div class="kpi-label">Total Inventory Value</div>
      <div class="kpi-value">$${totalValue.toLocaleString()}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Inventory Turnover</div>
      <div class="kpi-value">${avgInventoryTurnover}x</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Dead Stock Value</div>
      <div class="kpi-value">$${deadStockValue.toLocaleString()}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Total SKUs</div>
      <div class="kpi-value">${products.length}</div>
    </div>
  </div>

  <h2>Category Summary</h2>
  <table>
    <thead>
      <tr>
        <th>Category</th><th>Products</th><th>Total Units</th><th>Total Value</th><th>Avg Price</th>
      </tr>
    </thead>
    <tbody>${tableRows}</tbody>
  </table>

  <h2>Product Details</h2>
  <table>
    <thead>
      <tr>
        <th>ID</th><th>Name</th><th>Brand</th><th>Category</th>
        <th>Qty</th><th>Unit Price</th><th>Total Value</th><th>Status</th>
      </tr>
    </thead>
    <tbody>${productRows}</tbody>
  </table>
</body>
</html>`;

    const win = window.open('', '_blank');
    if (win) {
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => win.print(), 400);
    }
  };

  // ────────────────────────────────────────────────────────────────────────────

  return (
    <div className="pb-20 md:pb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-3xl text-gray-900 dark:text-gray-100">Reports & Analytics</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Comprehensive inventory insights and analytics</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleExportExcel}
            className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
          <button
            onClick={handleDownloadPDF}
            className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition flex items-center gap-2"
          >
            <FileText className="w-4 h-4" />
            <span className="hidden sm:inline">Download PDF</span>
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">Print</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 rounded-xl p-6 border border-blue-200 dark:border-blue-700">
          <div className="flex items-center justify-between mb-2">
            <DollarSign className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-blue-900 dark:text-blue-200 text-sm mb-1">Total Inventory Value</h3>
          <p className="text-3xl text-blue-900 dark:text-blue-100">${totalValue.toLocaleString()}</p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 rounded-xl p-6 border border-green-200 dark:border-green-700">
          <div className="flex items-center justify-between mb-2">
            <TrendingUp className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-green-900 dark:text-green-200 text-sm mb-1">Inventory Turnover</h3>
          <p className="text-3xl text-green-900 dark:text-green-100">{avgInventoryTurnover}x</p>
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/30 dark:to-amber-800/30 rounded-xl p-6 border border-amber-200 dark:border-amber-700">
          <div className="flex items-center justify-between mb-2">
            <Activity className="w-8 h-8 text-amber-600" />
          </div>
          <h3 className="text-amber-900 dark:text-amber-200 text-sm mb-1">Dead Stock Value</h3>
          <p className="text-3xl text-amber-900 dark:text-amber-100">${deadStockValue.toLocaleString()}</p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/30 dark:to-purple-800/30 rounded-xl p-6 border border-purple-200 dark:border-purple-700">
          <div className="flex items-center justify-between mb-2">
            <Package className="w-8 h-8 text-purple-600" />
          </div>
          <h3 className="text-purple-900 dark:text-purple-200 text-sm mb-1">Total SKUs</h3>
          <p className="text-3xl text-purple-900 dark:text-purple-100">{products.length}</p>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Top Selling Products */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg text-gray-900 dark:text-gray-100 mb-4">Top Selling Products by Value</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topSellingData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" stroke="#6b7280" tick={{ fontSize: 12 }} angle={-45} textAnchor="end" height={100} />
              <YAxis stroke="#6b7280" />
              <Tooltip
                contentStyle={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                formatter={(value: number) => `$${value.toFixed(2)}`}
              />
              <Bar dataKey="value" fill="url(#colorGradient)" radius={[8, 8, 0, 0]} />
              <defs>
                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Inventory by Category */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg text-gray-900 dark:text-gray-100 mb-4">Inventory Value by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryData.map((entry) => (
                  <Cell key={`category-${entry.name}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Monthly Stock Movement */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 mb-6">
        <h3 className="text-lg text-gray-900 dark:text-gray-100 mb-4">Monthly Stock Movement</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={monthlyStockData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
            <Legend />
            <Line type="monotone" dataKey="inbound" stroke="#10b981" strokeWidth={3} name="Inbound Stock" />
            <Line type="monotone" dataKey="outbound" stroke="#ef4444" strokeWidth={3} name="Outbound Stock" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Summary Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
        <h3 className="text-lg text-gray-900 dark:text-gray-100 mb-4">Category Summary</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs text-gray-600 dark:text-gray-400 uppercase">Category</th>
                <th className="px-6 py-3 text-left text-xs text-gray-600 dark:text-gray-400 uppercase">Products</th>
                <th className="px-6 py-3 text-left text-xs text-gray-600 dark:text-gray-400 uppercase">Total Units</th>
                <th className="px-6 py-3 text-left text-xs text-gray-600 dark:text-gray-400 uppercase">Total Value</th>
                <th className="px-6 py-3 text-left text-xs text-gray-600 dark:text-gray-400 uppercase">Avg Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {['Sunscreen', 'Serum', 'Moisturizing Cream', 'Face Mask', 'Toner'].map((category) => {
                const categoryProducts = products.filter((p) => p.category === category);
                const totalUnits = categoryProducts.reduce((sum, p) => sum + p.quantity, 0);
                const totalVal = categoryProducts.reduce((sum, p) => sum + p.quantity * p.unitPrice, 0);
                const avgPrice = totalUnits > 0 ? totalVal / totalUnits : 0;

                return (
                  <tr key={category} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">{category}</td>
                    <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">{categoryProducts.length}</td>
                    <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">{totalUnits}</td>
                    <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">${totalVal.toFixed(2)}</td>
                    <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">${avgPrice.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
