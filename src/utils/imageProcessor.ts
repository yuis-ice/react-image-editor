import type { ImageState } from '../store/imageEditorStore';

export class ImageProcessor {
  static async loadImageFromFile(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const reader = new FileReader();

      reader.onload = (e) => {
        if (e.target?.result) {
          img.src = e.target.result as string;
        }
      };

      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load image'));
      
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }

  static createCanvas(width: number, height: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  static getImageData(image: HTMLImageElement): ImageData {
    const canvas = this.createCanvas(image.width, image.height);
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(image, 0, 0);
    return ctx.getImageData(0, 0, image.width, image.height);
  }

  static applyFilters(imageData: ImageData, state: ImageState): ImageData {
    let processedData = new ImageData(
      new Uint8ClampedArray(imageData.data),
      imageData.width,
      imageData.height
    );

    const { brightness, contrast, grayscale, sepia, blur, inverted } = state;

    // Apply basic filters (brightness, contrast, grayscale)
    if (brightness !== 0 || contrast !== 0 || grayscale > 0) {
      const data = new Uint8ClampedArray(processedData.data);

      for (let i = 0; i < data.length; i += 4) {
        let r = data[i];
        let g = data[i + 1];
        let b = data[i + 2];

        // Apply brightness
        if (brightness !== 0) {
          r += brightness;
          g += brightness;
          b += brightness;
        }

        // Apply contrast
        if (contrast !== 0) {
          const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));
          r = factor * (r - 128) + 128;
          g = factor * (g - 128) + 128;
          b = factor * (b - 128) + 128;
        }

        // Apply grayscale
        if (grayscale > 0) {
          const gray = 0.299 * r + 0.587 * g + 0.114 * b;
          const mixFactor = grayscale / 100;
          r = r * (1 - mixFactor) + gray * mixFactor;
          g = g * (1 - mixFactor) + gray * mixFactor;
          b = b * (1 - mixFactor) + gray * mixFactor;
        }

        // Clamp values
        data[i] = Math.max(0, Math.min(255, Math.round(r)));
        data[i + 1] = Math.max(0, Math.min(255, Math.round(g)));
        data[i + 2] = Math.max(0, Math.min(255, Math.round(b)));
      }

      processedData = new ImageData(data, processedData.width, processedData.height);
    }

    // Apply sepia
    if (sepia > 0) {
      processedData = this.applySepia(processedData, sepia / 100);
    }

    // Apply invert
    if (inverted) {
      processedData = this.applyInvert(processedData);
    }

    // Apply blur (computationally expensive, so apply last and only if needed)
    if (blur > 0) {
      processedData = this.applyBlur(processedData, blur);
    }

