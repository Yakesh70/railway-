# 🚂 Southern Railway AI Security System

## Overview
AI-Powered Person Detection & Enhancement System for Railway Security using YOLO (COCO-SSD) model.

## Features
- ✅ Real-time person detection with YOLO AI
- ✅ Video upload and processing
- ✅ Image enhancement and capture
- ✅ Audio alerts on detection
- ✅ Export reports (Excel & PDF)
- ✅ Live statistics dashboard
- ✅ Professional UI with Southern Railway branding

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```

### 3. Open Browser
Navigate to: `http://localhost:5173`

## How to Use

1. **Upload Video**: Click "Upload CCTV Video" and select a video file
2. **Wait for AI**: Wait for "YOLO AI Active" status
3. **Detect Person**: Click "Detect & Enhance Person" button
4. **View Results**: See detection with green border, beep sound, and captured photo
5. **Export Reports**: Use "Export Excel" or "Export PDF" buttons

## Project Structure

```
src/
├── components/
│   └── UltimateRailwayDemo.tsx    # Main UI component
├── hooks/
│   └── useRealYOLODetection.ts    # YOLO detection logic
├── utils/
│   └── exportReport.ts            # Export functionality
└── types/
    └── detection.ts               # TypeScript types
```

## Key Technologies

- **React + TypeScript**: Frontend framework
- **TensorFlow.js**: AI/ML library
- **COCO-SSD**: YOLO object detection model
- **Tailwind CSS**: Styling
- **Vite**: Build tool
- **XLSX**: Excel export

## Demo Features

### Detection System
- Real YOLO AI model (not simulation)
- 20+ object detection per frame
- 20% confidence threshold for better accuracy
- 1.5 second detection intervals

### Export System
- Excel reports with all detection data
- PDF reports with images and branding
- Professional formatting for railway use

### Statistics
- Total detections counter
- Average confidence percentage
- Last detection timestamp

## For Demo Presentation

1. Upload a video with clear people
2. Show real-time detection working
3. Demonstrate export functionality
4. Highlight professional UI and branding
5. Explain AI accuracy and data logging

## Build for Production

```bash
npm run build
```

## Environment Variables

Create `.env` file:
```
VITE_SUPABASE_PROJECT_ID="your-project-id"
VITE_SUPABASE_PUBLISHABLE_KEY="your-key"
VITE_SUPABASE_URL="your-url"
```

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Performance Notes

- Uses WebGL backend for TensorFlow.js
- Optimized for real-time detection
- Efficient memory management
- Responsive design

## Support

For issues or questions, contact the development team.

---

**© 2024 Southern Railway Security System - AI-Powered Surveillance**