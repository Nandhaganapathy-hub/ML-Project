import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, Image, Loader2, AlertCircle } from "lucide-react";
import "./UploadSection.css";

export default function UploadSection({ onResult, isLoading, setIsLoading }) {
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileName, setFileName] = useState("");

  const onDrop = useCallback((acceptedFiles) => {
      if (acceptedFiles.length === 0) return;

      const file = acceptedFiles[0];
      setFileName(file.name);
      setSelectedFile(file);
      setError(null);

      // Create preview
      const reader = new FileReader();
      reader.onload = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    },
    []
  );

  const handleCheckResult = async () => {
    if (!selectedFile) return;
    
    // Upload
    setIsLoading(true);
    try {
      const { uploadImage } = await import("../../services/api.js");
      const result = await uploadImage(selectedFile);
      
      if (!result.subjects || result.subjects.length === 0) {
        setError("OCR could not read any subjects from this image. Please add them manually below.");
      }
      
      onResult(result);
    } catch (err) {
      console.error("Upload failed:", err);
      const message =
        err.response?.data?.error ||
        "Failed to process image. Make sure the Flask backend is running on port 5000.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".bmp", ".tiff", ".webp"],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
    disabled: isLoading,
  });

  return (
    <div className="upload-section animate-fade-in-up">
      <div className="upload-header">
        <h2>
          <Image size={22} />
          Upload Result Sheet
        </h2>
        <p>Upload your Anna University semester result image to extract grades automatically</p>
      </div>

      <div
        {...getRootProps()}
        className={`dropzone ${isDragActive ? "dropzone-active" : ""} ${isLoading ? "dropzone-loading" : ""} ${preview ? "dropzone-has-preview" : ""}`}
        id="dropzone"
      >
        <input {...getInputProps()} id="file-input" />

        {isLoading ? (
          <div className="dropzone-content">
            <Loader2 size={48} className="spinner" />
            <p className="dropzone-title">Processing with OCR...</p>
            <p className="dropzone-subtitle">Extracting subjects, credits &amp; grades</p>
          </div>
        ) : preview ? (
          <div className="dropzone-content dropzone-preview">
            <img src={preview} alt="Result preview" className="preview-image" />
            <div className="preview-info">
              <p className="dropzone-title">{fileName}</p>
              <p className="dropzone-subtitle">Click or drag to replace</p>
              {!isLoading && (
                <button 
                  className="btn btn-primary" 
                  onClick={(e) => {
                    e.stopPropagation(); // Prevent dropzone from opening file dialog again
                    handleCheckResult();
                  }}
                  style={{ marginTop: '15px' }}
                >
                  <Upload size={16} style={{marginRight: '8px', verticalAlign: 'middle'}}/>
                  Check Result
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="dropzone-content">
            <div className="dropzone-icon">
              <Upload size={32} />
            </div>
            <p className="dropzone-title">
              {isDragActive ? "Drop your image here!" : "Drag & drop your result image"}
            </p>
            <p className="dropzone-subtitle">
              or <span className="dropzone-link">browse files</span>
            </p>
            <p className="dropzone-hint">Supports PNG, JPG, BMP, TIFF • Max 10MB</p>
          </div>
        )}
      </div>

      {error && (
        <div className="upload-error animate-fade-in">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
