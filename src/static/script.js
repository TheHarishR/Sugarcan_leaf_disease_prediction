// Global variables
let currentPredictionType = '';
let currentQuestionIndex = 0;
let questions = [];
let answers = [];
let uploadedImageFilename = '';
let cameraStream = null;

// Page navigation
function goToPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Show target page
    document.getElementById(pageId).classList.add('active');
    
    // Stop camera stream if leaving page 3
    if (pageId !== 'page3' && cameraStream) {
        stopCamera();
    }
}

// Page 1: Selection
function selectPredictionType(type) {
    currentPredictionType = type;
    
    // Update page 2 content based on selection
    const videoSource = document.getElementById('video-source');
    const videoTitle = document.getElementById('video-title');
    const videoDescription = document.getElementById('video-description');
    const page2Title = document.getElementById('page2-title');
    
    if (type === 'larva') {
        videoSource.src = '/static/videos/larva_vid.mp4';
        videoTitle.textContent = 'Early Shoot Borer - Larva';
        videoDescription.textContent = 'This video shows the characteristics and identification of Early Shoot Borer larvae in sugarcane plants.';
        page2Title.textContent = 'Larva Reference Video';
    } else {
        videoSource.src = '/static/videos/dh_vid.mp4';
        videoTitle.textContent = 'Early Shoot Borer - Dead Heart';
        videoDescription.textContent = 'This video demonstrates the symptoms and identification of Dead Heart disease in sugarcane plants.';
        page2Title.textContent = 'Dead Heart Reference Video';
    }
    
    // Reload video with new source
    document.getElementById('reference-video').load();
    
    goToPage('page2');
}

// Page 3: Image Upload
function openCamera() {
    const video = document.getElementById('camera-stream');
    
    navigator.mediaDevices.getUserMedia({ 
        video: { 
            facingMode: 'environment',
            width: { ideal: 1280 },
            height: { ideal: 720 }
        } 
    })
    .then(stream => {
        cameraStream = stream;
        video.srcObject = stream;
        video.style.display = 'block';
        
        // Add capture button
        if (!document.getElementById('capture-btn')) {
            const captureBtn = document.createElement('button');
            captureBtn.id = 'capture-btn';
            captureBtn.className = 'btn-primary';
            captureBtn.innerHTML = '<i class="fas fa-camera"></i> Capture Photo';
            captureBtn.onclick = capturePhoto;
            
            const uploadContainer = document.querySelector('.upload-container');
            uploadContainer.appendChild(captureBtn);
        }
    })
    .catch(err => {
        console.error('Error accessing camera:', err);
        alert('Unable to access camera. Please try uploading a file instead.');
    });
}

function capturePhoto() {
    const video = document.getElementById('camera-stream');
    const canvas = document.getElementById('camera-canvas');
    const context = canvas.getContext('2d');
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);
    
    // Convert to blob and upload
    canvas.toBlob(blob => {
        const file = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
        uploadImage(file);
    }, 'image/jpeg', 0.8);
    
    stopCamera();
}

function stopCamera() {
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
        document.getElementById('camera-stream').style.display = 'none';
        
        // Remove capture button
        const captureBtn = document.getElementById('capture-btn');
        if (captureBtn) {
            captureBtn.remove();
        }
    }
}

function openFileUpload() {
    document.getElementById('file-input').click();
}

function handleFileUpload(event) {
    const file = event.target.files[0];
    if (file) {
        uploadImage(file);
    }
}

function uploadImage(file) {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('prediction_type', currentPredictionType);
    
    showLoading();
    
    fetch('/api/upload-image', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        hideLoading();
        if (data.error) {
            alert('Error uploading image: ' + data.error);
        } else {
            uploadedImageFilename = data.filename;
            showPreview(file);
        }
    })
    .catch(error => {
        hideLoading();
        console.error('Error:', error);
        alert('Error uploading image. Please try again.');
    });
}

function showPreview(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        document.getElementById('preview-image').src = e.target.result;
        document.getElementById('preview-container').style.display = 'block';
        
        // Hide upload options
        document.querySelector('.upload-options').style.display = 'none';
    };
    reader.readAsDataURL(file);
}

function resetUpload() {
    document.getElementById('preview-container').style.display = 'none';
    document.querySelector('.upload-options').style.display = 'grid';
    document.getElementById('file-input').value = '';
    uploadedImageFilename = '';
}

function proceedToQuestions() {
    if (!uploadedImageFilename) {
        alert('Please upload an image first.');
        return;
    }
    
    loadQuestions();
}

// Page 4: Questions
function loadQuestions() {
    showLoading();
    
    fetch(`/api/questions/${currentPredictionType}`)
    .then(response => response.json())
    .then(data => {
        hideLoading();
        if (data.error) {
            alert('Error loading questions: ' + data.error);
        } else {
            questions = data.questions;
            answers = [];
            currentQuestionIndex = 0;
            goToPage('page4');
            displayCurrentQuestion();
        }
    })
    .catch(error => {
        hideLoading();
        console.error('Error:', error);
        alert('Error loading questions. Please try again.');
    });
}

