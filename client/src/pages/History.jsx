import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/api.js';
import RiskBadge from '../components/RiskBadge.jsx';
import { FileText, ScanLine, Calendar, ExternalLink, ShieldCheck, Bookmark, AlertCircle, X, Sprout } from 'lucide-react';

export default function History() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') === 'scans' ? 'scans' : 'advisories';
  
  const [activeAdvisoryPage, setActiveAdvisoryPage] = useState(1);
  const [selectedScanDetail, setSelectedScanDetail] = useState(null);

  // Query advisories with pagination
  const { data: advisoryRes = { data: [], pagination: {} }, isLoading: advisoryLoading } = useQuery({
    queryKey: ['advisories', activeAdvisoryPage],
    queryFn: async () => {
      const res = await api.get(`/advisory/history?page=${activeAdvisoryPage}&limit=10`);
      return res.data;
    },
    enabled: currentTab === 'advisories'
  });

  // Query diagnostics
  const { data: diagnostics = [], isLoading: diagnosticLoading } = useQuery({
    queryKey: ['diagnostics'],
    queryFn: async () => {
      const res = await api.get('/diagnose/history');
      return res.data;
    },
    enabled: currentTab === 'scans'
  });

  const advisories = advisoryRes.data || [];
  const pagination = advisoryRes.pagination || {};

  const handleTabChange = (tabName) => {
    setSearchParams({ tab: tabName });
  };

  const getPathogenColor = (type) => {
    switch (type) {
      case 'Healthy':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Fungal':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Bacterial':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Viral':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Nutritional Deficiency':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Pest Damage':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black text-slate-800 tracking-tight">History & Logs</h2>
        <p className="text-sm text-slate-500">Track and review past AI agronomical advisories and visual disease scans</p>
      </div>

      {/* Tabs bar */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => handleTabChange('advisories')}
          className={`flex items-center gap-2 px-6 py-3 font-semibold text-sm border-b-2 transition-all ${
            currentTab === 'advisories'
              ? 'border-primary-500 text-primary-750 text-primary-700'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Crop Advisories</span>
        </button>
        <button
          onClick={() => handleTabChange('scans')}
          className={`flex items-center gap-2 px-6 py-3 font-semibold text-sm border-b-2 transition-all ${
            currentTab === 'scans'
              ? 'border-primary-500 text-primary-750 text-primary-700'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <ScanLine className="w-4 h-4" />
          <span>Pathology Scans ({diagnostics.length})</span>
        </button>
      </div>

      {/* Advisories History */}
      {currentTab === 'advisories' && (
        <div className="space-y-6">
          {advisoryLoading ? (
            <div className="flex items-center justify-center min-h-[250px]">
              <span className="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent"></span>
            </div>
          ) : advisories.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center max-w-lg mx-auto shadow-sm">
              <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <h3 className="font-bold text-slate-700">No advisories generated</h3>
              <p className="text-xs text-slate-500 mb-4">You have not requested any crop advisory plans yet.</p>
              <Link
                to="/advisory/new"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs rounded-lg shadow-sm"
              >
                Request Advisory
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="divide-y divide-slate-100">
                {advisories.map((advisory) => {
                  const date = new Date(advisory.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  });
                  return (
                    <div key={advisory.id} className="p-4 md:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50/50 transition-colors">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                            {advisory.field?.name || 'Linked Field'}
                          </span>
                          <span className="w-1 h-1 rounded-full bg-slate-350 bg-slate-300"></span>
                          <span className="text-[10px] font-semibold text-primary-700 bg-primary-50 px-2 py-0.5 rounded border border-primary-100">
                            {advisory.crop_name} ({advisory.growth_stage})
                          </span>
                        </div>
                        <h3 className="font-bold text-slate-800 text-sm md:text-base">
                          {advisory.raw_ai_response?.advisoryTitle || 'Advisory Plan'}
                        </h3>
                        <p className="text-xs text-slate-500 line-clamp-1 max-w-2xl">
                          {advisory.raw_ai_response?.summary}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{date}</span>
                        </div>
                        <RiskBadge level={advisory.risk_level} />
                        <Link
                          to={`/advisory/${advisory.id}`}
                          className="p-1.5 text-slate-450 hover:text-primary-750 text-slate-400 hover:text-primary-650 hover:bg-slate-100 rounded-lg transition-all"
                          title="Open detailed view"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination controls */}
              {pagination.total > pagination.limit && (
                <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <button
                    disabled={activeAdvisoryPage === 1}
                    onClick={() => setActiveAdvisoryPage(p => Math.max(1, p - 1))}
                    className="px-3 py-1 bg-white hover:bg-slate-100 disabled:opacity-50 text-slate-700 border border-slate-300 text-xs font-semibold rounded-lg transition-colors"
                  >
                    Previous
                  </button>
                  <span className="text-xs text-slate-500 font-bold">
                    Page {activeAdvisoryPage} of {Math.ceil(pagination.total / pagination.limit)}
                  </span>
                  <button
                    disabled={activeAdvisoryPage >= Math.ceil(pagination.total / pagination.limit)}
                    onClick={() => setActiveAdvisoryPage(p => p + 1)}
                    className="px-3 py-1 bg-white hover:bg-slate-100 disabled:opacity-50 text-slate-700 border border-slate-300 text-xs font-semibold rounded-lg transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Pathology Diagnostics Log */}
      {currentTab === 'scans' && (
        <div>
          {diagnosticLoading ? (
            <div className="flex items-center justify-center min-h-[250px]">
              <span className="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent"></span>
            </div>
          ) : diagnostics.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center max-w-lg mx-auto shadow-sm">
              <ScanLine className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <h3 className="font-bold text-slate-700">No crop leaf scans</h3>
              <p className="text-xs text-slate-500 mb-4">You have not diagnostic-scanned any crops yet.</p>
              <Link
                to="/diagnose"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-650 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm"
              >
                Scan Crop Disease
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {diagnostics.map((diag) => {
                const date = new Date(diag.created_at).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                });
                return (
                  <div
                    key={diag.id}
                    onClick={() => setSelectedScanDetail(diag)}
                    className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md cursor-pointer transition-all duration-200"
                  >
                    <div className="h-44 bg-slate-150 overflow-hidden relative">
                      <img 
                        src={diag.image_url} 
                        alt={diag.detected_disease} 
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-2 right-2 bg-slate-900/70 text-white text-[10px] px-2 py-0.5 rounded font-semibold backdrop-blur-sm">
                        {date}
                      </span>
                    </div>
                    <div className="p-4 space-y-3">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          {diag.field?.name || 'General Scan'}
                        </span>
                        <h4 className="font-bold text-slate-800 text-sm md:text-base truncate mt-0.5">
                          {diag.detected_disease}
                        </h4>
                      </div>
                      <div className="flex gap-2 items-center">
                        <span className={`inline-flex px-2 py-0.5 rounded text-xs font-semibold border ${getPathogenColor(diag.pathogen_type)}`}>
                          {diag.pathogen_type}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold">
                          Conf: {Math.round(diag.confidence_score * 100)}%
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Diagnostics Detail Modal */}
      {selectedScanDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col animate-slide-up">
            
            {/* Header */}
            <div className="p-6 border-b border-slate-150 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-850 flex items-center gap-2">
                <ScanLine className="w-5 h-5 text-indigo-650" />
                Pathological Diagnostic details
              </h3>
              <button
                onClick={() => setSelectedScanDetail(null)}
                className="text-slate-450 hover:text-slate-650 hover:bg-slate-100 p-1 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              
              {/* Core metadata split */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-slate-100">
                <div className="flex flex-col items-center justify-center bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <img 
                    src={selectedScanDetail.image_url} 
                    alt="Pathology" 
                    className="max-h-[220px] object-contain rounded-lg shadow-sm border border-slate-200"
                  />
                </div>
                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Diagnosis</span>
                    <h4 className="text-xl font-black text-slate-800 leading-tight mt-0.5">{selectedScanDetail.detected_disease}</h4>
                    
                    <div className="flex gap-2 mt-2.5">
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold border ${getPathogenColor(selectedScanDetail.pathogen_type)}`}>
                        {selectedScanDetail.pathogen_type} Pathogen
                      </span>
                      <span className="px-2 py-0.5 rounded text-xs font-semibold border border-slate-200 bg-slate-50 text-slate-500">
                        Confidence: {Math.round(selectedScanDetail.confidence_score * 100)}%
                      </span>
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wide block mb-1">Symptoms Identified</span>
                    <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-150 border-slate-100">
                      {selectedScanDetail.treatment_plan?.symptomAnalysis}
                    </p>
                  </div>
                </div>
              </div>

              {/* Treatment grids */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                
                <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-250 border-amber-100 space-y-2">
                  <h5 className="font-bold text-slate-800 uppercase flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                    Immediate Action
                  </h5>
                  <ul className="space-y-1.5 list-disc pl-4 text-slate-600">
                    {selectedScanDetail.treatment_plan?.immediateActions?.map((act, i) => (
                      <li key={i}>{act}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-250 border-emerald-100 space-y-2">
                  <h5 className="font-bold text-slate-800 uppercase flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    Organic Controls
                  </h5>
                  <p className="text-slate-600 leading-relaxed">
                    {selectedScanDetail.treatment_plan?.organicControl}
                  </p>
                </div>

                <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-250 border-indigo-100 space-y-2">
                  <h5 className="font-bold text-slate-800 uppercase flex items-center gap-1">
                    <Bookmark className="w-3.5 h-3.5 text-indigo-500" />
                    Preventative Measures
                  </h5>
                  <ul className="space-y-1.5 list-disc pl-4 text-slate-600">
                    {selectedScanDetail.treatment_plan?.preventativeMeasures?.map((pm, i) => (
                      <li key={i}>{pm}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 bg-rose-50/30 rounded-xl border border-rose-250 border-rose-100 space-y-2">
                  <h5 className="font-bold text-slate-800 uppercase flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                    Chemical Options
                  </h5>
                  <p className="text-slate-600 leading-relaxed">
                    {selectedScanDetail.treatment_plan?.chemicalControl || "No chemical controls needed."}
                  </p>
                </div>

              </div>

            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                onClick={() => setSelectedScanDetail(null)}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-800 text-white font-bold text-xs rounded-lg transition-colors"
              >
                Close Logs
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
