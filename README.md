# Sugarcane Health Predictor

A responsive, modern web application for predicting sugarcane diseases and pests using AI-powered image analysis and questionnaire-based diagnosis.

## Features

- **Dual Prediction System**: Early Shoot Borer - Larva detection and Dead Heart disease identification
- **Multi-Modal Analysis**: Combines YOLO computer vision models with TabNet questionnaire analysis
- **Live Camera Support**: Capture images directly from device camera or upload from gallery
- **Interactive Questionnaire**: 39 weighted questions for each prediction type
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Modern UI/UX**: Clean, farmer-friendly interface with smooth animations and transitions
- **Real-time Results**: Fused prediction results with confidence scores and detailed breakdowns

## Technology Stack

- **Backend**: Flask (Python)
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Styling**: Custom CSS with modern design principles
- **Icons**: Font Awesome 6
- **Fonts**: Inter (Google Fonts)
- **Computer Vision**: OpenCV, YOLO (placeholder integration)
- **Machine Learning**: TabNet (placeholder integration)

## Project Structure

```
sugarcane_prediction/
├── src/
│   ├── main.py                 # Flask application entry point
│   ├── routes/
│   │   └── prediction.py       # API routes for prediction functionality
│   ├── models/
│   │   └── user.py            # Database models (template)
│   ├── static/
│   │   ├── index.html         # Main application HTML
│   │   ├── styles.css         # Comprehensive CSS styling
│   │   ├── script.js          # JavaScript functionality
│   │   ├── videos/            # Video files directory
│   │   ├── images/
│   │   │   └── questions/     # Question reference images
│   │   │       ├── larva/     # Larva question images (1-39)
│   │   │       └── dead_heart/ # Dead heart question images (1-39)
│   │   └── uploads/           # User uploaded images
│   └── database/
│       └── app.db             # SQLite database
├── models/                    # AI model files directory
│   ├── README.md             # Model integration instructions
│   ├── yolov8s_larva.pt      # YOLO larva detection model (placeholder)
│   ├── yolov8s_seg_dead_heart.pt # YOLO dead heart segmentation model (placeholder)
│   ├── tabnet_larva.pkl      # TabNet larva prediction model (placeholder)
│   └── tabnet_dead_heart.pkl # TabNet dead heart prediction model (placeholder)
├── venv/                     # Python virtual environment
├── requirements.txt          # Python dependencies
└── README.md                # This documentation
```

## Installation & Setup

### Prerequisites
- Python 3.11 or higher
- Modern web browser with camera support (for live capture)

### Local Development Setup

1. **Clone/Extract the project**:
   ```bash
   cd sugarcane_prediction
   ```

2. **Activate virtual environment**:
   ```bash
   source venv/bin/activate
   ```

3. **Install dependencies** (already installed):
   ```bash
   pip install -r requirements.txt
   ```

4. **Add your model files**:
   - Place your trained YOLO models (.pt files) in the `models/` directory
   - Place your trained TabNet models (.pkl files) in the `models/` directory
   - Update file paths in `src/routes/prediction.py` if needed

5. **Add media files**:
   - Place `larva_vid.mp4` in `src/static/videos/`
   - Place `dh_vid.mp4` in `src/static/videos/`
   - Add question reference images in respective directories:
     - `src/static/images/questions/larva/question_1.jpg` to `question_39.jpg`
     - `src/static/images/questions/dead_heart/question_1.jpg` to `question_39.jpg`

6. **Run the application**:
   ```bash
   python src/main.py
   ```

7. **Access the application**:
   Open your browser and navigate to `http://localhost:5000`

## Application Workflow

### Page 1: Selection
- Choose between "Early Shoot Borer - Larva" or "Early Shoot Borer - Dead Heart"
- Modern card-based selection interface

### Page 2: Reference Video
- Displays relevant educational video based on selection
- Video player with controls for better understanding
- Proceed button to continue to image upload

### Page 3: Image Upload
- Two options: Live camera capture or file upload
- Real-time camera preview with capture functionality
- Image preview before proceeding to questions

### Page 4: Diagnostic Questions
- 39 weighted questions specific to selected prediction type
- Progress bar showing completion status
- Reference images for each question
- Simple Yes/No button interface
- Keyboard shortcuts (Y/N) for faster input

