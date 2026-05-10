import React, { useEffect, useState } from 'react';
import axiosInstance from '../../api/axiosInstance';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axiosInstance.get('/admin/stats');
        setStats(res.data);
      } catch (err) {
        console.error('Failed to fetch stats', err);
      }
    };
    fetchStats();
  }, []);

  if (!stats)
    return (
      <div className="flex items-center justify-center h-40 text-sm text-gray-400">
        <svg className="w-4 h-4 animate-spin mr-2" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
        Loading dashboard...
      </div>
    );

  const approvalRate = stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0;

  const officerInitials = (name) =>
    name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) ?? '??';

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">System overview</h1>
        <p className="text-sm text-gray-500 mt-1">All claims processed to date</p>
      </div>

      {/* Stats card */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Processing summary</span>
          <span className="text-xs text-gray-400">{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
        </div>

        {/* Primary stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-gray-100">
          {[
            { label: 'Total claims', value: stats.total, sub: 'all time', subColor: 'text-gray-400' },
            { label: 'Under review', value: stats.under_review, dot: '#f59e0b', sub: 'active', subColor: 'text-amber-500' },
            { label: 'Approved', value: stats.approved, dot: '#22c55e', sub: `${approvalRate}% rate`, subColor: 'text-green-600' },
            { label: 'Rejected', value: stats.rejected, dot: '#ef4444', sub: `${stats.total > 0 ? Math.round((stats.rejected / stats.total) * 100) : 0}% rate`, subColor: 'text-red-500' },
          ].map(({ label, value, dot, sub, subColor }) => (
            <div key={label} className="px-5 py-4">
              <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-2">
                {dot && <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: dot }} />}
                {label}
              </div>
              <div className="text-3xl font-semibold text-gray-900">{value ?? 0}</div>
              <div className={`text-xs mt-1 ${subColor}`}>{sub}</div>
            </div>
          ))}
        </div>

        {/* Secondary stats row */}
        <div className="grid grid-cols-3 divide-x divide-gray-100 border-t border-gray-100 bg-gray-50">
          {[
            { label: 'Submitted', value: stats.submitted },
            { label: 'Info required', value: stats.info_required },
            { label: 'Settled', value: stats.settled },
          ].map(({ label, value }) => (
            <div key={label} className="px-5 py-3">
              <div className="text-xs text-gray-500 mb-1">{label}</div>
              <div className="text-xl font-semibold text-gray-800">{value ?? 0}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Officer performance */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="text-sm font-medium text-gray-700">Officer performance report</div>
          <div className="text-xs text-gray-400 mt-0.5">Claims handled per officer</div>
        </div>

        {!stats.officerStats || stats.officerStats.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-gray-400">
            No officers have been assigned claims yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {['Officer', 'Pending / active', 'Approved', 'Rejected', 'Settled', 'Total', 'Approval rate'].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-medium text-gray-500 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {stats.officerStats.map((officer, i) => {
                  const rate = officer.totalProcessed > 0
                    ? Math.round((officer.approved / officer.totalProcessed) * 100)
                    : 0;
                  const colors = ['bg-blue-100 text-blue-700', 'bg-pink-100 text-pink-700', 'bg-teal-100 text-teal-700', 'bg-amber-100 text-amber-700'];
                  const avatarClass = colors[i % colors.length];
                  return (
                    <tr key={i} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0 ${avatarClass}`}>
                            {officerInitials(officer.officerName)}
                          </div>
                          <span className="font-medium text-gray-800">{officer.officerName}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-100">
                          {officer.pending}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-green-600 font-medium">{officer.approved}</td>
                      <td className="px-5 py-3.5 text-red-500 font-medium">{officer.rejected}</td>
                      <td className="px-5 py-3.5 text-violet-600 font-medium">{officer.settled}</td>
                      <td className="px-5 py-3.5 font-semibold text-gray-800">{officer.totalProcessed}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-gray-100 rounded-full min-w-[60px]">
                            <div
                              className="h-full bg-green-500 rounded-full"
                              style={{ width: `${rate}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-400 w-8 text-right">{rate}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;