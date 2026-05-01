from flask import Flask, request, jsonify, send_from_directory
from werkzeug.utils import secure_filename
import os
import cloudinary
import cloudinary.uploader

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MAX_FILE_SIZE_MB = 25
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "pdf", "mp4", "ppt", "pptx"}

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = MAX_FILE_SIZE_MB * 1024 * 1024

cloudinary.config(
    cloud_name=os.environ.get("CLOUDINARY_CLOUD_NAME"),
    api_key=os.environ.get("CLOUDINARY_API_KEY"),
    api_secret=os.environ.get("CLOUDINARY_API_SECRET"),
    secure=True
)


@app.route("/")
def home():
    return send_from_directory(BASE_DIR, "index.html")


@app.route("/style.css")
def style():
    return send_from_directory(BASE_DIR, "style.css")


@app.route("/script.js")
def script():
    return send_from_directory(BASE_DIR, "script.js")


@app.route("/upload", methods=["POST"])
def upload_file():
    if not os.environ.get("CLOUDINARY_CLOUD_NAME"):
        return jsonify({
            "success": False,
            "error": "Cloudinary environment variables are missing."
        }), 500

    if "file" not in request.files:
        return jsonify({"success": False, "error": "No file uploaded"}), 400

    file = request.files["file"]

    if file.filename == "":
        return jsonify({"success": False, "error": "No file selected"}), 400

    original_name = secure_filename(file.filename)
    extension = os.path.splitext(original_name)[1].lower().lstrip(".")

    if extension not in ALLOWED_EXTENSIONS:
        return jsonify({
            "success": False,
            "error": "Invalid file type. Allowed: png, jpg, jpeg, pdf, mp4, ppt, pptx."
        }), 400

    try:
        upload_result = cloudinary.uploader.upload(
            file,
            resource_type="auto",
            folder="easy-file-share",
            use_filename=True,
            unique_filename=True,
            overwrite=False
        )

        file_url = upload_result.get("secure_url")
        public_id = upload_result.get("public_id")
        resource_type = upload_result.get("resource_type")
        bytes_size = upload_result.get("bytes")
        format_type = upload_result.get("format")

        return jsonify({
            "success": True,
            "fileName": original_name,
            "fileUrl": file_url,
            "downloadUrl": file_url,
            "publicId": public_id,
            "resourceType": resource_type,
            "size": bytes_size,
            "format": format_type
        })

    except Exception as e:
        print("Upload error:", e)
        return jsonify({
            "success": False,
            "error": "Cloudinary upload failed."
        }), 500


@app.errorhandler(413)
def file_too_large(error):
    return jsonify({
        "success": False,
        "error": f"File too large. Max allowed size is {MAX_FILE_SIZE_MB}MB."
    }), 413


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
