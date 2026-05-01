console.log("script.js loaded");

const fileInput = document.getElementById("fileInput");
const fileText = document.getElementById("fileText");
const loader = document.getElementById("loader");
const resultBox = document.getElementById("resultBox");
const uploadBtn = document.getElementById("uploadBtn");
const dropZone = document.querySelector(".drop-zone");
const toastContainer = document.getElementById("toastContainer");
const uploadBtnText = uploadBtn ? uploadBtn.querySelector(".btn-text") : null;

const requiredElements = {
  fileInput,
  fileText,
  loader,
  resultBox,
  uploadBtn,
  fileUrl: document.getElementById("fileUrl"),
  openLink: document.getElementById("openLink")
};

Object.entries(requiredElements).forEach(([key, value]) => {
  if (!value) {
    console.error(`Missing required element: ${key}`);
  }
});

function showToast(type, message) {
  if (!toastContainer) {
    return;
  }

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

function getDownloadUrl(url) {
  if (!url.includes("/upload/")) {
    return url;
  }
  return url.replace("/upload/", "/upload/fl_attachment/");
}

if (fileInput && fileText) {
  fileInput.addEventListener("change", () => {
    if (fileInput.files.length > 0) {
      fileText.textContent = fileInput.files[0].name;
      if (dropZone) {
        dropZone.classList.add("has-file");
      }
    } else {
      fileText.textContent = "or click to browse";
      if (dropZone) {
        dropZone.classList.remove("has-file");
      }
    }
  });
}

window.uploadFile = async function uploadFile() {
  console.log("Upload button clicked");
  if (!fileInput || !loader || !resultBox || !uploadBtn) {
    console.error("Upload aborted: required elements missing.");
    return;
  }

  const file = fileInput.files[0];

  if (!file) {
    showToast("error", "Please select a file first.");
    return;
  }

  const formData = new FormData();
  formData.append("file", file);

  loader.style.display = "block";
  resultBox.classList.remove("show");
  uploadBtn.disabled = true;
  uploadBtn.classList.add("is-loading");
  if (uploadBtnText) {
    uploadBtnText.textContent = "Uploading to Cloudinary...";
  }

  try {
    const response = await fetch("/upload", {
      method: "POST",
      body: formData
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      showToast("error", data.error || "Upload failed.");
      return;
    }

    if (requiredElements.fileUrl) {
      requiredElements.fileUrl.value = data.fileUrl;
    }
    if (requiredElements.openLink) {
      requiredElements.openLink.href = data.fileUrl;
    }
    resultBox.classList.add("show");

    // Preview handling
    const previewImage = document.getElementById("previewImage");
    const previewVideo = document.getElementById("previewVideo");
    const previewFallback = document.getElementById("previewFallback");

    if (previewImage && previewVideo && previewFallback) {
      previewImage.style.display = "none";
      previewVideo.style.display = "none";
      previewFallback.style.display = "none";

      const url = data.fileUrl;

      if (url.match(/\.(jpg|jpeg|png)$/i)) {
        previewImage.src = url;
        previewImage.style.display = "block";
      } else if (url.match(/\.(mp4)$/i)) {
        previewVideo.src = url;
        previewVideo.style.display = "block";
      } else {
        previewFallback.style.display = "block";
      }
    }

    const downloadBtn = document.getElementById("downloadBtn");
    if (downloadBtn) {
      downloadBtn.href = getDownloadUrl(data.fileUrl);
    }

    showToast("success", "Upload complete.");
  } catch (error) {
    showToast("error", "Something went wrong. Check server logs.");
  } finally {
    loader.style.display = "none";
    uploadBtn.disabled = false;
    uploadBtn.classList.remove("is-loading");
    if (uploadBtnText) {
      uploadBtnText.textContent = "Upload & Generate Global Link";
    }
  }
};

window.copyText = async function copyText(inputId) {
  const input = document.getElementById(inputId);
  if (!input) {
    console.error(`Missing input element: ${inputId}`);
    return;
  }

  try {
    await navigator.clipboard.writeText(input.value);
    showToast("success", "Link copied.");
  } catch (error) {
    showToast("error", "Copy failed. Please try again.");
  }
};
