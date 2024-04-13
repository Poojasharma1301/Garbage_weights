from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import base64
from ultralytics import YOLO
import json

app = Flask(__name__)
CORS(app)  # This will enable CORS for all routes

@app.route('/upload', methods=['POST'])
def upload_file():
    if 'file' not in request.files:
        return 'No file part', 400
    
    file = request.files['file']
    
    if file.filename == '':
        return 'No selected file', 400

    file.save(file.filename)

    model = YOLO('best.pt')  # pretrained YOLOv8n model

    # Run batched inference on a list of images
    results = model([file.filename])  # return a list of Results objects
    image = cv2.imread(file.filename)
    image_height, image_width, _ = image.shape
    total_area_of_image = image_width * image_height

    
    results_dict = {}
    
    factor = {'BIODEGRADABLE': 1, 'CARDBOARD': 2.4, 'GLASS': 3.1, 'METAL': 1, 'PAPER': 1.4, 'PLASTIC': 4}

    for result in results:
        boxes = result.boxes  # Boxes object for bounding box outputs
        masks = result.masks  # Masks object for segmentation masks outputs
        keypoints = result.keypoints  # Keypoints object for pose outputs
        probs = result.probs  # Probs object for classification outputs
        xyxy = boxes.xyxy
        print(boxes.xyxy)
        i = 0
        for xyxy_ele in xyxy:
            xmin, ymin, xmax, ymax = xyxy_ele
            area = (xmax - xmin) * (ymax - ymin)
            detected_class_name = json.loads(result.tojson())[i]["name"]
            i+=1
            weight = ((area.item()*factor[detected_class_name])/total_area_of_image)*100
            print(detected_class_name,weight)
            if detected_class_name in results_dict:
                results_dict[detected_class_name] += weight
            else:
                results_dict[detected_class_name] = weight

        result.save(filename=file.filename)  # save to disk
    ##### ##############

    with open(file.filename, 'rb') as img_file:
        encoded_img = base64.b64encode(img_file.read()).decode('utf-8')


    return jsonify({'image': encoded_img, 'weights':results_dict}), 200

if __name__ == '__main__':
    app.run(debug=True)
