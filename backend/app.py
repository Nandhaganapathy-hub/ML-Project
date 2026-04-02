"""
Flask API for AU Smart GPA & CGPA Calculator.
Exposes POST /predict endpoint for image-based OCR processing.
"""

import os
import tempfile
from flask import Flask, request, jsonify
from flask_cors import CORS
from ocr_engine import process_image, calculate_gpa, GRADE_POINTS

app = Flask(__name__)
CORS(app)  # Allow frontend requests

# Max upload size: 10 MB
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024

ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "bmp", "tiff", "webp"}


def allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


@app.route("/predict", methods=["POST"])
def predict():
    """
    Accept an image file, run OCR, parse results, and return structured JSON.
    ---
    Input:  multipart/form-data with field 'image'
    Output: JSON { subjects: [...], gpa: float, total_credits: int }
    """
    if "image" not in request.files:
        return jsonify({"error": "No image file provided. Use field name 'image'."}), 400

    file = request.files["image"]

    if file.filename == "":
        return jsonify({"error": "No file selected."}), 400

    if not allowed_file(file.filename):
        return jsonify({
            "error": f"Unsupported file type. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        }), 400

    try:
        # Save to a temp file for OpenCV/pytesseract processing
        suffix = "." + file.filename.rsplit(".", 1)[1].lower()
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            file.save(tmp.name)
            tmp_path = tmp.name

        result = process_image(tmp_path)

        # Clean up temp file
        os.unlink(tmp_path)

        return jsonify({
            "subjects": result["subjects"],
            "gpa": result["gpa"],
            "total_credits": result["total_credits"],
        })

    except Exception as e:
        return jsonify({"error": f"Processing failed: {str(e)}"}), 500


@app.route("/calculate", methods=["POST"])
def calculate():
    """
    Accept manually edited subject data and recalculate GPA.
    ---
    Input:  JSON { subjects: [{ name, credit, grade }, ...] }
    Output: JSON { gpa: float, total_credits: int }
    """
    data = request.get_json()

    if not data or "subjects" not in data:
        return jsonify({"error": "Missing 'subjects' in request body."}), 400

    subjects = data["subjects"]

    # Validate
    for s in subjects:
        if s.get("grade") not in GRADE_POINTS:
            return jsonify({"error": f"Invalid grade '{s.get('grade')}' for subject '{s.get('name')}'."}), 400
        if not isinstance(s.get("credit"), int) or not (1 <= s["credit"] <= 5):
            return jsonify({"error": f"Invalid credit for subject '{s.get('name')}'. Must be 1-5."}), 400

    gpa = calculate_gpa(subjects)
    total_credits = sum(s["credit"] for s in subjects)

    return jsonify({"gpa": gpa, "total_credits": total_credits})


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "message": "AU GPA Calculator API is running."})


if __name__ == "__main__":
    app.run(debug=True, port=5000)
