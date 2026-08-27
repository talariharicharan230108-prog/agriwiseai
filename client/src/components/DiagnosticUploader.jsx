import React, { useState, useRef } from 'react';
import { Upload, Camera, Image, X } from 'lucide-react';

export default function DiagnosticUploader({ onFileSelected }) {
  const [dragActive, setDragActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file) => {
    if (!file.type.startsWith('image/')) {
      alert("Invalid file format. Please upload an image (PNG, JPG, JPEG).");
      return;
    }
    
    const preview = URL.createObjectURL(file);
    setPreviewUrl(preview);
    onFileSelected(file);
  };

  const handleClear = () => {
    setPreviewUrl(null);
    onFileSelected(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  };

  const triggerFileSelect = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const triggerCameraSelect = () => {
    if (cameraInputRef.current) cameraInputRef.current.click();
  };

  return (
    <div className="w-full">
      {previewUrl ? (
        <div className="relative rounded-xl border border-slate-200 overflow-hidden bg-slate-100 flex flex-col items-center justify-center p-4">
          <img 
            src={previewUrl} 
            alt="Crop leaf preview" 
            className="max-h-[350px] object-contain rounded-lg border border-slate-200 shadow-sm"
          />
          <button
            onClick={handleClear}
            className="absolute top-6 right-6 p-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-full shadow-md transition-colors"
            title="Remove image"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="mt-3 text-xs text-slate-500 flex items-center gap-1.5">
            <Image className="w-3.5 h-3.5" />
            <span>Crop Leaf Photo Selected</span>
          </div>
        </div>
      ) : (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-8 md:p-12 transition-colors ${
            dragActive ? 'border-primary-500 bg-primary-50/50' : 'border-slate-350 border-slate-350 border-slate-300 hover:border-primary-400 bg-white'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleChange}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleChange}
          />

          <div className="p-4 bg-primary-50 rounded-full text-primary-600 mb-4 border border-primary-100">
            <Upload className="w-8 h-8" />
          </div>

          <h3 className="text-sm font-bold text-slate-700 mb-1">Drag and drop your crop photo</h3>
          <p className="text-xs text-slate-500 mb-6 text-center max-w-sm">
            Supports PNG, JPEG, JPG up to 5MB. Clear close-up shots of plant leaves or stems work best.
          </p>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={triggerFileSelect}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg transition-colors border border-slate-300"
            >
              <Image className="w-4 h-4" />
              <span>Browse File</span>
            </button>
            <button
              type="button"
              onClick={triggerCameraSelect}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-650 bg-primary-600 hover:bg-primary-700 text-white font-semibold text-xs rounded-lg shadow-sm transition-colors"
            >
              <Camera className="w-4 h-4" />
              <span>Take Photo</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
