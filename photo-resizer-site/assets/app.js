(() => {
  const $ = (id) => document.getElementById(id);
  const input = $('imageInput');
  const target = $('targetKB');
  const resizeButton = $('resizeButton');
  const status = $('status');
  const results = $('results');
  let sourceFile = null;
  let originalUrl = null;
  let resultUrl = null;
  let sourceBitmap = null;
  let imageLoadToken = 0;

  function closeBitmap() {
    if (sourceBitmap && typeof sourceBitmap.close === 'function') sourceBitmap.close();
    sourceBitmap = null;
  }

  $('year').textContent = new Date().getFullYear();

  function setTarget(kb) {
    target.value = String(kb);
    document.querySelectorAll('.preset').forEach((b) => {
      const active = Number(b.dataset.kb) === Number(kb);
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
  }
  document.querySelectorAll('.preset').forEach((button) => button.addEventListener('click', () => setTarget(button.dataset.kb)));
  const pageTarget = Number(document.body.dataset.targetKb);
  if (Number.isFinite(pageTarget) && pageTarget >= 5 && pageTarget <= 2048) setTarget(pageTarget);
  else setTarget(Number(target.value) || 50);
  document.querySelectorAll('[data-preset-link]').forEach((link) => link.addEventListener('click', () => setTarget(link.dataset.presetLink)));
  target.addEventListener('input', () => document.querySelectorAll('.preset').forEach((b) => {
    const active = Number(b.dataset.kb) === Number(target.value);
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', String(active));
  }));

  function cleanupUrl(url) { if (url) URL.revokeObjectURL(url); }
  function bytesLabel(bytes) { return `${(bytes / 1024).toFixed(2)} KB (${bytes.toLocaleString()} bytes)`; }

  input.addEventListener('change', async () => {
    const loadToken = ++imageLoadToken;
    sourceFile = input.files && input.files[0] ? input.files[0] : null;
    cleanupUrl(originalUrl); cleanupUrl(resultUrl); originalUrl = null; resultUrl = null; closeBitmap();
    results.hidden = true;
    $('fileInfo').textContent = sourceFile ? 'Checking selected image…' : 'No image selected.';
    $('originalPreview').removeAttribute('src');
    $('resultPreview').removeAttribute('src');
    if (!sourceFile) { $('fileInfo').textContent = 'No image selected.'; resizeButton.disabled = true; return; }
    if (!['image/jpeg','image/png','image/webp'].includes(sourceFile.type)) {
      status.textContent = 'Please choose a JPG, PNG or WebP image.'; sourceFile = null; input.value = ''; $('fileInfo').textContent = 'Unsupported image format.'; resizeButton.disabled = true; return;
    }
    if (sourceFile.size > 20 * 1024 * 1024) {
      status.textContent = 'This file is larger than the 20MB input limit.'; sourceFile = null; input.value = ''; $('fileInfo').textContent = 'File exceeds the 20MB limit.'; resizeButton.disabled = true; return;
    }
    try {
      const decodedBitmap = await createImageBitmap(sourceFile);
      if (loadToken !== imageLoadToken) { decodedBitmap.close(); return; }
      sourceBitmap = decodedBitmap;
      if (sourceBitmap.width * sourceBitmap.height > 40000000) {
        closeBitmap(); sourceFile = null; $('fileInfo').textContent = 'Image dimensions are too large to process safely in this browser.';
        status.textContent = 'Choose an image with 40 megapixels or fewer.'; resizeButton.disabled = true; return;
      }
      originalUrl = URL.createObjectURL(sourceFile);
      $('originalPreview').src = originalUrl;
      $('fileInfo').textContent = `${sourceFile.name} · ${sourceBitmap.width} × ${sourceBitmap.height}px · ${bytesLabel(sourceFile.size)}`;
      if (!$('widthInput').value) $('widthInput').placeholder = String(sourceBitmap.width);
      if (!$('heightInput').value) $('heightInput').placeholder = String(sourceBitmap.height);
      resizeButton.disabled = false;
      status.textContent = 'Image ready. Choose a target size and resize.';
    } catch (error) {
      if (loadToken !== imageLoadToken) return;
      status.textContent = 'The image could not be opened. Try another file.';
      sourceFile = null; closeBitmap(); $('fileInfo').textContent = 'The image could not be opened.'; resizeButton.disabled = true;
    }
  });

  function getDimensions() {
    const keep = $('keepRatio').checked;
    const wRaw = Number($('widthInput').value);
    const hRaw = Number($('heightInput').value);
    let width = wRaw > 0 ? Math.round(wRaw) : sourceBitmap.width;
    let height = hRaw > 0 ? Math.round(hRaw) : sourceBitmap.height;
    if (keep) {
      const ratio = sourceBitmap.width / sourceBitmap.height;
      if (wRaw > 0 && hRaw <= 0) height = Math.round(width / ratio);
      else if (hRaw > 0 && wRaw <= 0) width = Math.round(height * ratio);
      else if (wRaw > 0 && hRaw > 0) {
        const scale = Math.min(width / sourceBitmap.width, height / sourceBitmap.height);
        width = Math.round(sourceBitmap.width * scale); height = Math.round(sourceBitmap.height * scale);
      }
    }
    if (width > 12000 || height > 12000 || width < 1 || height < 1) throw new Error('Enter valid dimensions between 1 and 12,000 pixels.');
    if (width * height > 40000000) throw new Error('The output is larger than 40 megapixels. Reduce the width or height and try again.');
    if (width * height > 40000000) throw new Error('Choose output dimensions totaling 40 megapixels or fewer.');
    return { width, height };
  }

  function canvasBlob(width, height, mime, quality) {
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d', { alpha: mime !== 'image/jpeg' });
    if (!ctx) throw new Error('Your browser could not create an image canvas. Try another browser.');
    if (mime === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, width, height); }
    ctx.drawImage(sourceBitmap, 0, 0, width, height);
    return new Promise((resolve, reject) => canvas.toBlob((blob) => {
      if (!blob) return reject(new Error('The browser could not encode this image.'));
      if (blob.type !== mime) return reject(new Error(`This browser does not support ${mime.replace('image/','').toUpperCase()} output. Choose another format.`));
      resolve(blob);
    }, mime, quality));
  }

  async function bestBlob(width, height, mime, maxBytes) {
    // PNG does not expose a lossy quality parameter; return its actual result and report if it misses the target.
    if (mime === 'image/png') return canvasBlob(width, height, mime);
    let low = 0.08, high = 0.96, best = null;
    for (let i = 0; i < 9; i++) {
      const q = (low + high) / 2;
      const blob = await canvasBlob(width, height, mime, q);
      if (!blob) throw new Error('The browser could not encode this image.');
      if (blob.size <= maxBytes) { best = blob; low = q; } else { high = q; }
    }
    if (!best) best = await canvasBlob(width, height, mime, 0.08);
    return best;
  }

  resizeButton.addEventListener('click', async () => {
    if (!sourceBitmap) return;
    const kb = Number(target.value);
    if (!Number.isFinite(kb) || kb < 5 || kb > 2048) { status.textContent = 'Choose a target between 5KB and 2048KB.'; return; }
    let width, height;
    try {
      ({ width, height } = getDimensions());
    } catch (e) {
      status.textContent = e.message;
      return;
    }
    const mime = $('outputFormat').value;
    const maxBytes = Math.floor(kb * 1024);
    resizeButton.disabled = true;
    input.disabled = true;
    status.textContent = 'Compressing in your browser…';
    results.hidden = true;
    try {
      let blob = null;
      let finalWidth = width, finalHeight = height;
      // Reduce dimensions gradually only if quality adjustment alone cannot reach the requested maximum.
      for (let pass = 0; pass < 32; pass++) {
        blob = await bestBlob(finalWidth, finalHeight, mime, maxBytes);
        if (blob && blob.size <= maxBytes) break;
        const nextWidth = Math.round(finalWidth * 0.85);
        const nextHeight = Math.round(finalHeight * 0.85);
        // Keep the same scale on both axes. Stop before either side would fall below 160px.
        if (nextWidth < 160 || nextHeight < 160) break;
        finalWidth = nextWidth;
        finalHeight = nextHeight;
      }
      if (!blob) throw new Error('Compression failed. Try another image or format.');
      cleanupUrl(resultUrl); resultUrl = URL.createObjectURL(blob);
      $('resultPreview').src = resultUrl;
      const reached = blob.size <= maxBytes;
      $('resultDetails').textContent = `Output: ${bytesLabel(blob.size)} · ${finalWidth} × ${finalHeight}px · ${mime.replace('image/','').toUpperCase()}${reached ? ' · Within target' : ' · Target not reached'}`;
      $('downloadButton').href = resultUrl;
      const actualMime = blob.type || mime;
      const ext = actualMime === 'image/jpeg' ? 'jpg' : actualMime === 'image/png' ? 'png' : 'webp';
      const baseName = (sourceFile.name || 'photo').replace(/\.[^.]+$/, '').replace(/[^a-z0-9_-]+/gi, '-').replace(/^-+|-+$/g, '') || 'photo';
      $('downloadButton').download = `${baseName}-${kb}kb.${ext}`;
      results.hidden = false;
      status.textContent = reached ? `Finished. The image is within your ${kb}KB maximum.` : `The smallest result from the selected settings is still above ${kb}KB. Try a larger target or smaller dimensions.`;
    } catch (error) {
      status.textContent = error.message || 'Something went wrong while resizing the image.';
    } finally { resizeButton.disabled = false; input.disabled = false; }
  });

  window.addEventListener('beforeunload', () => { cleanupUrl(originalUrl); cleanupUrl(resultUrl); closeBitmap(); });
})();
