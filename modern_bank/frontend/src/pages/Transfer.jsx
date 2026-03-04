import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import Card, { CardHeader, CardTitle, CardContent } from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { ArrowLeft } from 'lucide-react';

const Transfer = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ recipient_username: '', amount: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      await api.post('/transfer/', formData);
      setMessage(`Successfully sent $${formData.amount} to ${formData.recipient_username}`);
      setFormData({ recipient_username: '', amount: '' });
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Transfer failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Button variant="ghost" onClick={() => navigate('/dashboard')} className="pl-0 hover:bg-transparent hover:text-gold">
        <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Transfer Money</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {message && (
              <div className="p-4 rounded-lg bg-green-500/10 text-green-500 border border-green-500/20">
                {message}
              </div>
            )}
            {error && (
              <div className="p-4 rounded-lg bg-red-500/10 text-red-500 border border-red-500/20">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Recipient Username</label>
              <Input
                placeholder="Enter username"
                value={formData.recipient_username}
                onChange={(e) => setFormData({ ...formData, recipient_username: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Amount (USD)</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-gray-500">$</span>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  className="pl-8"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  required
                />
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Processing...' : 'Send Money'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Transfer;
