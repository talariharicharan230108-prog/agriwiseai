import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/api.js';
import DiagnosticUploader from '../components/DiagnosticUploader.jsx';
import { 
  ScanLine, 
  Sprout, 
  AlertCircle, 
  Activity, 
  CheckCircle, 
  HelpCircle,
  ShieldCheck,
  Zap,
  Bookmark
} from 'lucide-react';

export default function Diagnose() {
  const [searchParams] = useSearchParams();
  const defaultFieldId = searchParams.get('field_id') || '';
  const navigate = useNavigate();

  const [selectedFieldId, setSelectedFieldId] = useState(defaultFieldId);
  const [selectedFile, setSelectedFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [diagnosticResult, setDiagnosticResult] = useState(null);

  // Fetch user fields
  const { data: fields = [], isLoading: fieldsLoading } = useQuery({
    queryKey: ['fields'],
    queryFn: async () => {
      const res = await api.get('/fields');
      return res.data;
    }
  });

  // Pre-select field if URL query matches
  useEffect(() => {
    if (defaultFieldId) {
      setSelectedFieldId(defaultFieldId);
    }
  }, [defaultFieldId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMsg("Please upload or capture a photo first");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    const formData = new FormData();
    formData.append('image', selectedFile);
    if (selectedFieldId) {
      formData.append('field_id', selectedFieldId);
    }

    try {
      const res = await api.post('/diagnose/image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setDiagnosticResult(res.data);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.error || "Vision analysis failed. Please verify your internet connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const getPathogenColor = (type) => {
    switch (type) {
      case 'Healthy':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Fungal':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Bacterial':
        return 'bg-orange-100 text-orange-855 text-orange-800 border-orange-200';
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

  if (fieldsLoading) {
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
        <h2 className="text-2xl font-black text-slate-800 tracking-tight">Leaf Pathology Scanner</h2>
        <p className="text-sm text-slate-500">
          Upload photo leaves/stems for instant Gemini Multimodal AI crop diagnosis and treatment paths
        </p>
      </div>

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-lg text-xs flex items-start gap-2.5 max-w-3xl mx-auto">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {!diagnosticResult ? (
        <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Field Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                Select field (Optional)
              </label>
              <select
                value={selectedFieldId}
                onChange={(e) => setSelectedFieldId(e.target.value)}
                className="block w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              >
                <option value="">-- General Scan (No Linked Field) --</option>
                {fields.map((field) => (
                  <option key={field.id} value={field.id}>
                    {field.name} ({field.size_acres} Acres • {field.soil_type} Soil)
                  </option>
                ))}
              </select>
            </div>

            {/* Uploader UI */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                Upload Crop Leaf Image
              </label>
              <DiagnosticUploader onFileSelected={setSelectedFile} />
            </div>

            {/* Submit */}
            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={submitting || !selectedFile}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-indigo-650 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold text-sm rounded-lg shadow-md transition-colors"
              >
                {submitting ? (
                  <>
                    <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                    <span>Analyzing Vision Pathology...</span>
                  </>
                ) : (
                  <>
                    <ScanLine className="w-4 h-4" />
                    <span>Run Diagnostic Scanner</span>
                  </>
                )}
              </button>
            </div>

          </form>
        </div>
      ) : (
        /* Results View */
        <div className="max-w-4xl mx-auto space-y-6">
          
          {/* Main Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-2">
            
            {/* Visual crop thumbnail */}
            <div className="bg-slate-100 p-6 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-slate-200">
              <img 
                src={diagnosticResult.image_url} 
                alt="Uploaded diagnostic leaf"
                className="max-h-[350px] object-contain rounded-lg border border-slate-200 shadow-md"
              />
              <span className="text-[10px] text-slate-400 font-bold mt-3">Raw telemetric diagnostic snapshot</span>
            </div>

            {/* Diagnosis Core details */}
            <div className="p-6 md:p-8 space-y-6">
              
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pathology Report</span>
                <h3 className="text-2xl font-black text-slate-800 mt-1 leading-tight">{diagnosticResult.detected_disease}</h3>
                
                <div className="flex flex-wrap gap-2 mt-3">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${getPathogenColor(diagnosticResult.pathogen_type)}`}>
                    {diagnosticResult.pathogen_type} Pathogen
                  </span>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border border-slate-200 bg-slate-50 text-slate-600">
                    Confidence: {Math.round(diagnosticResult.confidence_score * 100)}%
                  </span>
                </div>
              </div>

              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Symptom Analysis</span>
                <p className="text-slate-600 text-sm leading-relaxed">{diagnosticResult.treatment_plan?.symptomAnalysis}</p>
              </div>

              <div className="flex justify-between gap-3 pt-4 border-t border-slate-150 border-t-slate-100">
                <button
                  onClick={() => setDiagnosticResult(null)}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-lg transition-colors"
                >
                  Scan Another Leaf
                </button>
              </div>

            </div>

          </div>

          {/* Treatment plan columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Immediate actions */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
              <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-100">
                <Zap className="w-4 h-4 text-amber-500" />
                Immediate Containment
              </h4>
              <ul className="space-y-3">
                {diagnosticResult.treatment_plan?.immediateActions?.map((act, i) => (
                  <li key={i} className="text-sm text-slate-600 flex gap-2">
                    <span className="text-amber-500 font-black">•</span>
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Organic controls */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
              <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-100">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                Biological & Organic Controls
              </h4>
              <p className="text-sm text-slate-600 leading-relaxed bg-emerald-50/50 p-3 rounded-lg border border-emerald-100">
                {diagnosticResult.treatment_plan?.organicControl}
              </p>
            </div>

            {/* Preventative measures */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
              <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-100">
                <Bookmark className="w-4 h-4 text-indigo-500" />
                Preventative Measures
              </h4>
              <ul className="space-y-3">
                {diagnosticResult.treatment_plan?.preventativeMeasures?.map((prev, i) => (
                  <li key={i} className="text-sm text-slate-600 flex gap-2">
                    <span className="text-indigo-500 font-black">•</span>
                    <span>{prev}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Chemical alternatives */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
              <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-100">
                <AlertCircle className="w-4 h-4 text-rose-500" />
                Chemical Options (IPM Fallback)
              </h4>
              <p className="text-sm text-slate-600 leading-relaxed bg-rose-50/30 p-3 rounded-lg border border-rose-100">
                {diagnosticResult.treatment_plan?.chemicalControl || "No chemical control necessary; prioritize organic interventions."}
              </p>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
