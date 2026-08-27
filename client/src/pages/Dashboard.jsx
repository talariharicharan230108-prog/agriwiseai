import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/api.js';
import { 
  Sprout, 
  FileText, 
  ScanLine, 
  TrendingUp, 
  MapPin, 
  AlertTriangle, 
  ArrowRight,
  ClipboardList
} from 'lucide-react';
import RiskBadge from '../components/RiskBadge.jsx';

export default function Dashboard() {
  const [totals, setTotals] = useState({
    fieldsCount: 0,
    acresCount: 0,
    criticalCount: 0
  });

  // Query fields
  const { data: fields = [], isLoading: fieldsLoading } = useQuery({
    queryKey: ['fields'],
    queryFn: async () => {
      const res = await api.get('/fields');
      return res.data;
    }
  });

  // Query recent advisories
  const { data: advisoryRes = { data: [] }, isLoading: advisoryLoading } = useQuery({
    queryKey: ['advisories', 1],
    queryFn: async () => {
      const res = await api.get('/advisory/history?page=1&limit=5');
      return res.data;
    }
  });

  // Query recent diagnostics
  const { data: diagnostics = [], isLoading: diagnosticLoading } = useQuery({
    queryKey: ['diagnostics'],
    queryFn: async () => {
      const res = await api.get('/diagnose/history');
      return res.data;
    }
  });

  const advisories = advisoryRes.data || [];

  useEffect(() => {
    if (fields) {
      const acres = fields.reduce((acc, curr) => acc + Number(curr.size_acres), 0);
      setTotals(prev => ({
        ...prev,
        fieldsCount: fields.length,
        acresCount: Number(acres.toFixed(1))
      }));
    }
  }, [fields]);

  useEffect(() => {
    if (advisories) {
      const critical = advisories.filter(a => a.risk_level === 'Critical' || a.risk_level === 'High').length;
      setTotals(prev => ({
        ...prev,
        criticalCount: critical
      }));
    }
  }, [advisories]);

  const loading = fieldsLoading || advisoryLoading || diagnosticLoading;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <span className="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent"></span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black text-slate-800 tracking-tight">Farmer Command Center</h2>
        <p className="text-sm text-slate-500">Real-time status overview of agricultural plots and dynamic advisories</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Stat 1 */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Registered Plots</span>
            <p className="text-3xl font-black text-slate-800">{totals.fieldsCount}</p>
          </div>
          <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600 border border-emerald-100">
            <Sprout className="w-6 h-6" />
          </div>
        </div>

        {/* Stat 2 */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Area Managed</span>
            <p className="text-3xl font-black text-slate-800">{totals.acresCount} <span className="text-sm font-normal text-slate-400">Acres</span></p>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg text-blue-600 border border-blue-100">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Stat 3 */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">High/Critical Alerts</span>
            <p className="text-3xl font-black text-rose-600">{totals.criticalCount}</p>
          </div>
          <div className="p-3 bg-rose-50 rounded-lg text-rose-600 border border-rose-100">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        {/* Stat 4 */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Disease Scans</span>
            <p className="text-3xl font-black text-indigo-800">{diagnostics.length}</p>
          </div>
          <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600 border border-indigo-100">
            <ScanLine className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Main split grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 cols: Recent Advisories */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex justify-between items-center mb-6 pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-600" />
                Recent Advisories
              </h3>
              <Link to="/history" className="text-xs font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1">
                <span>View All History</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {advisories.length === 0 ? (
              <div className="text-center py-8 space-y-3">
                <p className="text-slate-500 text-sm">No advisories generated yet.</p>
                <Link
                  to="/advisory/new"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold text-xs rounded-lg shadow-sm transition-colors"
                >
                  <span>Request First Advisory</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {advisories.map((advisory) => (
                  <Link
                    key={advisory.id}
                    to={`/advisory/${advisory.id}`}
                    className="block p-4 rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all bg-slate-50/50"
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">
                          {advisory.field?.name || 'Unknown Field'} • {advisory.crop_name}
                        </span>
                        <h4 className="text-sm font-bold text-slate-700">
                          {advisory.raw_ai_response?.advisoryTitle || 'Advisory Plan'}
                        </h4>
                        <p className="text-xs text-slate-500 line-clamp-2">
                          {advisory.raw_ai_response?.summary}
                        </p>
                      </div>
                      <RiskBadge level={advisory.risk_level} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right col: Diagnostics and quick alerts */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex justify-between items-center mb-6 pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <ScanLine className="w-4 h-4 text-indigo-600" />
                Disease Scanner Log
              </h3>
              <Link to="/history?tab=scans" className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                <span>All Scans</span>
              </Link>
            </div>

            {diagnostics.length === 0 ? (
              <div className="text-center py-8 space-y-3">
                <p className="text-slate-500 text-sm">No plant diseases scanned yet.</p>
                <Link
                  to="/diagnose"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-650 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg shadow-sm transition-colors"
                >
                  <span>Upload Image Scan</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {diagnostics.slice(0, 4).map((diag) => (
                  <div key={diag.id} className="flex gap-3 items-center p-3 rounded-lg border border-slate-100 bg-slate-50/50">
                    <img 
                      src={diag.image_url} 
                      alt="Thumbnail" 
                      className="w-12 h-12 object-cover rounded border border-slate-200 flex-shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-400 font-semibold">{diag.field?.name || 'General Scan'}</p>
                      <h4 className="text-xs font-bold text-slate-800 truncate">{diag.detected_disease}</h4>
                      <div className="flex gap-1.5 mt-0.5">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                          diag.pathogen_type === 'Healthy' 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : 'bg-rose-100 text-rose-800'
                        }`}>
                          {diag.pathogen_type}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold">Conf: {Math.round(diag.confidence_score * 100)}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
