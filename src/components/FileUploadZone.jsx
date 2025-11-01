
// ========================================
// components/FileUploadZone.jsx - ZONE UPLOAD RÉELLE
// ========================================
import React, { useState, useRef } from 'react';
import PropTypes from 'prop-types';
import { Upload, X, Check, AlertCircle, Music, Image as ImageIcon, Box } from 'lucide-react';
import fileUploader from '../utils/fileUploader';

const FileUploadZone = ({ type, artifactId, onUploadComplete }) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const getIcon = () => {
    switch (type) {
      case 'audio':
        return <Music size={48} className="text-green-600" />;
      case 'image':
        return <ImageIcon size={48} className="text-blue-600" />;
      case 'model':
        return <Box size={48} className="text-purple-600" />;
      default:
        return <Upload size={48} className="text-gray-600" />;
    }
  };

  const getAccept = () => {
    switch (type) {
      case 'audio':
        return 'audio/mp3,audio/mpeg,audio/wav,audio/ogg';
      case 'image':
        return 'image/jpeg,image/jpg,image/png,image/webp';
      case 'model':
        return '.glb,.gltf';
      default:
        return '*/*';
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (file) => {
    setError(null);
    setUploading(true);

    try {
      let uploadData;
      if (type === 'audio') {
        uploadData = await fileUploader.uploadAudioFile(file, artifactId);
      } else if (type === 'image') {
        uploadData = await fileUploader.uploadImageFile(file, artifactId);
      } else if (type === 'model') {
        uploadData = await fileUploader.uploadModelFile(file, artifactId);
      }

      setUploadedFile(uploadData);
      setUploading(false);

      if (onUploadComplete) {
        onUploadComplete(uploadData);
      }
    } catch (err) {
      setError(err.message);
      setUploading(false);
    }
  };

  const handleRemove = () => {
    setUploadedFile(null);
    setError(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className="w-full">
      {!uploadedFile ? (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
            dragActive
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept={getAccept()}
            onChange={handleChange}
            className="hidden"
          />

          {uploading ? (
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-gray-600 font-semibold">Upload en cours...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              {getIcon()}
              <p className="mt-4 text-lg font-semibold text-gray-700">
                Glissez-déposez votre fichier {type}
              </p>
              <p className="text-sm text-gray-500 mt-2">
                ou cliquez pour parcourir
              </p>
              <p className="text-xs text-gray-400 mt-2">
                Max 50MB • {getAccept().split(',').join(', ')}
              </p>
            </div>
          )}

          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
              <AlertCircle size={20} />
              <span className="text-sm">{error}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Check size={24} className="text-green-600" />
              <div>
                <p className="font-semibold text-green-900">{uploadedFile.name}</p>
                <p className="text-sm text-green-700">
                  {(uploadedFile.file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
            <button
              onClick={handleRemove}
              className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition"
            >
              <X size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

FileUploadZone.propTypes = {
  type: PropTypes.oneOf(['audio', 'image', 'model']).isRequired,
  artifactId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onUploadComplete: PropTypes.func
};

export default FileUploadZone;