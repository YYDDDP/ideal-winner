import { useState, useEffect } from 'react';
import { Plus, TrendingUp, TrendingDown, Package, Wallet, AlertCircle } from 'lucide-react';
import { storage, INVENTORY_KEY, TRANSACTIONS_KEY } from './utils/storage';
import { calculateOverallStats } from './utils/calculator';
import ItemList from './components/ItemList';
import AddItemModal from './components/AddItemModal';
import TransactionModal from './components/TransactionModal';
import ItemDetail from './components/ItemDetail';

function App() {
  const [inventory, setInventory] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [viewItem, setViewItem] = useState(null);

  useEffect(() => {
    const savedInventory = storage.get(INVENTORY_KEY) || [];
    const savedTransactions = storage.get(TRANSACTIONS_KEY) || [];
    setInventory(savedInventory);
    setTransactions(savedTransactions);
  }, []);

  useEffect(() => {
    storage.set(INVENTORY_KEY, inventory);
    storage.set(TRANSACTIONS_KEY, transactions);
  }, [inventory, transactions]);

  const stats = calculateOverallStats(inventory, transactions);

  const handleAddItem = (item) => {
    const newItem = {
      ...item,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    setInventory([...inventory, newItem]);
    setShowAddModal(false);
  };

  const handleTransaction = (transactionData) => {
    const transaction = {
      ...transactionData,
      id: Date.now().toString(),
      date: new Date().toISOString()
    };
    setTransactions([...transactions, transaction]);
    setShowTransactionModal(false);
    setSelectedItem(null);
  };

  const handleDeleteItem = (itemId) => {
    if (window.confirm('确定要删除这个商品吗？')) {
      setInventory(inventory.filter(item => item.id !== itemId));
      setViewItem(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gradient-to-r from-red-600 to-red-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold">红木小件库存管理系统</h1>
          <p className="text-red-100 mt-1">实时追踪库存、买入卖出和财务状况</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">总投资</p>
                <p className="text-2xl font-bold text-gray-900">
                  ¥{stats.totalInvested.toLocaleString()}
                </p>
              </div>
              <Wallet className="w-10 h-10 text-blue-500" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">总收入</p>
                <p className="text-2xl font-bold text-gray-900">
                  ¥{stats.totalRevenue.toLocaleString()}
                </p>
              </div>
              <TrendingUp className="w-10 h-10 text-green-500" />
            </div>
          </div>

          <div className={`bg-white rounded-xl shadow-sm p-6 border-l-4 ${stats.totalProfitLoss >= 0 ? 'border-green-500' : 'border-red-500'}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">盈亏</p>
                <p className={`text-2xl font-bold ${stats.totalProfitLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ¥{stats.totalProfitLoss.toLocaleString()}
                </p>
                <p className={`text-sm ${stats.totalProfitLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {stats.profitLossRate}%
                </p>
              </div>
              {stats.totalProfitLoss >= 0 ? (
                <TrendingUp className="w-10 h-10 text-green-500" />
              ) : (
                <TrendingDown className="w-10 h-10 text-red-500" />
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-orange-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">库存商品</p>
                <p className="text-2xl font-bold text-gray-900">{stats.remainingItems}</p>
                <p className="text-sm text-gray-500">共 {stats.totalItems} 件</p>
              </div>
              <Package className="w-10 h-10 text-orange-500" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">商品列表</h2>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              添加商品
            </button>
          </div>
          <ItemList
            items={inventory}
            transactions={transactions}
            onSellClick={(item) => {
              setSelectedItem(item);
              setShowTransactionModal(true);
            }}
            onViewDetail={(item) => setViewItem(item)}
          />
        </div>
      </main>

      {showAddModal && (
        <AddItemModal
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddItem}
        />
      )}

      {showTransactionModal && selectedItem && (
        <TransactionModal
          item={selectedItem}
          onClose={() => {
            setShowTransactionModal(false);
            setSelectedItem(null);
          }}
          onConfirm={handleTransaction}
        />
      )}

      {viewItem && (
        <ItemDetail
          item={viewItem}
          transactions={transactions.filter(t => t.itemId === viewItem.id)}
          onClose={() => setViewItem(null)}
          onDelete={() => handleDeleteItem(viewItem.id)}
          onSell={() => {
            setSelectedItem(viewItem);
            setShowTransactionModal(true);
            setViewItem(null);
          }}
        />
      )}
    </div>
  );
}

export default App;
