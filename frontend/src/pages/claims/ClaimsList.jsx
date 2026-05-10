import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import { useReactTable, getCoreRowModel, flexRender } from '@tanstack/react-table';
import { useSelector } from 'react-redux';

const STATUS_BADGE = {
  approved: 'bg-green-50 text-green-700 border-green-100',
  settled: 'bg-violet-50 text-violet-700 border-violet-100',
  rejected: 'bg-red-50 text-red-700 border-red-100',
  submitted: 'bg-blue-50 text-blue-700 border-blue-100',
  'under review': 'bg-amber-50 text-amber-700 border-amber-100',
  'additional info required': 'bg-orange-50 text-orange-700 border-orange-100',
};

const TYPE_BADGE = {
  medical: 'bg-blue-50 text-blue-700 border-blue-100',
  vehicle: 'bg-orange-50 text-orange-700 border-orange-100',
  property: 'bg-violet-50 text-violet-700 border-violet-100',
  general: 'bg-gray-100 text-gray-600 border-gray-200',
};

const ClaimsList = () => {
  const { user } = useSelector((state) => state.auth);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [sort, setSort] = useState('DESC');
  const [pageIndex, setPageIndex] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [assignmentFilter, setAssignmentFilter] = useState('unassigned');
  const pageSize = 10;

  const fetchClaims = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/claims', {
        params: { search, status: statusFilter, type: typeFilter, sort, page: pageIndex + 1, limit: pageSize, assignment: assignmentFilter },
      });
      setData(res.data.data ?? res.data);
      setTotalPages(res.data.lastPage ?? 1);
      setTotalCount(res.data.total ?? 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, typeFilter, sort, pageIndex, assignmentFilter]);

  useEffect(() => { setPageIndex(0); }, [search, statusFilter, typeFilter, sort, assignmentFilter]);
  useEffect(() => { fetchClaims(); }, [fetchClaims]);

  const columns = useMemo(() => [
    {
      header: 'Claim ID',
      accessorKey: 'id',
      cell: (info) => (
        <span className="font-mono text-xs text-gray-400">#{String(info.getValue()).padStart(4, '0')}</span>
      ),
    },
    {
      header: 'Title',
      accessorKey: 'title',
      cell: (info) => (
        <span className="font-medium text-gray-800 max-w-[200px] truncate block">{info.getValue()}</span>
      ),
    },
    {
      header: 'Type',
      accessorKey: 'type',
      cell: (info) => {
        const v = info.getValue() || 'general';
        return (
          <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium border capitalize ${TYPE_BADGE[v] ?? TYPE_BADGE.general}`}>
            {v}
          </span>
        );
      },
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: (info) => {
        const v = info.getValue() || 'submitted';
        return (
          <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium border capitalize ${STATUS_BADGE[v] ?? STATUS_BADGE.submitted}`}>
            {v}
          </span>
        );
      },
    },
    { header: 'Applicant', accessorFn: (row) => row.user?.name ?? 'Unknown' },
    {
      header: 'Date',
      accessorKey: 'createdAt',
      cell: (info) =>
        new Date(info.getValue()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    },
    {
      id: 'actions',
      cell: (info) => (
        <button
          onClick={() => navigate(`/claims/${info.row.original.id}`)}
          className="text-xs text-blue-600 px-2.5 py-1 border border-blue-100 rounded-md hover:bg-blue-50 transition-colors"
        >
          View →
        </button>
      ),
    },
  ], [navigate]);

  const table = useReactTable({ data, columns, pageCount: totalPages, manualPagination: true, getCoreRowModel: getCoreRowModel() });

  const selectClass = "text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 text-gray-600";

  return (
    <div className="space-y-4 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            {user?.role === 'policyholder' ? 'My claims' : 'Claims queue'}
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {totalCount > 0 ? `${totalCount} total claims` : 'No claims yet'}
          </p>
        </div>
        {user?.role === 'policyholder' && (
          <button
            onClick={() => navigate('/claims/new')}
            className="px-4 py-2 bg-[#1e2a3b] text-white text-sm font-medium rounded-lg hover:bg-[#263347] transition-colors"
          >
            + Submit claim
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-3 flex flex-wrap gap-2 items-center">
        <div className="flex items-center gap-2 flex-1 min-w-[180px] bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
          <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search claims..."
            className="bg-transparent text-sm w-full outline-none placeholder:text-gray-400"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select className={selectClass} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          <option value="submitted">Submitted</option>
          <option value="under review">Under review</option>
          <option value="additional info required">Info required</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="settled">Settled</option>
        </select>

        <select className={selectClass} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="">All types</option>
          <option value="medical">Medical</option>
          <option value="vehicle">Vehicle</option>
          <option value="property">Property</option>
          <option value="general">General</option>
        </select>

        <select className={selectClass} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="DESC">Newest first</option>
          <option value="ASC">Oldest first</option>
        </select>

        {user?.role === 'officer' && (
          <div className="flex bg-gray-100 rounded-lg p-1 ml-auto">
            {[['unassigned', 'Unassigned'], ['mine', 'My cases']].map(([val, label]) => (
              <button
                key={val}
                onClick={() => setAssignmentFilter(val)}
                className={`px-3 py-1.5 rounded-md text-sm transition-all ${
                  assignmentFilter === val
                    ? 'bg-white text-gray-800 font-medium shadow-sm border border-gray-200'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center h-40 text-sm text-gray-400">
              <svg className="w-4 h-4 animate-spin mr-2" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Loading claims...
            </div>
          ) : (
            <table className="min-w-full text-sm">
              <thead>
                {table.getHeaderGroups().map((hg) => (
                  <tr key={hg.id} className="bg-gray-50 border-b border-gray-100">
                    {hg.headers.map((h) => (
                      <th key={h.id} className="px-5 py-3 text-left text-xs font-medium text-gray-500 whitespace-nowrap">
                        {flexRender(h.column.columnDef.header, h.getContext())}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-gray-50">
                {table.getRowModel().rows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-sm text-gray-400">
                      No claims found.
                    </td>
                  </tr>
                ) : (
                  table.getRowModel().rows.map((row) => (
                    <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="px-5 py-3.5">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between bg-gray-50">
          <span className="text-xs text-gray-400">
            Page {pageIndex + 1} of {totalPages || 1}
            {totalCount > 0 && ` · ${totalCount} claims`}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
              disabled={pageIndex === 0}
              className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg bg-white hover:bg-gray-50 disabled:opacity-40 transition-colors"
            >
              ← Prev
            </button>
            <button
              onClick={() => setPageIndex((p) => p + 1)}
              disabled={pageIndex >= totalPages - 1}
              className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg bg-white hover:bg-gray-50 disabled:opacity-40 transition-colors"
            >
              Next →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClaimsList;