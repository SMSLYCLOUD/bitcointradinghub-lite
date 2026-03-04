import React, { useEffect, useState } from 'react';
import api from '../api';
import Card, { CardHeader, CardTitle, CardContent } from '../components/Card';
import { DollarSign, ArrowUpRight, ArrowDownLeft, Wallet, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/dashboard/');
        setData(res.data);
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-400">Loading Dashboard...</div>;
  if (!data) return <div className="p-8 text-center text-red-500">Failed to load data.</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gold">Overview</h1>
        <div className="flex space-x-4">
          <Link to="/crypto" className="btn-outline flex items-center gap-2 px-4 py-2 rounded-lg border border-gold text-gold hover:bg-gold hover:text-black transition-colors">
            <TrendingUp className="h-4 w-4" /> Trade Crypto
          </Link>
          <Link to="/transfer" className="btn-primary flex items-center gap-2 px-4 py-2 rounded-lg bg-gold text-black hover:bg-yellow-500 transition-colors">
            <ArrowUpRight className="h-4 w-4" /> Transfer
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="bg-gradient-to-br from-gold/10 to-dark-card border-gold/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Total Fiat Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-gold" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{data.currency} {data.fiat_balance}</div>
            <p className="text-xs text-gray-400 mt-1">Available for transfer</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500/10 to-dark-card border-purple-500/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Crypto Portfolio</CardTitle>
            <Wallet className="h-4 w-4 text-purple-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">${parseFloat(data.crypto_total_value).toFixed(2)}</div>
            <p className="text-xs text-gray-400 mt-1">Total asset value</p>
          </CardContent>
        </Card>

        <Card>
           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Net Worth</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
                ${(parseFloat(data.fiat_balance) + parseFloat(data.crypto_total_value)).toFixed(2)}
            </div>
            <p className="text-xs text-gray-400 mt-1">Combined assets</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Recent Transactions */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.recent_transactions.length === 0 ? (
                <p className="text-sm text-gray-500">No recent transactions.</p>
              ) : (
                data.recent_transactions.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between border-b border-white/5 pb-2 last:border-0 last:pb-0">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-full ${tx.transaction_type === 'DEPOSIT' || tx.transaction_type === 'RECEIVE' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                        {tx.transaction_type === 'DEPOSIT' || tx.transaction_type === 'RECEIVE' ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white capitalize">{tx.transaction_type.toLowerCase()}</p>
                        <p className="text-xs text-gray-400">{new Date(tx.timestamp).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className={`font-medium ${tx.transaction_type === 'DEPOSIT' ? 'text-green-500' : 'text-white'}`}>
                      {tx.transaction_type === 'DEPOSIT' ? '+' : '-'}${tx.amount}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Crypto Assets List */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Crypto Assets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
                {data.crypto_assets.length === 0 ? (
                    <p className="text-sm text-gray-500">No crypto assets.</p>
                ) : (
                    data.crypto_assets.map((asset) => (
                        <div key={asset.symbol} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-full bg-gold/10 flex items-center justify-center text-gold text-xs font-bold">
                                    {asset.symbol[0]}
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-white">{asset.name}</p>
                                    <p className="text-xs text-gray-400">{parseFloat(asset.balance).toFixed(4)} {asset.symbol}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-medium text-white">${parseFloat(asset.value_usd).toFixed(2)}</p>
                                <p className="text-xs text-gray-400">@ ${parseFloat(asset.current_price).toFixed(2)}</p>
                            </div>
                        </div>
                    ))
                )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
