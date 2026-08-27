import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Droplets, FlaskConical, Scale, ArrowRight, ScanLine } from 'lucide-react';

export default function FieldCard({ field }) {
  const {
    id,
    name,
    size_acres,
    soil_type,
    ph_level,
    nitrogen_ppm,
    phosphorus_ppm,
    potassium_ppm,
    irrigation_type,
    latitude,
    longitude
  } = field;

  // Helper to determine NPK colors
  const getNPKLevel = (val) => {
    if (val === null || val === undefined) return { label: 'N/A', percent: 0, color: 'bg-slate-200' };
    if (val < 20) return { label: 'Low', percent: 30, color: 'bg-rose-500' };
    if (val <= 60) return { label: 'Medium', percent: 65, color: 'bg-amber-500' };
    return { label: 'Optimal', percent: 100, color: 'bg-emerald-500' };
  };

  const nInfo = getNPKLevel(nitrogen_ppm);
  const pInfo = getNPKLevel(phosphorus_ppm);
  const kInfo = getNPKLevel(potassium_ppm);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow duration-200">
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-800 tracking-tight">{name}</h3>
            <p className="text-sm text-slate-500">{size_acres} Acres • {soil_type} Soil</p>
          </div>
          <span className="text-xs font-semibold bg-primary-50 text-primary-700 px-2.5 py-1 rounded-full border border-primary-100 flex items-center gap-1">
            <Droplets className="w-3 h-3" />
            {irrigation_type}
          </span>
        </div>

        {/* Coordinates / Map link */}
        {(latitude && longitude) ? (
          <div className="flex items-center gap-1 text-xs text-slate-400 mb-6">
            <MapPin className="w-3.5 h-3.5" />
            <span>Lat: {latitude.toFixed(4)}, Lng: {longitude.toFixed(4)}</span>
          </div>
        ) : (
          <div className="flex items-center gap-1 text-xs text-slate-400 mb-6">
            <MapPin className="w-3.5 h-3.5" />
            <span>No GPS coordinates registered</span>
          </div>
        )}

        {/* pH gauge */}
        <div className="mb-6 p-3 bg-slate-50 rounded-lg border border-slate-100">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
              <Scale className="w-3.5 h-3.5 text-slate-400" />
              Soil pH Level
            </span>
            <span className="text-sm font-bold text-slate-700">{ph_level !== null ? ph_level.toFixed(1) : 'Unmeasured'}</span>
          </div>
          {ph_level !== null && (
            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden flex">
              {/* Render a color range corresponding to pH scale */}
              <div 
                style={{ width: `${(ph_level / 14) * 100}%` }}
                className={`h-full ${
                  ph_level < 6.0 
                    ? 'bg-rose-400' 
                    : ph_level <= 7.2 
                    ? 'bg-emerald-500' 
                    : 'bg-purple-500'
                }`}
              ></div>
            </div>
          )}
          <div className="flex justify-between text-[10px] text-slate-400 mt-1">
            <span>Acidic (3.0)</span>
            <span>Neutral (7.0)</span>
            <span>Alkaline (10.0)</span>
          </div>
        </div>

        {/* NPK levels */}
        <div className="space-y-3 mb-6">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">NPK Levels (ppm)</h4>
          
          {/* Nitrogen */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-semibold text-slate-600">Nitrogen (N)</span>
              <span className="text-slate-500">{nitrogen_ppm !== null ? `${nitrogen_ppm} ppm` : 'N/A'} ({nInfo.label})</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${nInfo.color}`} style={{ width: `${nInfo.percent}%` }}></div>
            </div>
          </div>

          {/* Phosphorus */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-semibold text-slate-600">Phosphorus (P)</span>
              <span className="text-slate-500">{phosphorus_ppm !== null ? `${phosphorus_ppm} ppm` : 'N/A'} ({pInfo.label})</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${pInfo.color}`} style={{ width: `${pInfo.percent}%` }}></div>
            </div>
          </div>

          {/* Potassium */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-semibold text-slate-600">Potassium (K)</span>
              <span className="text-slate-500">{potassium_ppm !== null ? `${potassium_ppm} ppm` : 'N/A'} ({kInfo.label})</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${kInfo.color}`} style={{ width: `${kInfo.percent}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex gap-2">
        <Link
          to={`/advisory/new?field_id=${id}`}
          className="flex-1 inline-flex justify-center items-center gap-1.5 bg-primary-600 hover:bg-primary-700 text-white font-semibold text-xs py-2 px-3 rounded-lg shadow-sm transition-colors"
        >
          <span>Get Advisory</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <Link
          to={`/diagnose?field_id=${id}`}
          className="inline-flex items-center gap-1 border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-xs py-2 px-3 rounded-lg transition-colors"
          title="Scan crop for diseases"
        >
          <ScanLine className="w-3.5 h-3.5" />
          <span>Scan Crop</span>
        </Link>
      </div>
    </div>
  );
}
