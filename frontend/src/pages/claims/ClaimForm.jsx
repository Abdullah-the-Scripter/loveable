import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';

const CLAIM_TYPES = [
  { value: 'medical', label: 'Medical', icon: '🏥' },
  { value: 'vehicle', label: 'Vehicle / Auto', icon: '🚗' },
  { value: 'property', label: 'Property', icon: '🏠' },
  { value: 'general', label: 'General', icon: '📋' },
];

const ClaimForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ title: '', type: 'medical', description: '', documentName: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      await axiosInstance.post('/claims', {
        title: formData.title,
        type: formData.type,
        description: formData.description,
        documentMetadata: { fileName: formData.documentName, uploadDate: new Date().toISOString() },
      });
      navigate('/claims');
    } catch (err) {
      setError(err.response?.data?.msg || 'Submission failed. Please try again.');
      setIsSubmitting(false);
    }
  };

  const inputClass = "w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-colors placeholder:text-gray-400";
  const labelClass = "block text-sm font-medium text-gray-700 mb-1.5";

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Submit a New Claim</h1>
        <p className="text-sm text-gray-500 mt-1">Fill in the details below. Your claim will be reviewed by an officer.</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {/* Progress indicator */}
        <div className="bg-blue-50 border-b border-blue-100 px-6 py-3 flex items-center gap-2">
          <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs">1</div>
          <span className="text-sm text-blue-700 font-medium">Claim Details</span>
          <span className="ml-auto text-xs text-blue-500">Step 1 of 1</span>
        </div>

        <div className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-100 text-sm text-red-600">{error}</div>
          )}

          <div>
            <label className={labelClass}>Claim title / incident brief</label>
            <input type="text" name="title" required placeholder="e.g. Car accident on Motorway on May 5th" className={inputClass} onChange={handleChange} />
          </div>

          <div>
            <label className={labelClass}>Claim type</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CLAIM_TYPES.map((t) => (
                <label
                  key={t.value}
                  className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-lg border cursor-pointer text-center transition-all text-sm ${
                    formData.type === t.value
                      ? 'border-blue-500 bg-blue-50 text-blue-700 font-medium'
                      : 'border-gray-200 hover:border-gray-300 text-gray-600'
                  }`}
                >
                  <input type="radio" name="type" value={t.value} className="sr-only" onChange={handleChange} defaultChecked={t.value === 'medical'} />
                  <span className="text-lg">{t.icon}</span>
                  <span>{t.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className={labelClass}>Incident details</label>
            <textarea name="description" required rows={5} placeholder="Describe what happened, when, where, and any relevant circumstances..." className={`${inputClass} resize-none`} onChange={handleChange} />
          </div>

          <div>
            <label className={labelClass}>Supporting document reference</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
              </span>
              <input type="text" name="documentName" placeholder="e.g. Police_Report_01.pdf" className={`${inputClass} pl-9`} onChange={handleChange} />
            </div>
            <p className="mt-1.5 text-xs text-gray-400">Enter the filename of any document supporting your claim.</p>
          </div>
        </div>

        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
          <button type="button" onClick={() => navigate('/claims')} className="text-sm text-gray-500 hover:text-gray-700 transition-colors">
            ← Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-5 py-2.5 bg-[#1e2a3b] text-white text-sm font-medium rounded-lg hover:bg-[#263347] disabled:opacity-60 transition-colors flex items-center gap-2"
          >
            {isSubmitting ? (
              <><svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg> Submitting...</>
            ) : 'Submit claim →'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClaimForm;