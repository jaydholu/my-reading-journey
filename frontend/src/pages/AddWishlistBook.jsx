import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { BookmarkPlus, Sparkles, AlertTriangle, Plus, DollarSign } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { toast } from '../components/common/Toast';
import api from '../api/axios';
import { PRIORITIES } from '../utils/constants';

const emptyForm = {
  title: '',
  author: '',
  isbn: '',
  genre: '',
  priority: 3,
  notes: '',
  price: '',
  acquisition_type: 'buy_online',
  where_to_buy: '',
  borrowed_from: '',
};

const AddWishlistBook = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState(null); // { existing, pending }

  const handleChange = useCallback((field) => (e) => {
    const value = field === 'priority' ? parseInt(e.target.value) : e.target.value;
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  /* ── Submit: check for duplicate first ── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;
    setLoading(true);
    try {
      const res = await api.get('/wishlist', {
        params: { search: formData.title.trim(), limit: 100, sort: 'priority_desc' },
      });
      const exact = (res.data.wishlist || []).filter(
        item => item.title.toLowerCase().trim() === formData.title.toLowerCase().trim()
      );
      if (exact.length > 0) {
        setDuplicateWarning({ existing: exact[0], pending: { ...formData } });
        setLoading(false);
        return;
      }
      await commitAdd(formData);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to add item');
      setLoading(false);
    }
  };

  /* ── POST the new entry ── */
  const commitAdd = async (data) => {
    setLoading(true);
    try {
      await api.post('/wishlist', {
        ...data,
        price: data.price !== '' && data.price != null ? parseFloat(data.price) : null,
      });
      toast.success('Added to wishlist!');
      navigate('/wishlist');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to add item');
      setLoading(false);
    }
  };

  /* ── Duplicate resolution handlers ── */
  const handleAddAnyway = () => {
    const pending = duplicateWarning.pending;
    setDuplicateWarning(null);
    commitAdd(pending);
  };

  const handleUpdateExisting = async () => {
    const { existing, pending } = duplicateWarning;
    setLoading(true);
    try {
      await api.put(`/wishlist/${existing.id}`, {
        ...pending,
        price: pending.price !== '' && pending.price != null ? parseFloat(pending.price) : null,
      });
      toast.success('Existing entry updated!');
      navigate('/wishlist');
    } catch (error) {
      toast.error('Failed to update entry');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-50 dark:bg-dark-950">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 mt-14">

        <PageHeader
          title="Add to Wishlist"
          description="Save a book you'd love to read"
          icon={BookmarkPlus}
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Wishlist', href: '/wishlist' },
            { label: 'Add Book' },
          ]}
        />

        {/* Motivational card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-5 mb-6 border-2 border-primary-200 dark:border-primary-800
                     bg-primary-50/60 dark:bg-primary-900/10"
        >
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0 shadow-sm">
              <Sparkles className="text-white" size={22} />
            </div>
            <div>
              <h3 className="font-serif font-semibold text-dark-900 dark:text-dark-50 mb-1">
                Great pick!
              </h3>
              <p className="text-sm text-dark-600 dark:text-dark-400">
                Only the title is required. Add as much detail as you like — you can always edit it later.
              </p>
            </div>
          </div>
        </motion.div>

        {/* ── Duplicate Warning — inline banner ── */}
        <AnimatePresence>
          {duplicateWarning && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mb-6 card p-5 border-2 border-amber-300 dark:border-amber-700
                         bg-amber-50 dark:bg-amber-900/10"
            >
              <div className="flex items-start gap-3 mb-4">
                <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-900/30 border border-amber-300
                                dark:border-amber-700 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="text-amber-600 dark:text-amber-400" size={18} />
                </div>
                <div>
                  <h3 className="font-serif font-semibold text-dark-900 dark:text-dark-50">
                    Possible duplicate
                  </h3>
                  <p className="text-sm text-dark-500 dark:text-dark-400 mt-0.5">
                    A book with this title already exists in your wishlist.
                  </p>
                </div>
              </div>

              {/* Side-by-side comparison */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="p-3 rounded-xl bg-white dark:bg-dark-900 border border-dark-200 dark:border-dark-700">
                  <p className="text-xs font-semibold uppercase tracking-wide text-dark-400 dark:text-dark-500 mb-2">
                    Existing
                  </p>
                  <p className="font-serif font-semibold text-sm text-dark-900 dark:text-dark-50 line-clamp-2">
                    {duplicateWarning.existing.title}
                  </p>
                  {duplicateWarning.existing.author && (
                    <p className="text-xs italic text-dark-500 dark:text-dark-400 mt-1">
                      by {duplicateWarning.existing.author}
                    </p>
                  )}
                  {duplicateWarning.existing.genre && (
                    <p className="text-xs text-dark-400 dark:text-dark-500 mt-0.5">
                      {duplicateWarning.existing.genre}
                    </p>
                  )}
                </div>
                <div className="p-3 rounded-xl bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800">
                  <p className="text-xs font-semibold uppercase tracking-wide text-primary-500 dark:text-primary-400 mb-2">
                    New entry
                  </p>
                  <p className="font-serif font-semibold text-sm text-dark-900 dark:text-dark-50 line-clamp-2">
                    {duplicateWarning.pending.title}
                  </p>
                  {duplicateWarning.pending.author && (
                    <p className="text-xs italic text-dark-500 dark:text-dark-400 mt-1">
                      by {duplicateWarning.pending.author}
                    </p>
                  )}
                  {duplicateWarning.pending.genre && (
                    <p className="text-xs text-dark-400 dark:text-dark-500 mt-0.5">
                      {duplicateWarning.pending.genre}
                    </p>
                  )}
                </div>
              </div>

              <p className="text-xs text-dark-400 dark:text-dark-500 italic mb-4">
                If this is a different language edition, choose "Add anyway" to keep both.
              </p>

              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  variant="secondary"
                  onClick={() => setDuplicateWarning(null)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  variant="ghost"
                  onClick={handleAddAnyway}
                  loading={loading}
                  className="flex-1"
                >
                  Add anyway
                </Button>
                <Button
                  variant="primary"
                  onClick={handleUpdateExisting}
                  loading={loading}
                  className="flex-1"
                >
                  Update existing
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Form ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <form onSubmit={handleSubmit} className="card p-5 sm:p-8 space-y-5">

            <Input
              label="Book Title"
              name="title"
              value={formData.title}
              onChange={handleChange('title')}
              placeholder="Enter book title"
              required
              autoFocus
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Author"
                name="author"
                value={formData.author}
                onChange={handleChange('author')}
                placeholder="Author name"
              />
              <Input
                label="Genre"
                name="genre"
                value={formData.genre}
                onChange={handleChange('genre')}
                placeholder="e.g., Fiction, Mystery"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="ISBN (optional)"
                name="isbn"
                value={formData.isbn}
                onChange={handleChange('isbn')}
                placeholder="ISBN-10 or ISBN-13"
              />
              <div className="space-y-2">
                <label className="block text-sm font-medium text-dark-700 dark:text-dark-300">
                  Priority
                </label>
                <select
                  value={formData.priority}
                  onChange={handleChange('priority')}
                  className="input-field"
                >
                  {PRIORITIES.map(p => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Price (optional)"
                name="price"
                type="number"
                step="0.01"
                min="0"
                icon={DollarSign}
                value={formData.price}
                onChange={handleChange('price')}
                placeholder="0.00"
              />
              <div className="space-y-2">
                <label className="block text-sm font-medium text-dark-700 dark:text-dark-300">
                  How will you get this book?
                </label>
                <select
                  value={formData.acquisition_type}
                  onChange={handleChange('acquisition_type')}
                  className="input-field"
                >
                  <option value="buy_online">Buy Online</option>
                  <option value="already_purchased">Already Purchased</option>
                  <option value="borrowed">Borrowed / Will Borrow</option>
                </select>
              </div>
            </div>

            {formData.acquisition_type === 'buy_online' && (
              <Input
                label="Where to Buy"
                name="where_to_buy"
                value={formData.where_to_buy}
                onChange={handleChange('where_to_buy')}
                placeholder="amazon.com, flipkart.com, local bookstore…"
              />
            )}
            {formData.acquisition_type === 'borrowed' && (
              <Input
                label="Borrowed From"
                name="borrowed_from"
                value={formData.borrowed_from}
                onChange={handleChange('borrowed_from')}
                placeholder="Library, friend's name…"
              />
            )}

            <div className="space-y-2">
              <label className="block text-sm font-medium text-dark-700 dark:text-dark-300">
                Notes
              </label>
              <textarea
                value={formData.notes}
                onChange={handleChange('notes')}
                rows={3}
                placeholder="Why you want to read this book..."
                className="input-field resize-none"
              />
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2 border-t border-dark-100 dark:border-dark-800">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/wishlist')}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                icon={Plus}
                loading={loading}
                className="w-full sm:w-auto"
              >
                Add to Wishlist
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default AddWishlistBook;
