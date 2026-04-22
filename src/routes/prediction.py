import os
import json
import base64
from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
import cv2
import numpy as np
# import torch  # Uncomment when you add YOLO models
# import pickle  # Uncomment when you add TabNet models

prediction_bp = Blueprint('prediction', __name__)

# Questions data
DEAD_HEART_QUESTIONS = [
    "Can you easily pull out the central shoot by hand?",
    "Does the pulled shoot have a strong foul smell like rotten material?",
    "When you cut the dead shoot, can you see insect waste (frass) inside?",
    "When splitting the shoot, can you see tunnels or bore damage inside?",
    "Do you find small round holes near the base of the central shoot?",
    "Have you found the Early Shoot Borer larvae inside affected shoots?",
    "Has the central shoot turned light brown or straw color?",
    "Is the inner part of the dead shoot hollow or missing tissue?",
    "Is the damage most common in young plants, especially under 4 months old?",
    "Do these signs mostly appear before 90 days after planting?",
    "Is the central shoot dry and looks like in this picture?",
    "Is the base of the dead shoot soft or rotting?",
    "Are the leaves near the central shoot dry or yellowing early?",
    "Is the central part of affected shoots dark brown and mushy?",
    "Do affected shoots break easily when bent?",
    "Is the damage worse in hot sunny areas or summer season?",
    "Are bore holes located just above the ground level on the stem?",
    "Green leaves are only at the base while the center is dry and dead?",
    "Are many plants along a row showing the same dead heart symptoms?",
    "Are ratoon (re-grown) crops also showing dead heart symptoms?",
    "Is the shoot base wet and smelling bad when you pull it out?",
    "After pulling the dead shoot, is there an empty gap where it was?",
    "Do clumps of dead heart-affected shoots have fewer tillers than healthy clumps?",
    "Has the dead heart damage spread rapidly in the last week?",
    "Is there sawdust-like powder at the base of affected shoots?",
    "Are the lower leaves around affected shoots still green?",
    "Do you find more dead hearts near the field edges?",
    "Do you find more dead hearts near the field edges?",
    "When split, is there no green tissue inside the dead shoot?",
    "Is the top of the affected shoot loose if shaken slightly?",
    "Is the soil near affected plants dry or cracked?",
    "Is there trash or weeds present near affected plants?",
    "Are healthy shoots green and fuller inside?",
    "Do these symptoms mostly appear within 30 to 60 days after planting?",
    "Are affected shoots shorter compared to nearby healthy plants?",
    "Can you see multiple small round holes rather than a single large one?",
    "Is the dead shoot lighter than a healthy one when weighed?",
    "Is the smell from affected shoots strong and unpleasant?",
    "Are new leaves missing or failing to grow from the top where the shoot died?"
]

LARVA_QUESTIONS = [
    "Does the larva body have five dark violet stripes running lengthwise?",
    "Is the larva's head dark brown or black?",
    "When you split the stem, is there a live larva inside?",
    "Is the larva dirty white or light grey in color?",
    "Do you see a caterpillar like this inside the shoot? (show image)",
    "Is the larva's body surface smooth, without hairs?",
    "Does the larva feed on the soft inner tissue of the shoot?",
    "Is the larva always found inside the shoot, never outside the cane stem?",
    "Is the larva length about the size of a matchstick when mature? (~2 cm)",
    "Can you find the larva near a small hole at the base of the shoot?",
    "Are there powdery insect waste (frass) near the larva's entry hole?",
    "Around the larva, do you see both fresh green and chewed brown tissues?",
    "When you split the affected shoot, do you see fresh feeding marks near the larva?",
    "Does each body segment have small dark spots?",
    "Does the larva curl up when touched?",
    "Is the mature larva longer than 2 cm?",
    "Do larvae typically burrow upwards inside the shoot?",
    "Are larvae more common in warmer weather?",
    "Is the mature larva thicker than a pencil lead?",
    "Is there wet frass inside the shoot around the larva?",
    "Are entry holes smooth and round?",
    "Do the stripes on the larva run continuously from head to tail?",
    "Does the larva have prolegs (false legs) on its middle body segments?",
    "Is the larva soft-bodied and flexible?",
    "Is the larva usually hiding near the shoot base?",
    "Are larvae found in both plant and ratoon sugarcane crops?",
    "Do larvae avoid bright sunlight and stay hidden?",
    "Have you seen similar larvae in this field before?",
    "Do some shoots only have larval skins (molted skins) left inside?",
    "Are very young larvae very small, like a grain of rice?",
    "When you poke inside the tunnel, does the larva move deeper inside?",
    "Does the larva move quickly when disturbed?",
    "Is there an exit hole near the base blocked with frass (powder)?",
    "Is the head of young larvae shiny compared to the body?",
    "Is the larva moving inside the stem?",
    "Do you see more than one larva inside the same shoot?",
    "Can you find larva without splitting the stem, just near the entry hole?",
    "Is only one type of caterpillar usually found causing damage, not many types?",
    "In shoots with many larvae, do they all look similar in size and color?"
]

