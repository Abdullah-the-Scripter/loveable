import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axiosInstance from '../../api/axiosInstance';

const STATUS_BADGE = {
  approved: 'bg-green-50 text-green-700 border border-green-200',
  settled: 'bg-violet-50 text-violet-700 border border-violet-200',
  rejected: 'bg-red-50 text-red-700 border border-red-200',
  submitted: 'bg-blue-50 text-blue-700 border border-blue-200',
  'under review': 'bg-amber-50 text-amber-700 border border-amber-200',
  'additional info required': 'bg-orange-50 text-orange-700 border border-orange-200',
};

const AVATAR_COLORS = [
  'bg-blue-100 text-blue-700',
  'bg-pink-100 text-pink-700',
  'bg-teal-100 text-teal-700',
  'bg-amber-100 text-amber-700',
  'bg-violet-100 text-violet-700',
];

const getInitials = (name) =>
  name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) ?? '?';

const getAvatarColor = (name) =>
  AVATAR_COLORS[(name?.charCodeAt(0) ?? 0) % AVATAR_COLORS.length];

const ClaimDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [claim, setClaim] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  const fetchClaimData = useCallback(async () => {
    const res = await axiosInstance.get(`/claims/${id}`);
    return res.data;
  }, [id]);

  const fetchCommentsData = useCallback(async () => {
    const res = await axiosInstance.get(`/claims/comment/${id}`);
    return res.data;
  }, [id]);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      try {
        const [claimData, commentsData] = await Promise.all([fetchClaimData(), fetchCommentsData()]);
        if (isMounted) { setClaim(claimData); setComments(commentsData); }
      } catch (e) { console.error(e); }
    };
    load();
    return () => { isMounted = false; };
  }, [fetchClaimData, fetchCommentsData]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setIsPosting(true);
    try {
      await axiosInstance.post('/claims/comment', { message: newComment, claimId: id });
      setNewComment('');
      setComments(await fetchCommentsData());
    } catch (e) { console.error(e); }
    finally { setIsPosting(false); }
  };

  const handleUpdateStatus = async (status) => {
    try {
      await axiosInstance.put(`/claims/${id}`, { status });
      setClaim(await fetchClaimData());
    } catch (e) { console.error(e); }
  };

  const handleSelfAssign = async () => {
    try {
      await axiosInstance.put(`/claims/${id}/assign`, { officerId: user.id });
      setClaim(await fetchClaimData());
    } catch (e) { console.error(e); }
  };

  if (!claim)
    return (
      <div className="flex items-center justify-center h-40 text-sm text-gray-400">
        <svg className="w-4 h-4 animate-spin mr-2" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
        Loading claim...
      </div>
    );

  return (
    <div className="max-w-5xl space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2 text-sm text-gray-400">
        <button onClick={() => navigate('/claims')} className="hover:text-gray-600 transition-colors">
          ← Back to claims
        </button>
        <span>›</span>
        <span className="text-gray-600 font-medium truncate max-w-xs">{claim.title}</span>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {/* Claim header */}
        <div className="px-6 py-5 border-b border-gray-100">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <span className="font-mono text-xs text-gray-400">#{String(claim.id).padStart(4, '0')}</span>
                <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_BADGE[claim.status] ?? STATUS_BADGE.submitted}`}>
                  {claim.status}
                </span>
                {claim.type && (
                  <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize bg-gray-100 text-gray-600 border border-gray-200">
                    {claim.type}
                  </span>
                )}
              </div>
              <h1 className="text-lg font-semibold text-gray-900">{claim.title}</h1>
              <p className="text-sm text-gray-400 mt-1">
                Submitted by {claim.user?.name} · {new Date(claim.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
            </div>

            {/* Officer controls */}
            {user?.role === 'officer' && (
              <div className="flex items-center gap-2 flex-shrink-0">
                {!claim.assignedOfficer && (
                  <button
                    onClick={handleSelfAssign}
                    className="px-3 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-gray-600"
                  >
                    Assign to me
                  </button>
                )}
                <select
                  className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                  onChange={(e) => handleUpdateStatus(e.target.value)}
                  value={claim.status}
                >
                  <option value="submitted">Submitted</option>
                  <option value="under review">Under review</option>
                  <option value="additional info required">Info required</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                  <option value="settled">Settled</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Two-column body */}
        <div className="grid grid-cols-1 lg:grid-cols-3">
          {/* Main content */}
          <div className="lg:col-span-2 border-r border-gray-100">
            {/* Incident details */}
            <div className="px-6 py-5 border-b border-gray-100">
              <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">Incident details</h3>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{claim.description}</p>

              {claim.documentMetadata?.fileName && (
                <div className="mt-4 flex items-center gap-3 px-3 py-2.5 bg-gray-50 rounded-lg border border-gray-200">
                  <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                  </svg>
                  <span className="text-sm text-gray-600 flex-1">{claim.documentMetadata.fileName}</span>
                  <span className="text-xs text-gray-400">
                    {new Date(claim.documentMetadata.uploadDate).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>

            {/* Timeline */}
            <div className="px-6 py-5">
              <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-4">Timeline updates</h3>

              {comments.length === 0 ? (
                <p className="text-sm text-gray-400 py-4">No updates yet.</p>
              ) : (
                <div className="space-y-4 mb-5">
                  {comments.map((c, i) => (
                    <div key={c.id} className="flex gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0 ${getAvatarColor(c.user?.name)}`}>
                        {getInitials(c.user?.name ?? 'System')}
                      </div>
                      <div className="flex-1 bg-gray-50 rounded-lg px-4 py-3">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-sm font-medium text-gray-800">{c.user?.name ?? 'System'}</span>
                          <span className="text-xs text-gray-400 flex-shrink-0">
                            {new Date(c.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">{c.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleAddComment} className="flex gap-2 mt-2">
                <input
                  type="text"
                  className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 placeholder:text-gray-400"
                  placeholder="Post an update, comment, or request..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  required
                />
                <button
                  type="submit"
                  disabled={isPosting || !newComment.trim()}
                  className="px-4 py-2.5 bg-[#1e2a3b] text-white text-sm font-medium rounded-lg hover:bg-[#263347] disabled:opacity-50 transition-colors flex-shrink-0"
                >
                  {isPosting ? '...' : 'Post'}
                </button>
              </form>
            </div>
          </div>

          {/* Sidebar metadata */}
          <div className="px-5 py-5 bg-gray-50">
            <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-4">Claim info</h3>
            <dl className="space-y-3">
              {[
                { label: 'Claim ID', value: <span className="font-mono text-xs">#{String(claim.id).padStart(4, '0')}</span> },
                { label: 'Status', value: <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_BADGE[claim.status] ?? ''}`}>{claim.status}</span> },
                { label: 'Type', value: <span className="capitalize text-gray-800 text-sm">{claim.type}</span> },
                { label: 'Submitted', value: <span className="text-gray-800 text-sm">{new Date(claim.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span> },
                { label: 'Policyholder', value: <span className="text-gray-800 text-sm">{claim.user?.name}</span> },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between gap-2 py-2.5 border-b border-gray-200 last:border-0">
                  <dt className="text-xs text-gray-500">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}

              {/* Assigned officer */}
              <div className="flex items-center justify-between gap-2 py-2.5">
                <dt className="text-xs text-gray-500">Officer</dt>
                <dd>
                  {claim.assignedOfficer ? (
                    <div className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${getAvatarColor(claim.assignedOfficer.name)}`}>
                        {getInitials(claim.assignedOfficer.name)}
                      </div>
                      <span className="text-sm text-gray-800">{claim.assignedOfficer.name}</span>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400 italic">Unassigned</span>
                  )}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClaimDetails;