import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import api from '../lib/api.js';
import { CreateFieldSchema } from '../../../shared/validators.js';
import FieldCard from '../components/FieldCard.jsx';
import { Sprout, Plus, X, AlertCircle } from 'lucide-react';

export default function Fields() {
  const [modalOpen, setModalOpen] = useState(false);
  const [serverError, setServerError] = useState(null);
  const queryClient = useQueryClient();

  // Fetch fields
  const { data: fields = [], isLoading } = useQuery({
    queryKey: ['fields'],
    queryFn: async () => {
      const res = await api.get('/fields');
      return res.data;
    }
  });

  // Create Field mutation
  const createFieldMutation = useMutation({
    mutationFn: async (formData) => {
      const res = await api.post('/fields', formData);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fields'] });
      setModalOpen(false);
      resetForm();
    },
    onError: (err) => {
      console.error(err);
      setServerError(err.response?.data?.error || "Failed to create agricultural plot");
    }
  });

  // React Hook Form setup
  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(CreateFieldSchema),
    defaultValues: {
      name: '',
      size_acres: '',
      soil_type: 'Loam',
      ph_level: '',
      nitrogen_ppm: '',
      phosphorus_ppm: '',
      potassium_ppm: '',
      irrigation_type: 'Rainfed',
      latitude: '',
      longitude: ''
    }
  });

  const onSubmit = (data) => {
    setServerError(null);
    createFieldMutation.mutate(data);
  };

  return (
    <div className="space-y-6">
      
      {/* Header bar */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Agricultural Fields</h2>
          <p className="text-sm text-slate-500">Manage registered farm plots, soil nutrition, and irrigation systems</p>
        </div>
        <button
          onClick={() => {
            setServerError(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm py-2.5 px-4 rounded-lg shadow-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Plot</span>
        </button>
      </div>

      {/* Fields Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <span className="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent"></span>
        </div>
      ) : fields.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center max-w-xl mx-auto space-y-4 shadow-sm">
          <div className="p-4 bg-emerald-50 rounded-full text-emerald-600 w-fit mx-auto border border-emerald-100">
            <Sprout className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-700">No plots registered</h3>
          <p className="text-sm text-slate-500">
            To begin receiving AI crop advisories, you must first register at least one field plot with its size and soil parameters.
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs py-2 px-4 rounded-lg shadow-sm"
          >
            <Plus className="w-4.5 h-4.5" />
            <span>Register First Plot</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {fields.map((field) => (
            <FieldCard key={field.id} field={field} />
          ))}
        </div>
      )}

      {/* Creation Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col animate-slide-up">
            
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-800 tracking-tight flex items-center gap-2">
                <Sprout className="w-5 h-5 text-primary-600" />
                Register New Field Plot
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Error message */}
            {serverError && (
              <div className="mx-6 mt-4 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-lg text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{serverError}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="p-6 overflow-y-auto space-y-4 flex-1">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Plot Name</label>
                  <input
                    type="text"
                    {...register('name')}
                    placeholder="e.g. North Field"
                    className="block w-full px-3 py-2 text-sm bg-slate-50 border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                  />
                  {errors.name && <p className="text-rose-600 text-xs mt-1">{errors.name.message}</p>}
                </div>

                {/* Size */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Plot Size (Acres)</label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('size_acres')}
                    placeholder="e.g. 5.5"
                    className="block w-full px-3 py-2 text-sm bg-slate-50 border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                  />
                  {errors.size_acres && <p className="text-rose-600 text-xs mt-1">{errors.size_acres.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Soil Type */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Soil Class / Type</label>
                  <select
                    {...register('soil_type')}
                    className="block w-full px-3 py-2 text-sm bg-slate-50 border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                  >
                    <option value="Clay">Clay</option>
                    <option value="Sandy">Sandy</option>
                    <option value="Loam">Loam</option>
                    <option value="Silt">Silt</option>
                    <option value="Peat">Peat</option>
                    <option value="Chalky">Chalky</option>
                  </select>
                  {errors.soil_type && <p className="text-rose-600 text-xs mt-1">{errors.soil_type.message}</p>}
                </div>

                {/* Irrigation Type */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Irrigation Source</label>
                  <select
                    {...register('irrigation_type')}
                    className="block w-full px-3 py-2 text-sm bg-slate-50 border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                  >
                    <option value="Rainfed">Rainfed</option>
                    <option value="Canal Drip">Canal Drip</option>
                    <option value="Borewell">Borewell</option>
                    <option value="Sprinkler">Sprinkler</option>
                    <option value="Flood">Flood</option>
                  </select>
                  {errors.irrigation_type && <p className="text-rose-600 text-xs mt-1">{errors.irrigation_type.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                {/* pH */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Soil pH Level</label>
                  <input
                    type="number"
                    step="0.1"
                    {...register('ph_level')}
                    placeholder="3.0 - 10.0"
                    className="block w-full px-3 py-2 text-sm bg-slate-50 border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                  />
                  {errors.ph_level && <p className="text-rose-600 text-xs mt-1">{errors.ph_level.message}</p>}
                </div>

                {/* N */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Nitrogen (ppm)</label>
                  <input
                    type="number"
                    {...register('nitrogen_ppm')}
                    placeholder="ppm"
                    className="block w-full px-3 py-2 text-sm bg-slate-50 border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                  />
                  {errors.nitrogen_ppm && <p className="text-rose-600 text-xs mt-1">{errors.nitrogen_ppm.message}</p>}
                </div>

                {/* P */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Phosphorus (ppm)</label>
                  <input
                    type="number"
                    {...register('phosphorus_ppm')}
                    placeholder="ppm"
                    className="block w-full px-3 py-2 text-sm bg-slate-50 border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                  />
                  {errors.phosphorus_ppm && <p className="text-rose-600 text-xs mt-1">{errors.phosphorus_ppm.message}</p>}
                </div>

                {/* K */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Potassium (ppm)</label>
                  <input
                    type="number"
                    {...register('potassium_ppm')}
                    placeholder="ppm"
                    className="block w-full px-3 py-2 text-sm bg-slate-50 border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                  />
                  {errors.potassium_ppm && <p className="text-rose-600 text-xs mt-1">{errors.potassium_ppm.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                {/* Latitude */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Latitude (GPS)</label>
                  <input
                    type="number"
                    step="0.000001"
                    {...register('latitude')}
                    placeholder="-90 to 90"
                    className="block w-full px-3 py-2 text-sm bg-slate-50 border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                  />
                  {errors.latitude && <p className="text-rose-600 text-xs mt-1">{errors.latitude.message}</p>}
                </div>

                {/* Longitude */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Longitude (GPS)</label>
                  <input
                    type="number"
                    step="0.000001"
                    {...register('longitude')}
                    placeholder="-180 to 180"
                    className="block w-full px-3 py-2 text-sm bg-slate-50 border border-slate-350 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                  />
                  {errors.longitude && <p className="text-rose-600 text-xs mt-1">{errors.longitude.message}</p>}
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-150 bg-white hover:bg-slate-100 text-slate-700 font-semibold text-xs rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-primary-650 bg-primary-600 hover:bg-primary-700 disabled:bg-slate-300 text-white font-bold text-xs rounded-lg shadow-sm transition-colors"
                >
                  {isSubmitting ? "Saving..." : "Save Plot"}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