@prediction_bp.route('/questions/<prediction_type>')
def get_questions(prediction_type):
    """Get questions based on prediction type (larva or dead_heart)"""
    if prediction_type == 'larva':
        questions = LARVA_QUESTIONS
    elif prediction_type == 'dead_heart':
        questions = DEAD_HEART_QUESTIONS
    else:
        return jsonify({'error': 'Invalid prediction type'}), 400
    
    return jsonify({
        'questions': questions,
        'total': len(questions)
    })

@prediction_bp.route('/upload-image', methods=['POST'])
def upload_image():
    """Handle image upload from camera or file"""
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400
        
        file = request.files['image']
        prediction_type = request.form.get('prediction_type', 'larva')
        
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Save uploaded file
        filename = secure_filename(file.filename)
        upload_path = os.path.join(current_app.static_folder, 'uploads', filename)
        file.save(upload_path)
        
        return jsonify({
            'message': 'Image uploaded successfully',
            'filename': filename,
            'prediction_type': prediction_type
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@prediction_bp.route('/predict', methods=['POST'])
def predict():
    """Main prediction endpoint that combines YOLO and TabNet predictions"""
    try:
        data = request.get_json()
        prediction_type = data.get('prediction_type')
        answers = data.get('answers', [])
        image_filename = data.get('image_filename')
        
        if not prediction_type or not image_filename:
            return jsonify({'error': 'Missing required data'}), 400
        
        # Placeholder for YOLO prediction
        yolo_confidence, yolo_result = predict_yolo(image_filename, prediction_type)
        
        # Placeholder for TabNet prediction
        tabnet_confidence, tabnet_result = predict_tabnet(answers, prediction_type)
        
        # Fuse predictions (55% YOLO, 45% TabNet)
        fused_confidence = (yolo_confidence * 0.55) + (tabnet_confidence * 0.45)
        fused_result = "Positive" if fused_confidence > 0.5 else "Negative"
        
        return jsonify({
            'fused_result': {
                'prediction': fused_result,
                'confidence': round(fused_confidence * 100, 2),
                'weightage': 'YOLO: 55%, TabNet: 45%'
            },
            'yolo_result': {
                'prediction': yolo_result,
                'confidence': round(yolo_confidence * 100, 2),
                'image_path': f'/static/uploads/{image_filename}'
            },
            'tabnet_result': {
                'prediction': tabnet_result,
                'confidence': round(tabnet_confidence * 100, 2)
            }
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def predict_yolo(image_filename, prediction_type):
    """Placeholder for YOLO prediction"""
    # TODO: Load and use actual YOLO models
    # if prediction_type == 'larva':
    #     model = torch.load('models/yolov8s_larva.pt')
    # else:
    #     model = torch.load('models/yolov8s_seg_dead_heart.pt')
    
    # Placeholder prediction
    confidence = np.random.uniform(0.6, 0.9)
    result = "Positive" if confidence > 0.7 else "Negative"
    
    return confidence, result

def predict_tabnet(answers, prediction_type):
    """Placeholder for TabNet prediction"""
    # TODO: Load and use actual TabNet models
    # if prediction_type == 'larva':
    #     model = pickle.load(open('models/tabnet_larva.pkl', 'rb'))
    # else:
    #     model = pickle.load(open('models/tabnet_dead_heart.pkl', 'rb'))
    
    # Convert yes/no answers to binary
    binary_answers = [1 if answer.lower() == 'yes' else 0 for answer in answers]
    
    # Placeholder prediction based on positive answers ratio
    positive_ratio = sum(binary_answers) / len(binary_answers) if binary_answers else 0
    confidence = np.random.uniform(0.5, 0.8)
    result = "Positive" if positive_ratio > 0.5 else "Negative"
    
    return confidence, result

