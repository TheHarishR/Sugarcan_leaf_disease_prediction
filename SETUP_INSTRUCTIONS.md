# Setup Instructions for Sugarcane Health Predictor

## Quick Start Guide

### 1. Prerequisites Check
- Ensure you have Python 3.11+ installed
- Verify you have a modern web browser
- Check that you have your trained model files ready

### 2. File Placement

#### Required Model Files
Place these files in the `models/` directory:
```
models/
├── yolov8s_larva.pt              # Your trained YOLO larva detection model
├── yolov8s_seg_dead_heart.pt     # Your trained YOLO dead heart segmentation model
├── tabnet_larva.pkl              # Your trained TabNet larva prediction model
└── tabnet_dead_heart.pkl         # Your trained TabNet dead heart prediction model
```

#### Required Video Files
Place these files in `src/static/videos/`:
```
src/static/videos/
├── larva_vid.mp4                 # Reference video for larva identification
└── dh_vid.mp4                    # Reference video for dead heart disease
```

#### Question Reference Images
Add reference images for each question in:
```
src/static/images/questions/larva/
├── question_1.jpg
├── question_2.jpg
├── ...
└── question_39.jpg

src/static/images/questions/dead_heart/
├── question_1.jpg
├── question_2.jpg
├── ...
└── question_39.jpg
```

### 3. Model Integration

#### Update Model Paths (if needed)
Edit `src/routes/prediction.py` and update the model loading sections:

```python
# For YOLO models
def predict_yolo(image_filename, prediction_type):
    if prediction_type == 'larva':
        model = torch.load('models/yolov8s_larva.pt')  # Update path if needed
    else:
        model = torch.load('models/yolov8s_seg_dead_heart.pt')  # Update path if needed
    
    # Add your YOLO prediction logic here
    # ...

# For TabNet models
def predict_tabnet(answers, prediction_type):
    if prediction_type == 'larva':
        model = pickle.load(open('models/tabnet_larva.pkl', 'rb'))  # Update path if needed
    else:
        model = pickle.load(open('models/tabnet_dead_heart.pkl', 'rb'))  # Update path if needed
    
    # Add your TabNet prediction logic here
    # ...
```

#### Uncomment Model Loading Code
In `src/routes/prediction.py`, uncomment these lines:
```python
# import torch  # Uncomment this
# import pickle  # Uncomment this
```

### 4. Running the Application

#### Method 1: Direct Python Execution
```bash
cd sugarcane_prediction
source venv/bin/activate
python src/main.py
```

#### Method 2: Using Flask CLI
```bash
cd sugarcane_prediction
source venv/bin/activate
export FLASK_APP=src/main.py
export FLASK_ENV=development
flask run --host=0.0.0.0 --port=5000
```

### 5. Access the Application
Open your web browser and navigate to:
- Local access: `http://localhost:5000`
- Network access: `http://YOUR_IP_ADDRESS:5000`

## Detailed Configuration

### Environment Variables
You can set these environment variables for customization:
```bash
export FLASK_ENV=development          # or 'production'
export FLASK_DEBUG=True              # or False for production
export MAX_CONTENT_LENGTH=16777216   # 16MB file upload limit
```

### Database Configuration
The application uses SQLite by default. The database file is created automatically at:
```
src/database/app.db
```

### Static File Configuration
Static files are served from:
```
src/static/
├── index.html      # Main application
├── styles.css      # Styling
├── script.js       # JavaScript functionality
├── videos/         # Video files
├── images/         # Image assets
└── uploads/        # User uploaded images (created automatically)
```

## Testing Your Setup

### 1. Basic Functionality Test
1. Start the application
2. Navigate to `http://localhost:5000`
3. You should see the main selection page with two buttons
4. Click on either button to test navigation

### 2. Video Test
1. Select either "Larva" or "Dead Heart"
2. Check if the video loads properly
3. Test video controls (play, pause, volume)

### 3. Image Upload Test
1. Navigate to the image upload page
2. Test both "Take Photo" and "Upload File" options
3. Verify image preview functionality

### 4. Questions Test
1. Upload an image and proceed to questions
2. Verify all 39 questions load properly
3. Test Yes/No button functionality
4. Check progress bar updates

### 5. API Endpoints Test
Test the API endpoints directly:
```bash
# Test questions endpoint
curl http://localhost:5000/api/questions/larva

# Test image upload (with a test image)
curl -X POST -F "image=@test_image.jpg" -F "prediction_type=larva" http://localhost:5000/api/upload-image
```

## Troubleshooting

### Common Issues and Solutions

#### 1. "Module not found" errors
```bash
# Ensure virtual environment is activated
source venv/bin/activate

# Install missing dependencies
pip install -r requirements.txt
```

#### 2. Video files not loading
- Check file paths: `src/static/videos/larva_vid.mp4` and `src/static/videos/dh_vid.mp4`
- Ensure video files are in MP4 format
- Check file permissions

#### 3. Model loading errors
- Verify model files are in the correct format (.pt for YOLO, .pkl for TabNet)
- Check file paths in `src/routes/prediction.py`
- Ensure you have the required dependencies (torch, pickle)

#### 4. Camera not working
- Use HTTPS or localhost (required for camera access)
- Check browser permissions for camera access
- Test on different browsers

#### 5. Images not displaying
- Check image file paths and formats (JPG, PNG supported)
- Verify file permissions
- Ensure images are properly named (question_1.jpg, question_2.jpg, etc.)

#### 6. Port already in use
```bash
# Find and kill process using port 5000
lsof -ti:5000 | xargs kill -9

# Or use a different port
python src/main.py --port=5001
```

### Debug Mode
For debugging, check the Flask console output for error messages:
```bash
python src/main.py
# Watch for error messages in the console
```

### Browser Developer Tools
Use browser developer tools to check for:
- JavaScript errors in the console
- Network requests in the Network tab
- CSS issues in the Elements tab

## Performance Optimization

### For Production Deployment
1. Set `FLASK_ENV=production`
2. Set `debug=False` in `src/main.py`
3. Use a production WSGI server like Gunicorn:
   ```bash
   pip install gunicorn
   gunicorn -w 4 -b 0.0.0.0:5000 src.main:app
   ```

### Model Optimization
- Use model quantization for faster inference
- Implement model caching for repeated predictions
- Consider using GPU acceleration if available

### File Size Optimization
- Compress video files while maintaining quality
- Optimize image sizes for faster loading
- Use WebP format for images if browser support allows

## Security Considerations

### For Production
1. Change the secret key in `src/main.py`
2. Implement proper authentication if needed
3. Add rate limiting for API endpoints
4. Use HTTPS in production
5. Validate and sanitize all user inputs

### File Upload Security
- The application already includes file size limits (16MB)
- File type validation is implemented
- Secure filename handling is in place

## Backup and Maintenance

### Regular Backups
- Back up your model files regularly
- Save database backups if using user data
- Keep copies of custom configurations

### Updates
- Regularly update Python dependencies
- Monitor for security updates
- Test thoroughly after any updates

## Support and Documentation

### Additional Resources
- Flask documentation: https://flask.palletsprojects.com/
- YOLO documentation: https://docs.ultralytics.com/
- TabNet documentation: https://github.com/dreamquark-ai/tabnet

### Getting Help
If you encounter issues not covered in this guide:
1. Check the Flask console for error messages
2. Review browser developer tools for client-side errors
3. Verify all file paths and permissions
4. Test with minimal configurations first

---

**Important**: Remember to replace all placeholder model implementations with your actual trained models for full functionality.

