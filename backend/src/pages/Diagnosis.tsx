import axios from 'axios';
import React, { useState } from 'react';

// Configure axios instance
const api = axios.create({
    baseURL: 'http://localhost:5008/api',
    headers: {
        'Content-Type': 'multipart/form-data',
    },
    maxBodyLength: Infinity, // Remove body length limit
    maxContentLength: Infinity, // Remove content length limit
});

const Diagnosis = () => {
    const [image, setImage] = useState<File | string | null>(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);

    const handleFileUpload = (file: File) => {
        setImage(file);
    };

    const handleCameraCapture = (dataUrl: string) => {
        setImage(dataUrl);
    };

    const handleMediaSelect = async () => {
        try {
            // Check if the Media Library API is available
            if (!('showOpenFilePicker' in window)) {
                alert('Media selection not supported in this browser');
                return;
            }

            // Open file picker
            const [fileHandle] = await window.showOpenFilePicker({
                types: [{
                    description: 'Images',
                    accept: {
                        'image/*': ['.png', '.jpg', '.jpeg', '.webp']
                    }
                }]
            });

            // Get the file
            const file = await fileHandle.getFile();
            setImage(file);
        } catch (error) {
            console.error('Media selection error:', error);
        }
    };

    const handleAnalyze = async () => {
        if (!image) return;

        setLoading(true);
        try {
            const formData = new FormData();
            
            if (typeof image === 'string') {
                // Handle base64 image from camera
                formData.append('imageUrl', image);
            } else {
                // Handle file upload
                formData.append('image', image);
            }

            const response = await api.post('/scan/analyze', formData);
            setResult(response.data);
        } catch (error) {
            console.error('Analysis error:', error);
        } finally {
            setLoading(false);
        }
    };

    const renderResult = (result) => {
        if (!result) return null;

        return (
            <div className="result-container">
                <h2>Analysis Result</h2>
                
                {/* Basic Information */}
                <div className="section">
                    <h3>Basic Information</h3>
                    <p><strong>Common Name:</strong> {result.commonName}</p>
                    <p><strong>Scientific Name:</strong> {result.scientificName}</p>
                    <p><strong>Family:</strong> {result.family}</p>
                    <p><strong>Description:</strong> {result.description}</p>
                </div>

                {/* Growth Requirements */}
                <div className="section">
                    <h3>Growth Requirements</h3>
                    {Object.entries(result.growthRequirements).map(([key, value]) => (
                        <p key={key}>
                            <strong>{key.charAt(0).toUpperCase() + key.slice(1)}:</strong> {value}
                        </p>
                    ))}
                </div>

                {/* Uses */}
                <div className="section">
                    <h3>Uses</h3>
                    {Object.entries(result.uses).map(([category, details]) => (
                        <div key={category}>
                            <h4>{category.replace(/_/g, ' ').toUpperCase()}</h4>
                            <p>{details}</p>
                        </div>
                    ))}
                </div>

                {/* Diseases */}
                <div className="section">
                    <h3>Diseases</h3>
                    {Object.entries(result.diseases).map(([disease, description]) => (
                        <div key={disease}>
                            <h4>{disease.replace(/_/g, ' ').toUpperCase()}</h4>
                            <p>{description}</p>
                        </div>
                    ))}
                </div>

                {/* Care Instructions */}
                <div className="section">
                    <h3>Care Instructions</h3>
                    {Object.entries(result.careInstructions).map(([task, instruction]) => (
                        <p key={task}>
                            <strong>{task.charAt(0).toUpperCase() + task.slice(1)}:</strong> {instruction}
                        </p>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div>
            <h1>Plant Diagnosis</h1>
            
            {/* File Upload */}
            <input
                type="file"
                accept="image/*"
                onChange={(e) => e.target.files && handleFileUpload(e.target.files[0])}
            />
            
            {/* Media Library Selection */}
            <button onClick={handleMediaSelect}>
                Choose from Media
            </button>
            
            {/* Camera Capture */}
            <button onClick={() => {
                const video = document.createElement('video');
                const canvas = document.createElement('canvas');
                const context = canvas.getContext('2d');
                
                navigator.mediaDevices.getUserMedia({ video: true })
                    .then((stream) => {
                        video.srcObject = stream;
                        video.play();
                        
                        video.onloadedmetadata = () => {
                            canvas.width = video.videoWidth;
                            canvas.height = video.videoHeight;
                            
                            setTimeout(() => {
                                context?.drawImage(video, 0, 0, canvas.width, canvas.height);
                                const dataUrl = canvas.toDataURL('image/jpeg');
                                handleCameraCapture(dataUrl);
                                stream.getTracks().forEach(track => track.stop());
                            }, 1000);
                        };
                    });
            }}>
                Capture from Camera
            </button>
            
            {/* Analyze Button */}
            <button onClick={handleAnalyze} disabled={loading}>
                {loading ? 'Analyzing...' : 'Analyze Plant'}
            </button>
            
            {/* Display Result */}
            {result && renderResult(result.result)}
        </div>
    );
};

export default Diagnosis; 