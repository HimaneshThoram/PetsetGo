import cv2
import numpy as np
import os

# ---------------- PATHS ----------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "..", "mobilenetv2.onnx")
LABELS_PATH = os.path.join(BASE_DIR, "labels.txt")

# ---------------- LOAD MODEL ONCE ----------------
net = cv2.dnn.readNetFromONNX(MODEL_PATH)

# ---------------- LOAD LABELS ----------------
with open(LABELS_PATH, "r") as f:
    labels = [line.strip() for line in f.readlines()]

# ---------------- ANIMAL KEYWORDS (BREED-AWARE) ----------------
ANIMAL_KEYWORDS = [
    # Dogs
    "dog", "retriever", "terrier", "shepherd", "hound",
    "bulldog", "poodle", "beagle", "rottweiler",
    "doberman", "husky", "mastiff", "spaniel",

    # Cats
    "cat", "kitten", "tabby", "siamese", "persian",

    # Other animals
    "horse", "cow", "sheep", "goat", "elephant",
    "zebra", "giraffe", "bear", "wolf", "fox",
    "tiger", "lion", "leopard", "monkey", "chimpanzee"
]

# ---------------- UTILS ----------------
def softmax(x):
    e_x = np.exp(x - np.max(x))
    return e_x / e_x.sum()

# ---------------- MAIN DETECTION FUNCTION ----------------
def detect_animal_from_image(image_path: str):
    image = cv2.imread(image_path)

    if image is None:
        return {
            "success": False,
            "error": "Image unreadable or not found"
        }

    blob = cv2.dnn.blobFromImage(
        image,
        scalefactor=1 / 255.0,
        size=(224, 224),
        mean=(0.485, 0.456, 0.406),
        swapRB=True,
        crop=False
    )

    net.setInput(blob)
    preds = net.forward()[0]

    probs = softmax(preds)
    class_id = int(np.argmax(probs))
    confidence = float(probs[class_id] * 100)
    label = labels[class_id]

    is_animal = any(keyword in label.lower() for keyword in ANIMAL_KEYWORDS)

    return {
        "success": True,
        "label": label,
        "confidence": confidence,
        "is_animal": is_animal
    }
