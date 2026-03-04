import React, { useEffect, useState } from 'react';
import api from '../api';
import Card, { CardHeader, CardTitle, CardContent } from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { ArrowLeftRight, Send, RefreshCw } from 'lucide-react';

const Crypto = () => {
  const [marketData, setMarketData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tradeForm, setTradeForm] = useState({ symbol: '', amount: '', action: 'buy' });
  const [sendForm, setSendForm] = useState({ symbol: '', amount: '', recipient_address: '' });
  const [activeTab, setActiveTab] = useState('trade'); // 'trade' or 'send'
  const [message, setMessage] = useState('');

  const fetchMarket = async () => {
    setLoading(true);
    try {
      const res = await api.get('/crypto/market/');
      setMarketData(res.data);
      if (res.data.length > 0 && !tradeForm.symbol) {
          setTradeForm(prev => ({ ...prev, symbol: res.data[0].symbol }));
          setSendForm(prev => ({ ...prev, symbol: res.data[0].symbol }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarket();
    const interval = setInterval(fetchMarket, 30000); // Auto refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const handleTrade = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await api.post('/crypto/trade/', tradeForm);
      setMessage(`Successfully ${tradeForm.action}ed ${tradeForm.amount} ${tradeForm.symbol}`);
      setTradeForm({ ...tradeForm, amount: '' });
      fetchMarket(); // Refresh
    } catch (err) {
      setMessage('Trade failed: ' + (err.response?.data?.error || 'Unknown error'));
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await api.post('/crypto/send/', sendForm);
      setMessage(`Successfully sent ${sendForm.amount} ${sendForm.symbol} to ${sendForm.recipient_address}`);
      setSendForm({ ...sendForm, amount: '', recipient_address: '' });
    } catch (err) {
      setMessage('Send failed: ' + (err.response?.data?.error || 'Unknown error'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gold">Crypto Exchange</h1>
        <Button variant="outline" onClick={fetchMarket} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Market List */}
        <Card>
          <CardHeader>
            <CardTitle>Market</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {marketData.map((coin) => (
                <div key={coin.symbol}
                     className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5 cursor-pointer transition-colors"
                     onClick={() => {
                         setTradeForm({ ...tradeForm, symbol: coin.symbol });
                         setSendForm({ ...sendForm, symbol: coin.symbol });
                     }}
                >
                  <div className="flex items-center gap-3">
                    <div className="font-bold text-lg text-gold">{coin.symbol}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-white">${coin.price}</div>
                    <div className={`text-xs ${coin.change_24h.startsWith('-') ? 'text-red-500' : 'text-green-500'}`}>
                      {coin.change_24h}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Actions Panel */}
        <Card>
          <CardHeader>
            <div className="flex space-x-4 border-b border-white/10 pb-4">
              <button
                className={`pb-2 text-sm font-medium transition-colors ${activeTab === 'trade' ? 'text-gold border-b-2 border-gold' : 'text-gray-400 hover:text-white'}`}
                onClick={() => setActiveTab('trade')}
              >
                Trade
              </button>
              <button
                className={`pb-2 text-sm font-medium transition-colors ${activeTab === 'send' ? 'text-gold border-b-2 border-gold' : 'text-gray-400 hover:text-white'}`}
                onClick={() => setActiveTab('send')}
              >
                Send
              </button>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            {message && (
                <div className={`mb-4 p-3 rounded-md text-sm border ${message.includes('failed') ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-green-500/10 text-green-500 border-green-500/20'}`}>
                    {message}
                </div>
            )}

            {activeTab === 'trade' ? (
              <form onSubmit={handleTrade} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div
                        className={`p-4 rounded-lg border cursor-pointer text-center transition-colors ${tradeForm.action === 'buy' ? 'border-green-500 bg-green-500/10 text-green-500' : 'border-white/10 hover:border-white/30'}`}
                        onClick={() => setTradeForm({...tradeForm, action: 'buy'})}
                    >
                        Buy
                    </div>
                    <div
                        className={`p-4 rounded-lg border cursor-pointer text-center transition-colors ${tradeForm.action === 'sell' ? 'border-red-500 bg-red-500/10 text-red-500' : 'border-white/10 hover:border-white/30'}`}
                        onClick={() => setTradeForm({...tradeForm, action: 'sell'})}
                    >
                        Sell
                    </div>
                </div>

                <div>
                    <label className="text-sm text-gray-400 mb-1 block">Symbol</label>
                    <select
                        className="w-full bg-dark-surface border border-white/10 rounded-lg px-4 py-3 text-white focus:border-gold outline-none"
                        value={tradeForm.symbol}
                        onChange={(e) => setTradeForm({...tradeForm, symbol: e.target.value})}
                    >
                        {marketData.map(c => <option key={c.symbol} value={c.symbol}>{c.symbol}</option>)}
                    </select>
                </div>

                <div>
                    <label className="text-sm text-gray-400 mb-1 block">Amount</label>
                    <Input
                        type="number"
                        step="0.00000001"
                        placeholder="0.00"
                        value={tradeForm.amount}
                        onChange={(e) => setTradeForm({...tradeForm, amount: e.target.value})}
                        required
                    />
                </div>

                <Button type="submit" className="w-full bg-gold text-dark-900 font-bold hover:bg-gold-light">
                    {tradeForm.action.toUpperCase()} {tradeForm.symbol}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleSend} className="space-y-4">
                <div>
                    <label className="text-sm text-gray-400 mb-1 block">Symbol</label>
                    <select
                        className="w-full bg-dark-surface border border-white/10 rounded-lg px-4 py-3 text-white focus:border-gold outline-none"
                        value={sendForm.symbol}
                        onChange={(e) => setSendForm({...sendForm, symbol: e.target.value})}
                    >
                        {marketData.map(c => <option key={c.symbol} value={c.symbol}>{c.symbol}</option>)}
                    </select>
                </div>

                <div>
                    <label className="text-sm text-gray-400 mb-1 block">Recipient Address</label>
                    <Input
                        placeholder="0x..."
                        value={sendForm.recipient_address}
                        onChange={(e) => setSendForm({...sendForm, recipient_address: e.target.value})}
                        required
                    />
                </div>

                <div>
                    <label className="text-sm text-gray-400 mb-1 block">Amount</label>
                    <Input
                        type="number"
                        step="0.00000001"
                        placeholder="0.00"
                        value={sendForm.amount}
                        onChange={(e) => setSendForm({...sendForm, amount: e.target.value})}
                        required
                    />
                </div>

                <Button type="submit" className="w-full bg-blue-600 text-white font-bold hover:bg-blue-700">
                    Send {sendForm.symbol}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Crypto;