### Page 5: Results
- **Fused Prediction**: Combined result (55% YOLO + 45% TabNet)
- **YOLO Analysis**: Computer vision results with annotated image
- **TabNet Analysis**: Questionnaire-based prediction
- Confidence scores for all predictions
- Color-coded results (green = healthy, red = disease/pest detected)

## API Endpoints

### GET `/api/questions/<prediction_type>`
Returns the list of questions for the specified prediction type (larva or dead_heart).

### POST `/api/upload-image`
Handles image upload from camera or file input.
- **Parameters**: `image` (file), `prediction_type` (string)
- **Returns**: Upload confirmation and filename

### POST `/api/predict`
Main prediction endpoint that processes image and questionnaire data.
- **Parameters**: `prediction_type`, `answers`, `image_filename`
- **Returns**: Fused prediction results with YOLO and TabNet breakdowns

## Model Integration

### YOLO Models
- **Larva Detection**: `yolov8s_larva.pt` - Bounding box detection
- **Dead Heart Segmentation**: `yolov8s_seg_dead_heart.pt` - Polygon segmentation

### TabNet Models
- **Larva Prediction**: `tabnet_larva.pkl` - Based on 39 questionnaire responses
- **Dead Heart Prediction**: `tabnet_dead_heart.pkl` - Based on 39 questionnaire responses

### Prediction Fusion
- YOLO weight: 55%
- TabNet weight: 45%
- Final confidence = (YOLO_confidence × 0.55) + (TabNet_confidence × 0.45)

## Design Features

### Responsive Design
- Mobile-first approach with breakpoints at 768px and 480px
- Touch-friendly interface with appropriate button sizes
- Optimized layouts for different screen orientations

### Modern UI/UX
- Gradient backgrounds with glassmorphism effects
- Smooth animations and transitions
- Hover effects and micro-interactions
- Professional color scheme suitable for agricultural context

### Accessibility
- High contrast ratios for text readability
- Large, clear buttons for elderly users
- Keyboard navigation support
- Screen reader friendly structure

### Performance
- Optimized CSS with efficient selectors
- Lazy loading for images
- Minimal JavaScript for fast loading
- Compressed assets and efficient caching

## Customization

### Adding New Questions
1. Update the question arrays in `src/routes/prediction.py`
2. Add corresponding reference images in the appropriate directories
3. Update the progress calculation in `script.js`

### Modifying Prediction Logic
1. Update the model loading code in `src/routes/prediction.py`
2. Modify the fusion weights if needed
3. Adjust confidence thresholds as required

### Styling Changes
1. Modify CSS variables in `styles.css` for color scheme changes
2. Update breakpoints for different responsive behavior
3. Customize animations and transitions as needed

## Browser Compatibility

- **Chrome**: 90+ (recommended)
- **Firefox**: 88+
- **Safari**: 14+
- **Edge**: 90+
- **Mobile browsers**: iOS Safari 14+, Chrome Mobile 90+

## Security Considerations

- File upload validation and size limits (16MB max)
- Secure filename handling with werkzeug
- CORS configuration for API endpoints
- Input sanitization for all user data

## Performance Optimization

- Efficient image processing with OpenCV
- Optimized model loading and caching
- Compressed static assets
- Minimal DOM manipulation for smooth interactions

## Troubleshooting

### Common Issues

1. **Camera not working**: Ensure HTTPS or localhost, check browser permissions
2. **Models not loading**: Verify file paths and model file formats
3. **Slow predictions**: Check model file sizes and server resources
4. **Responsive issues**: Test on actual devices, not just browser dev tools

### Debug Mode
The application runs in debug mode by default for development. Disable for production deployment.

## Future Enhancements

- Real-time prediction streaming
- Batch image processing
- Historical prediction tracking
- Multi-language support
- Advanced analytics dashboard
- Mobile app development

## Support

For technical support or questions about the application, refer to the model integration documentation in the `models/` directory or contact the development team.

---

**Note**: This application includes placeholder implementations for YOLO and TabNet models. Replace the placeholder code with your actual trained models for full functionality.

#   S u g a r c a n _ l e a f _ d i s e a s e _ p r e d i c t i o n  
 