import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import api from '../lib/api.js';
import { GenerateAdvisorySchema } from '../../../shared/validators.js';
import { FileText, Sprout, AlertCircle, Sparkles, ChevronRight, ChevronLeft } from 'lucide-react';

export default function AdvisoryRequest() {
  const [searchParams] = useSearchParams();
  const defaultFieldId = searchParams.get('field_id') || '';
  const [serverError, setServerError] = useState(null);
  const navigate = useNavigate();

  // Fetch user fields
  const { data: fields = [], isLoading: fieldsLoading } = useQuery({
    queryKey: ['fields'],
    queryFn: async () => {
      const res = await api.get('/fields');
      return res.data;
    }
  });

  // Generate advisory mutation
  const generateMutation = useMutation({
    mutationFn: async (formData) => {
      const res = await api.post('/advisory/generate', formData);
      return res.data;
    },
    onSuccess: (data) => {
      navigate(`/advisory/${data.id}`);
    },
    onError: (err) => {
      console.error(err);
      setServerError(err.response?.data?.error || "AI advisory generation failed. Please try again.");
    }
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(GenerateAdvisorySchema),
    defaultValues: {
      field_id: defaultFieldId,
      crop_name: '',
      growth_stage: 'Pre-Planting',
      user_notes: ''
    }
  });

  // Pre-select field if URL query matches
  useEffect(() => {
    if (defaultFieldId) {
      setValue('field_id', defaultFieldId);
    }
  }, [defaultFieldId, setValue]);

  const onSubmit = (data) => {
    setServerError(null);
    generateMutation.mutate(data);
  };

  const isSubmitting = generateMutation.isPending;

  if (fieldsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <span className="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent"></span>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black text-slate-800 tracking-tight">AI Crop Advisory Request</h2>
        <p className="text-sm text-slate-500">Provide field characteristics and crop target, and receive a customized, sustainable advisory plan</p>
      </div>

      {fields.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-4 shadow-sm">
          <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
          <h3 className="text-lg font-bold text-slate-700">No plots registered</h3>
          <p className="text-sm text-slate-500">
            You must register a field plot before you can request agricultural advice.
          </p>
          <Link
            to="/fields"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold text-xs rounded-lg transition-colors"
          >
            <span>Register Field Plot</span>
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Header indicator */}
          <div className="bg-gradient-to-r from-primary-650 from-primary-600 to-emerald-600 p-6 text-white">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-green-200" />
              AgriWise advisory Wizard
            </h3>
            <p className="text-xs text-primary-100 mt-1">
              Gemini precision engine analyzes soil chemistry and irrigation profiles in the background
            </p>
          </div>

          {/* Form container */}
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 md:p-8 space-y-6">
            
            {/* Error notifications */}
            {serverError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-lg text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{serverError}</span>
              </div>
            )}

            {/* Step 1: Select Field */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                1. Select Field Plot
              </label>
              <select
                {...register('field_id')}
                className="block w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              >
                <option value="">-- Choose Field --</option>
                {fields.map((field) => (
                  <option key={field.id} value={field.id}>
                    {field.name} ({field.size_acres} Acres • {field.soil_type} Soil)
                  </option>
                ))}
              </select>
              {errors.field_id && <p className="text-rose-600 text-xs mt-1">{errors.field_id.message}</p>}
            </div>

            {/* Step 2: Target Crop & Growth Stage */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  2. Target Crop Name
                </label>
                <input
                  type="text"
                  {...register('crop_name')}
                  placeholder="e.g. Corn, Maize, Rice"
                  className="block w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                />
                {errors.crop_name && <p className="text-rose-600 text-xs mt-1">{errors.crop_name.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  3. Seasonal Growth Stage
                </label>
                <select
                  {...register('growth_stage')}
                  className="block w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                >
                  <option value="Pre-Planting">Pre-Planting</option>
                  <option value="Vegetative">Vegetative</option>
                  <option value="Flowering">Flowering</option>
                  <option value="Fruiting">Fruiting</option>
                  <option value="Post-Harvest">Post-Harvest</option>
                </select>
                {errors.growth_stage && <p className="text-rose-600 text-xs mt-1">{errors.growth_stage.message}</p>}
              </div>
            </div>

            {/* Step 3: Optional Notes */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                4. Field Observations & Notes (Optional)
              </label>
              <textarea
                rows="4"
                {...register('user_notes')}
                placeholder="Include weather conditions, recent pest occurrences, fertilizations, or budget constraints (maximum 1000 characters)"
                className="block w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              />
              {errors.user_notes && <p className="text-rose-600 text-xs mt-1">{errors.user_notes.message}</p>}
            </div>

            {/* Submit Bar */}
            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 bg-primary-650 bg-primary-600 hover:bg-primary-700 disabled:bg-slate-300 text-white font-bold py-2.5 px-6 rounded-lg shadow-md transition-colors"
              >
                {isSubmitting ? (
                  <>
                    <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                    <span>Analyzing & Generating...</span>
                  </>
                ) : (
                  <>
                    <span>Generate Advisory</span>
                    <Sparkles className="w-4 h-4 text-green-200" />
                  </>
                )}
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
}
