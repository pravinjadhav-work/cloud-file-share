# Easy File Share - Cloudinary Version

This version uploads files to Cloudinary and returns permanent global links.

## Files

- `app.py`
- `index.html`
- `style.css`
- `script.js`
- `requirements.txt`
- `.env.example`

## Local setup

Install dependencies:

```bash
pip install -r requirements.txt
```

Set environment variables.

Windows PowerShell:

```powershell
$env:CLOUDINARY_CLOUD_NAME="your_cloud_name"
$env:CLOUDINARY_API_KEY="your_api_key"
$env:CLOUDINARY_API_SECRET="your_api_secret"
python app.py
```

Mac/Linux:

```bash
export CLOUDINARY_CLOUD_NAME="your_cloud_name"
export CLOUDINARY_API_KEY="your_api_key"
export CLOUDINARY_API_SECRET="your_api_secret"
python app.py
```

Open:

```text
http://localhost:5000
```

## Render deployment

1. Upload this project to GitHub.
2. Go to Render > New > Web Service.
3. Connect your GitHub repo.
4. Use:

Build Command:

```bash
pip install -r requirements.txt
```

Start Command:

```bash
gunicorn app:app
```

5. Add Environment Variables in Render:

```text
CLOUDINARY_CLOUD_NAME
CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET
```

6. Deploy.

## Cloudinary credentials location

Cloudinary Dashboard > Programmable Media > Dashboard > API Environment variable / API keys.

## Important

Cloudinary free plan has limits. Large video/file uploads may depend on your Cloudinary account limits.
