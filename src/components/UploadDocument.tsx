import React, { useState, useRef } from 'react';
import { Upload, FileText, X, Image, CheckCircle } from 'lucide-react';

interface UploadDocumentProps {
  onUpload: (files: File[]) => void;
}

export default function UploadDocument({ onUpload }: UploadDocumentProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = Array.from(e.dataTransfer.files).filter(file =>
      file.type.startsWith('image/')
    );

    if (files.length > 0) {
      addFiles(files);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      addFiles(files);
    }
  };

  const addFiles = (files: File[]) => {
    setSelectedFiles(prev => [...prev, ...files]);
    const urls = files.map(file => URL.createObjectURL(file));
    setPreviewUrls(prev => [...prev, ...urls]);
  };

  const removeFile = (index: number) => {
    URL.revokeObjectURL(previewUrls[index]);
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    setPreviewUrls(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = () => {
    if (selectedFiles.length > 0) {
      setIsUploading(true);
      setUploadProgress(0);

      // Simulate upload progress
      const totalFiles = selectedFiles.length;
      let currentFile = 0;

      const progressInterval = setInterval(() => {
        currentFile++;
        const progress = (currentFile / totalFiles) * 100;
        setUploadProgress(progress);

        if (currentFile >= totalFiles) {
          clearInterval(progressInterval);
          setTimeout(() => {
            onUpload(selectedFiles);
            setSelectedFiles([]);
            previewUrls.forEach(url => URL.revokeObjectURL(url));
            setPreviewUrls([]);
            setIsUploading(false);
            setUploadProgress(0);
          }, 500);
        }
      }, 800);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-gray-900 mb-4">Upload giấy tờ tùy thân</h2>
        <p className="text-gray-600 mb-6">
          Hỗ trợ định dạng: JPG, PNG, JPEG. Kích thước tối đa: 10MB. Có thể upload cả 2 mặt của GTTT
        </p>

        {/* Upload Area */}
        <div
          className={`relative border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
            dragActive
              ? 'border-red-600 bg-red-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={handleChange}
            className="hidden"
          />

          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-700 mb-2">
            Kéo và thả file vào đây hoặc
          </p>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            disabled={isUploading}
          >
            Chọn file
          </button>
        </div>

        {/* Preview Selected Files */}
        {selectedFiles.length > 0 && (
          <div className="mt-6">
            <h3 className="text-gray-900 mb-4">
              File đã chọn ({selectedFiles.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {selectedFiles.map((file, index) => (
                <div
                  key={index}
                  className="relative bg-gray-50 rounded-lg p-4 border border-gray-200"
                >
                  {!isUploading && (
                    <button
                      onClick={() => removeFile(index)}
                      className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  
                  <div className="aspect-video bg-gray-200 rounded mb-3 overflow-hidden">
                    <img
                      src={previewUrls[index]}
                      alt={file.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <div className="flex items-start gap-2">
                    <FileText className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-900 truncate">{file.name}</p>
                      <p className="text-gray-500">
                        {(file.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Upload Progress Bar */}
            {isUploading && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-700">Đang upload...</span>
                  <span className="text-gray-700">{Math.round(uploadProgress)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-red-600 h-full transition-all duration-300 ease-out flex items-center justify-end pr-2"
                    style={{ width: `${uploadProgress}%` }}
                  >
                    {uploadProgress === 100 && (
                      <CheckCircle className="w-4 h-4 text-white" />
                    )}
                  </div>
                </div>
                <p className="text-gray-600 mt-2">
                  Đang upload {Math.ceil((uploadProgress / 100) * selectedFiles.length)} / {selectedFiles.length} file
                </p>
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={isUploading}
              className={`w-full py-3 rounded-lg transition-colors ${
                isUploading
                  ? 'bg-gray-400 text-white cursor-not-allowed'
                  : 'bg-red-600 text-white hover:bg-red-700'
              }`}
            >
              {isUploading
                ? 'Đang upload...'
                : `Upload và xử lý OCR (${selectedFiles.length} file)`}
            </button>
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
        <h3 className="text-blue-900 mb-3">Hướng dẫn upload</h3>
        <ul className="space-y-2 text-blue-800">
          <li className="flex items-start gap-2">
            <span className="text-blue-600 mt-1">•</span>
            <span>Chụp ảnh rõ nét, đầy đủ 4 góc của giấy tờ</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 mt-1">•</span>
            <span>Đảm bảo ánh sáng đủ, không bị mờ hoặc chói</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 mt-1">•</span>
            <span>Hỗ trợ CMND 9 số, CMND 12 số và Căn cước công dân gắn chip</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 mt-1">•</span>
            <span>Có thể upload nhiều file cùng lúc, bao gồm cả 2 mặt của GTTT</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 mt-1">•</span>
            <span>Đặt tên file theo quy tắc: [Tên]_matruoc.jpg và [Tên]_matsau.jpg để hệ thống tự động ghép đôi</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
