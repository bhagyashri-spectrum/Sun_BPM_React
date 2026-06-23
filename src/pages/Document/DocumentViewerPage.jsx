// src/Documents/DocumentViewerPage.jsx

import React from "react";
import "./DocumentViewerPage.css";

const DocumentViewerPage = ({ imageUrl, fileName }) => {
  const downloadFile = () => {
    if (imageUrl) {
      window.open(imageUrl, "_blank");
    }
  };

  return (
    <div className="document-viewer">
      {/* App Bar */}
      <div className="document-appbar">
        <h3 className="document-title">{fileName}</h3>

        <button
          className="download-btn"
          onClick={downloadFile}
          title="Download"
        >
          ⬇️
        </button>
      </div>

      {/* Image Viewer */}
      <div className="image-container">
        <img
          src={imageUrl}
          alt={fileName}
          className="document-image"
          onError={(e) => {
            e.target.style.display = "none";

            const errorDiv = document.createElement("div");
            errorDiv.innerText = "Unable to load image";
            errorDiv.className = "image-error";

            e.target.parentNode.appendChild(errorDiv);
          }}
        />
      </div>
    </div>
  );
};

export default DocumentViewerPage;