    return processedData;
  }

  static applySepia(imageData: ImageData, intensity: number = 1): ImageData {
    const data = new Uint8ClampedArray(imageData.data);
    
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      const sepiaR = (r * 0.393) + (g * 0.769) + (b * 0.189);
      const sepiaG = (r * 0.349) + (g * 0.686) + (b * 0.168);
      const sepiaB = (r * 0.272) + (g * 0.534) + (b * 0.131);

      data[i] = Math.min(255, r * (1 - intensity) + sepiaR * intensity);
      data[i + 1] = Math.min(255, g * (1 - intensity) + sepiaG * intensity);
      data[i + 2] = Math.min(255, b * (1 - intensity) + sepiaB * intensity);
    }

    return new ImageData(data, imageData.width, imageData.height);
  }

  static applyInvert(imageData: ImageData): ImageData {
    const data = new Uint8ClampedArray(imageData.data);
    
    for (let i = 0; i < data.length; i += 4) {
      data[i] = 255 - data[i];       // Red
      data[i + 1] = 255 - data[i + 1]; // Green
      data[i + 2] = 255 - data[i + 2]; // Blue
      // Alpha channel remains unchanged
    }

    return new ImageData(data, imageData.width, imageData.height);
  }

  static applyBlur(imageData: ImageData, radius: number = 1): ImageData {
    const { width, height } = imageData;
    const data = new Uint8ClampedArray(imageData.data);
    const output = new Uint8ClampedArray(imageData.data);

    const kernel = this.createGaussianKernel(radius);
    const kernelSize = kernel.length;
    const halfKernel = Math.floor(kernelSize / 2);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let r = 0, g = 0, b = 0, a = 0;
        let weightSum = 0;

        for (let ky = -halfKernel; ky <= halfKernel; ky++) {
          for (let kx = -halfKernel; kx <= halfKernel; kx++) {
            const pixelY = Math.max(0, Math.min(height - 1, y + ky));
            const pixelX = Math.max(0, Math.min(width - 1, x + kx));
            const pixelIndex = (pixelY * width + pixelX) * 4;
            const weight = kernel[ky + halfKernel][kx + halfKernel];

            r += data[pixelIndex] * weight;
            g += data[pixelIndex + 1] * weight;
            b += data[pixelIndex + 2] * weight;
            a += data[pixelIndex + 3] * weight;
            weightSum += weight;
          }
        }

        const outputIndex = (y * width + x) * 4;
        output[outputIndex] = r / weightSum;
        output[outputIndex + 1] = g / weightSum;
        output[outputIndex + 2] = b / weightSum;
        output[outputIndex + 3] = a / weightSum;
      }
    }

    return new ImageData(output, width, height);
  }

  private static createGaussianKernel(radius: number): number[][] {
    const size = 2 * radius + 1;
    const kernel: number[][] = [];
    const sigma = radius / 3;
    let sum = 0;

    for (let y = 0; y < size; y++) {
      kernel[y] = [];
      for (let x = 0; x < size; x++) {
        const distance = Math.sqrt((x - radius) ** 2 + (y - radius) ** 2);
        const value = Math.exp(-(distance ** 2) / (2 * sigma ** 2));
        kernel[y][x] = value;
        sum += value;
      }
    }

    // Normalize kernel
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        kernel[y][x] /= sum;
      }
    }

    return kernel;
  }

  static rotateImageData(imageData: ImageData, degrees: number): ImageData {
    const radians = (degrees * Math.PI) / 180;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);

    const { width, height } = imageData;
    
    // Calculate new dimensions
    const newWidth = Math.abs(width * cos) + Math.abs(height * sin);
    const newHeight = Math.abs(width * sin) + Math.abs(height * cos);
    
    const canvas = this.createCanvas(newWidth, newHeight);
    const ctx = canvas.getContext('2d')!;
    
    // Create temporary canvas for original image
    const tempCanvas = this.createCanvas(width, height);
    const tempCtx = tempCanvas.getContext('2d')!;
    tempCtx.putImageData(imageData, 0, 0);
    
    // Apply rotation
    ctx.translate(newWidth / 2, newHeight / 2);
    ctx.rotate(radians);
    ctx.drawImage(tempCanvas, -width / 2, -height / 2);
    
    return ctx.getImageData(0, 0, newWidth, newHeight);
  }

  static flipImageData(imageData: ImageData, flipX: boolean, flipY: boolean): ImageData {
    if (!flipX && !flipY) return imageData;

    const { width, height } = imageData;
    const canvas = this.createCanvas(width, height);
    const ctx = canvas.getContext('2d')!;
    
    // Create temporary canvas for original image
    const tempCanvas = this.createCanvas(width, height);
    const tempCtx = tempCanvas.getContext('2d')!;
    tempCtx.putImageData(imageData, 0, 0);
    
    // Apply flips
    ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
    ctx.drawImage(
      tempCanvas,
      flipX ? -width : 0,
      flipY ? -height : 0
    );
    
    return ctx.getImageData(0, 0, width, height);
  }

  static resizeImageData(imageData: ImageData, newWidth: number, newHeight: number): ImageData {
    const { width, height } = imageData;
    const canvas = this.createCanvas(width, height);
    const ctx = canvas.getContext('2d')!;
    ctx.putImageData(imageData, 0, 0);
    
    const newCanvas = this.createCanvas(newWidth, newHeight);
    const newCtx = newCanvas.getContext('2d')!;
    newCtx.drawImage(canvas, 0, 0, width, height, 0, 0, newWidth, newHeight);
    
    return newCtx.getImageData(0, 0, newWidth, newHeight);
  }

  static cropImageData(
    imageData: ImageData,
    x: number,
    y: number,
    width: number,
    height: number
  ): ImageData {
    const canvas = this.createCanvas(imageData.width, imageData.height);
    const ctx = canvas.getContext('2d')!;
    ctx.putImageData(imageData, 0, 0);
    
    const newCanvas = this.createCanvas(width, height);
    const newCtx = newCanvas.getContext('2d')!;
    newCtx.drawImage(canvas, x, y, width, height, 0, 0, width, height);
    
    return newCtx.getImageData(0, 0, width, height);
  }

  static downloadCanvas(canvas: HTMLCanvasElement, filename = 'edited-image.png') {
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
    });
  }

  static renderToCanvas(
    canvas: HTMLCanvasElement,
    imageData: ImageData,
    state: ImageState
  ): void {
    const ctx = canvas.getContext('2d')!;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Create temporary canvas for image
    const tempCanvas = this.createCanvas(imageData.width, imageData.height);
    const tempCtx = tempCanvas.getContext('2d')!;
    tempCtx.putImageData(imageData, 0, 0);
    
    // Save context state
    ctx.save();
    
    // Apply transformations
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    
    ctx.translate(centerX + state.x, centerY + state.y);
    
    if (state.rotation !== 0) {
      ctx.rotate((state.rotation * Math.PI) / 180);
    }
    
    if (state.flipX || state.flipY) {
      ctx.scale(state.flipX ? -1 : 1, state.flipY ? -1 : 1);
    }
    
    ctx.scale(state.scaleX, state.scaleY);
    
    // Draw image
    ctx.drawImage(
      tempCanvas,
      -imageData.width / 2,
      -imageData.height / 2
    );
    
    // Restore context state
    ctx.restore();
  }
}
