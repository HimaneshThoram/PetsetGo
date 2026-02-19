from fastapi import FastAPI, UploadFile, File
import shutil
import os
from ai.detect_animal import detect_animal_from_image

app = FastAPI()

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@app.post("/detect-animal")
async def detect_animal(file: UploadFile = File(...)):
    print("🔥 API HIT")
    print("📸 Filename:", file.filename)

    file_path = os.path.join(UPLOAD_DIR, file.filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    print("📂 Saved at:", file_path)

    result = detect_animal_from_image(file_path)

    print("🧠 RESULT:", result)

    os.remove(file_path)
    return result