function displayCurrentQuestion() {
    if (currentQuestionIndex >= questions.length) {
        submitPrediction();
        return;
    }
    
    const question = questions[currentQuestionIndex];
    document.getElementById('current-question').textContent = question;
    
    // Update progress
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
    document.getElementById('progress-fill').style.width = progress + '%';
    document.getElementById('progress-text').textContent = `${currentQuestionIndex + 1} / ${questions.length}`;
    
    // Update question image (placeholder for now)
    const questionImage = document.getElementById('question-image');
    const imagePath = `/static/images/questions/${currentPredictionType}/question_${currentQuestionIndex + 1}.jpg`;
    questionImage.src = imagePath;
    
}

function answerQuestion(answer) {
    answers.push(answer);
    currentQuestionIndex++;
    
    // Add smooth transition effect
    const questionContainer = document.querySelector('.question-container');
    questionContainer.style.opacity = '0.5';
    
    setTimeout(() => {
        displayCurrentQuestion();
        questionContainer.style.opacity = '1';
    }, 200);
}

// Page 5: Results
function submitPrediction() {
    showLoading();
    
    const predictionData = {
        prediction_type: currentPredictionType,
        answers: answers,
        image_filename: uploadedImageFilename
    };
    
    fetch('/api/predict', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(predictionData)
    })
    .then(response => response.json())
    .then(data => {
        hideLoading();
        if (data.error) {
            alert('Error getting prediction: ' + data.error);
        } else {
            displayResults(data);
            goToPage('page5');
        }
    })
    .catch(error => {
        hideLoading();
        console.error('Error:', error);
        alert('Error getting prediction. Please try again.');
    });
}

function displayResults(data) {
    // Fused result
    document.getElementById('fused-text').textContent = 
        data.fused_result.prediction === 'Positive' ? 
        `You have ${currentPredictionType === 'larva' ? 'larva' : 'dead heart'} detected` :
        `No ${currentPredictionType === 'larva' ? 'larva' : 'dead heart'} detected`;
    document.getElementById('fused-confidence').textContent = data.fused_result.confidence + '%';
    document.getElementById('weightage-info').textContent = data.fused_result.weightage;
    
    // YOLO result
    document.getElementById('yolo-text').textContent = 
        data.yolo_result.prediction === 'Positive' ? 
        `${currentPredictionType === 'larva' ? 'Larva' : 'Dead heart'} detected in image` :
        `No ${currentPredictionType === 'larva' ? 'larva' : 'dead heart'} detected in image`;
    document.getElementById('yolo-confidence').textContent = data.yolo_result.confidence + '%';
    document.getElementById('analyzed-image').src = data.yolo_result.image_path;
    
    // TabNet result
    document.getElementById('tabnet-text').textContent = 
        data.tabnet_result.prediction === 'Positive' ? 
        `Symptoms indicate ${currentPredictionType === 'larva' ? 'larva presence' : 'dead heart disease'}` :
        `Symptoms do not strongly indicate ${currentPredictionType === 'larva' ? 'larva presence' : 'dead heart disease'}`;
    document.getElementById('tabnet-confidence').textContent = data.tabnet_result.confidence + '%';
    
    // Update status colors based on results
    updateStatusColors(data);
}

function updateStatusColors(data) {
    const fusedStatus = document.getElementById('fused-status');
    const yoloStatus = document.getElementById('yolo-status');
    const tabnetStatus = document.getElementById('tabnet-status');
    
    // Color coding: green for negative (healthy), red for positive (disease/pest)
    const positiveColor = '#e53e3e';
    const negativeColor = '#48bb78';
    
    fusedStatus.style.borderLeft = `4px solid ${data.fused_result.prediction === 'Positive' ? positiveColor : negativeColor}`;
    yoloStatus.style.borderLeft = `4px solid ${data.yolo_result.prediction === 'Positive' ? positiveColor : negativeColor}`;
    tabnetStatus.style.borderLeft = `4px solid ${data.tabnet_result.prediction === 'Positive' ? positiveColor : negativeColor}`;
}

function startOver() {
    // Reset all variables
    currentPredictionType = '';
    currentQuestionIndex = 0;
    questions = [];
    answers = [];
    uploadedImageFilename = '';
    
    // Reset UI elements
    resetUpload();
    
    // Go back to first page
    goToPage('page1');
}

// Utility functions
function showLoading() {
    document.getElementById('loading-overlay').style.display = 'flex';
}

function hideLoading() {
    document.getElementById('loading-overlay').style.display = 'none';
}

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    // Ensure first page is shown
    goToPage('page1');
    
    // Add keyboard navigation for questions
    document.addEventListener('keydown', function(e) {
        if (document.getElementById('page4').classList.contains('active')) {
            if (e.key === 'y' || e.key === 'Y') {
                answerQuestion('yes');
            } else if (e.key === 'n' || e.key === 'N') {
                answerQuestion('no');
            }
        }
    });
    
    // Add touch gestures for mobile
    let touchStartX = 0;
    let touchEndX = 0;
    
    document.addEventListener('touchstart', function(e) {
        touchStartX = e.changedTouches[0].screenX;
    });
    
    document.addEventListener('touchend', function(e) {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    });
    
    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;
        
        if (Math.abs(diff) > swipeThreshold) {
            // Swipe left (next) or right (back) navigation could be added here
            // For now, we'll keep it simple with button navigation
        }
    }
});

