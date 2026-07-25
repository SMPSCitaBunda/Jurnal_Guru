/* ==========================================================================
   SIGNATURE PAD ENGINE (HTML5 Canvas Signature Module)
   Supports Mouse & Touch events, Pen Colors, Stroke Widths, Undo & Clear.
   ========================================================================== */

class SignaturePadEngine {
  constructor(canvasElement) {
    this.canvas = canvasElement;
    this.ctx = this.canvas.getContext('2d');
    
    this.isDrawing = false;
    this.strokeColor = '#1e4ed8'; // Default royal blue ink
    this.lineWidth = 3.5;
    
    this.history = [];
    this.currentPath = [];
    
    this.initCanvas();
    this.attachEvents();
  }

  initCanvas() {
    // Set high DPI resolution for crisp rendering
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    
    this.ctx.scale(dpr, dpr);
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    
    this.clear();
  }

  attachEvents() {
    // Mouse Events
    this.canvas.addEventListener('mousedown', (e) => this.startDrawing(e));
    this.canvas.addEventListener('mousemove', (e) => this.draw(e));
    this.canvas.addEventListener('mouseup', () => this.stopDrawing());
    this.canvas.addEventListener('mouseleave', () => this.stopDrawing());

    // Touch Events for Mobile / Tablet
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      this.startDrawing(touch);
    });

    this.canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      this.draw(touch);
    });

    this.canvas.addEventListener('touchend', () => this.stopDrawing());

    // Window resize handler
    window.addEventListener('resize', () => {
      // Preserve drawing on resize
      const dataUrl = this.toDataURL();
      this.initCanvas();
      if (dataUrl && !this.isEmpty()) {
        this.fromDataURL(dataUrl);
      }
    });
  }

  getCoordinates(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  startDrawing(e) {
    this.isDrawing = true;
    const pos = this.getCoordinates(e);
    
    this.saveState();
    
    this.ctx.beginPath();
    this.ctx.moveTo(pos.x, pos.y);
    this.ctx.strokeStyle = this.strokeColor;
    this.ctx.lineWidth = this.lineWidth;
    
    this.currentPath = [pos];
  }

  draw(e) {
    if (!this.isDrawing) return;
    const pos = this.getCoordinates(e);
    
    this.ctx.lineTo(pos.x, pos.y);
    this.ctx.stroke();
    
    this.currentPath.push(pos);
  }

  stopDrawing() {
    if (this.isDrawing) {
      this.isDrawing = false;
      this.ctx.closePath();
    }
  }

  saveState() {
    if (this.history.length >= 20) {
      this.history.shift(); // Limit undo stack
    }
    this.history.push(this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height));
  }

  undo() {
    if (this.history.length > 0) {
      const lastState = this.history.pop();
      this.ctx.putImageData(lastState, 0, 0);
    }
  }

  clear() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.history = [];
  }

  setColor(color) {
    this.strokeColor = color;
  }

  setLineWidth(width) {
    this.lineWidth = width;
  }

  isEmpty() {
    const pixelBuffer = new Uint32Array(
      this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height).data.buffer
    );
    return !pixelBuffer.some(color => color !== 0);
  }

  toDataURL(type = 'image/png') {
    if (this.isEmpty()) return null;
    return this.canvas.toDataURL(type);
  }

  fromDataURL(dataUrl) {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
      this.clear();
      const rect = this.canvas.getBoundingClientRect();
      this.ctx.drawImage(img, 0, 0, rect.width, rect.height);
    };
    img.src = dataUrl;
  }
}

// Global Modal Signature Controller
let activeSignaturePad = null;
let currentTargetField = null;
let currentPreviewImg = null;

function openSignatureModal(targetFieldId, previewImgId, title = 'Tanda Tangan Digital') {
  const modal = document.getElementById('signatureModal');
  const modalTitle = document.getElementById('sigModalTitle');
  const canvas = document.getElementById('signatureCanvas');

  modalTitle.textContent = title;
  currentTargetField = targetFieldId;
  currentPreviewImg = previewImgId;

  modal.classList.add('active');

  // Initialize or re-init canvas pad
  setTimeout(() => {
    if (!activeSignaturePad) {
      activeSignaturePad = new SignaturePadEngine(canvas);
    } else {
      activeSignaturePad.initCanvas();
    }
    
    // If field already has a signature, load it into canvas
    const existingVal = document.getElementById(targetFieldId).value;
    if (existingVal && existingVal.startsWith('data:image')) {
      activeSignaturePad.fromDataURL(existingVal);
    }
  }, 100);
}

function closeSignatureModal() {
  const modal = document.getElementById('signatureModal');
  modal.classList.remove('active');
}

function saveSignatureFromModal() {
  if (!activeSignaturePad || activeSignaturePad.isEmpty()) {
    showToast('Silakan gambar tanda tangan terlebih dahulu!', 'warning');
    return;
  }

  const dataUrl = activeSignaturePad.toDataURL();
  
  if (currentTargetField) {
    document.getElementById(currentTargetField).value = dataUrl;
  }
  
  if (currentPreviewImg) {
    const imgElem = document.getElementById(currentPreviewImg);
    imgElem.src = dataUrl;
    imgElem.style.display = 'block';
    
    const placeholder = imgElem.parentElement.querySelector('.signature-placeholder');
    if (placeholder) placeholder.style.display = 'none';
  }

  showToast('Tanda tangan berhasil disimpan!', 'success');
  closeSignatureModal();
}

function clearSignatureField(targetFieldId, previewImgId) {
  document.getElementById(targetFieldId).value = '';
  const imgElem = document.getElementById(previewImgId);
  imgElem.src = '';
  imgElem.style.display = 'none';
  
  const placeholder = imgElem.parentElement.querySelector('.signature-placeholder');
  if (placeholder) placeholder.style.display = 'block';
  
  showToast('Tanda tangan dibatalkan', 'info');
}
