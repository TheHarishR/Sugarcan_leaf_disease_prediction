# Model Files Directory

This directory should contain your trained model files:

## YOLO Models (.pt files)
- `yolov8s_larva.pt` - YOLO model for larva detection (bounding box)
- `yolov8s_seg_dead_heart.pt` - YOLO segmentation model for dead heart detection (polygon)

## TabNet Models (.pkl files)
- `tabnet_larva.pkl` - TabNet model for larva prediction based on questionnaire
- `tabnet_dead_heart.pkl` - TabNet model for dead heart prediction based on questionnaire

## Instructions
1. Place your trained model files in this directory
2. Update the file paths in `src/routes/prediction.py` if needed
3. Uncomment the model loading code in the prediction functions

## Model Integration
The prediction system uses:
- 55% weight for YOLO predictions
- 45% weight for TabNet predictions
- Fusion of both results for final prediction

