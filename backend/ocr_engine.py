"""
OCR Engine for Anna University Result Sheet parsing.
Uses pytesseract + OpenCV for image preprocessing and text extraction.
"""

import re
import cv2
import numpy as np
import pytesseract
from PIL import Image
import os

# Set tesseract path for Windows
tesseract_path = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
if os.path.exists(tesseract_path):
    pytesseract.pytesseract.tesseract_cmd = tesseract_path

# Anna University grade-point mapping
GRADE_POINTS = {
    "O": 10,
    "A+": 9,
    "A": 8,
    "B+": 7,
    "B": 6,
    "C": 5,
    "U": 0,
    "RA": 0,   # Re-Appear
    "SA": 0,   # Shortage of Attendance
    "WH": 0,   # Withheld
}

VALID_GRADES = list(GRADE_POINTS.keys())


def preprocess_image(image_path: str) -> np.ndarray:
    """
    Preprocess the result image to improve OCR accuracy.
    Steps: grayscale -> denoise -> threshold -> dilation
    """
    img = cv2.imread(image_path)
    if img is None:
        raise ValueError("Could not read the uploaded image.")

    # Convert to grayscale
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    # Denoise
    gray = cv2.fastNlMeansDenoising(gray, h=30)

    # Adaptive threshold for better contrast on varying lighting
    thresh = cv2.adaptiveThreshold(
        gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY, 31, 10
    )

    # Light dilation to connect broken characters
    kernel = np.ones((1, 1), np.uint8)
    processed = cv2.dilate(thresh, kernel, iterations=1)

    return processed


def extract_text(image_path: str) -> str:
    """Run pytesseract on the preprocessed image and return raw text."""
    processed = preprocess_image(image_path)
    # Use PSM 6 (assume a single uniform block of text) for tabular data
    custom_config = r"--oem 3 --psm 6"
    text = pytesseract.image_to_string(
        Image.fromarray(processed), config=custom_config
    )
    return text


def parse_result_text(raw_text: str) -> list[dict]:
    """
    Parse the raw OCR text and extract subject details.

    Typical Anna University result formats include lines like:
        MA8151  ENGINEERING MATHEMATICS - I            4   A+
        PH8151  ENGINEERING PHYSICS                    3   O
    or variations with different spacing/separators.

    This parser uses heuristics to handle multiple formats.
    """
    subjects = []
    lines = raw_text.strip().split("\n")

    # Pattern 1: code + name + credit + grade  (most common)
    # Matches lines like: "MA8151  ENGINEERING MATHEMATICS - I  4  A+"
    pattern_full = re.compile(
        r"([A-Z]{2}\d{4})\s+"        # Subject code (e.g., MA8151)
        r"(.+?)\s+"                   # Subject name
        r"(\d)\s+"                    # Credit (single digit 1-5)
        r"([A-Z][+]?|RA|SA|WH)\s*$"  # Grade
    )

    # Pattern 2: name + credit + grade  (code may be missing or unreadable)
    pattern_no_code = re.compile(
        r"^([A-Za-z][\w\s\-&,.'()]+?)\s+"  # Subject name (starts with letter)
        r"(\d)\s+"                           # Credit
        r"([A-Z][+]?|RA|SA|WH)\s*$"         # Grade
    )

    # Pattern 3: Relaxed — just look for credit + grade at end of line
    pattern_relaxed = re.compile(
        r"(.+?)\s+(\d)\s+([A-Z][+]?|RA|SA|WH)\s*$"
    )

    # Pattern 4: Semester (optional) + Code + Grade + Result (optional) (No Credit)
    # Matches lines like: "05 CB3491 A PASS" or "05 CCS335 O PASS"
    pattern_no_credit = re.compile(
        r"^(?:\d{1,2}\s+)?([A-Za-z]{2,3}\d{3,4})\s+([A-Za-z][+]?|RA|SA|WH)(?:\s+(?:PASS|FAIL|Pass|Fail))?\s*$"
    )

    for line in lines:
        line = line.strip()
        if not line or len(line) < 5:
            continue

        match = pattern_full.match(line)
        if match:
            code, name, credit, grade = match.groups()
            name = f"{code} - {name.strip()}"
            if grade in VALID_GRADES or grade.rstrip("+") in VALID_GRADES:
                subjects.append({
                    "name": name,
                    "credit": int(credit),
                    "grade": grade,
                })
            continue

        match = pattern_no_code.match(line)
        if match:
            name, credit, grade = match.groups()
            if grade in VALID_GRADES:
                subjects.append({
                    "name": name.strip(),
                    "credit": int(credit),
                    "grade": grade,
                })
            continue

        match = pattern_relaxed.match(line)
        if match:
            name, credit, grade = match.groups()
            if grade in VALID_GRADES and 1 <= int(credit) <= 5:
                # Filter out obvious garbage
                cleaned = re.sub(r"[^A-Za-z\s]", "", name).strip()
                if len(cleaned) > 3:
                    subjects.append({
                        "name": cleaned,
                        "credit": int(credit),
                        "grade": grade,
                    })
            continue

        match = pattern_no_credit.match(line)
        if match:
            code, grade = match.groups()
            grade = grade.upper()
            if grade in VALID_GRADES:
                subjects.append({
                    "name": code.upper(),
                    "credit": 3,
                    "grade": grade,
                })
            continue

    return subjects


def calculate_gpa(subjects: list[dict]) -> float:
    """
    Calculate GPA using  Anna University formula:
    GPA = Σ(Credit × GradePoint) / Σ(Credits)
    """
    if not subjects:
        return 0.0

    total_points = 0
    total_credits = 0

    for subj in subjects:
        grade = subj.get("grade", "U")
        credit = subj.get("credit", 0)
        gp = GRADE_POINTS.get(grade, 0)
        total_points += credit * gp
        total_credits += credit

    if total_credits == 0:
        return 0.0

    return round(total_points / total_credits, 2)


def process_image(image_path: str) -> dict:
    """
    Full pipeline: preprocess → OCR → parse → calculate GPA.
    Returns structured JSON-ready dict.
    """
    raw_text = extract_text(image_path)
    subjects = parse_result_text(raw_text)
    gpa = calculate_gpa(subjects)

    return {
        "raw_text": raw_text,
        "subjects": subjects,
        "gpa": gpa,
        "total_credits": sum(s["credit"] for s in subjects),
    }
