import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/api.js';
import AdvisoryResultView from '../components/AdvisoryResultView.jsx';
import { ChevronLeft, Sprout, Calendar, RefreshCw } from 'lucide-react';

export default function AdvisoryDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: advisory, isLoading, error } = useQuery({
    queryKey: ['advisory', id],
    queryFn: async () => {
      const res = await api.get(`/advisory/${id}`);
      return res.data;
    }
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <span className="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent"></span>
      </div>
    );
  }

  if (error || !advisory) {
    return (
      <div className="max-w-xl mx-auto text-center py-12 space-y-4 bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h3 className="text-lg font-bold text-slate-700">Advisory Not Found</h3>
        <p className="text-sm text-slate-500">
          The requested advisory could not be retrieved. It may have been deleted or you do not have permission to view it.
        </p>
        <button
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-1 bg-primary-650 bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs py-2 px-4 rounded-lg shadow-sm transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>
      </div>
    );
  }

  const {
    crop_name,
    growth_stage,
    user_notes,
    created_at,
    raw_ai_response,
    field
  } = advisory;

  const dateStr = new Date(created_at).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="space-y-6">
      
      {/* Header navigations */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate(-1)}
            className="p-2 border border-slate-300 hover:bg-slate-150 bg-white hover:bg-slate-100 text-slate-700 rounded-lg shadow-sm transition-colors"
            title="Go Back"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
              <Sprout className="w-5 h-5 text-emerald-600" />
              {crop_name} advisory Plan
            </h2>
            <p className="text-xs text-slate-500">
              For field <span className="font-bold">{field?.name || 'Unknown'}</span> ({field?.size_acres} Acres, {field?.soil_type} Soil)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-400 font-bold bg-white border border-slate-200 px-4 py-2 rounded-lg shadow-sm">
          <Calendar className="w-4 h-4 text-slate-400" />
          <span>Issued: {dateStr}</span>
        </div>
      </div>

      {/* Field constraints header banner if user notes exist */}
      {user_notes && (
        <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl shadow-inner">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Farmer's Input notes</span>
          <p className="text-sm text-slate-600 mt-1 italic">"{user_notes}"</p>
        </div>
      )}

      {/* Structured Advice Render */}
      <AdvisoryResultView advisoryData={raw_ai_response} />

    </div>
  );
}
