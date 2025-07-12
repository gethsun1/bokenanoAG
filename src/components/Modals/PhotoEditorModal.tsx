import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Camera, 
  Upload, 
  Pen, 
  Circle, 
  Square, 
  ArrowRight, 
  Type, 
  Sticker, 
  Smile,
  Palette,
  Undo,
  Trash2,
  Save
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import GlowingCard from '../UI/GlowingCard';

interface PhotoEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (annotatedPhoto: string) => void;
}

const PhotoEditorModal: React.FC<PhotoEditorModalProps> = ({ isOpen, onClose, onSave }) => {
  const { t } = useLanguage();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedTool, setSelectedTool] = useState<string>('pen');
  const [selectedColor, setSelectedColor] = useState('#ff0000');
  const [isDrawing, setIsDrawing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const tools = [
    { id: 'pen', icon: Pen, label: t('editor.pen') },
    { id: 'circle', icon: Circle, label: t('editor.circle') },
    { id: 'square', icon: Square, label: t('editor.square') },
    { id: 'arrow', icon: ArrowRight, label: t('editor.arrow') },
    { id: 'text', icon: Type, label: t('editor.text') },
    { id: 'sticker', icon: Sticker, label: t('editor.sticker') },
    { id: 'emoji', icon: Smile, label: t('editor.emoji') }
  ];

  const colors = [
    '#ff0000', '#00ff00', '#0000ff', '#ffff00', 
    '#ff00ff', '#00ffff', '#000000', '#ffffff',
    '#ff8800', '#8800ff', '#00ff88', '#ff0088'
  ];

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCameraCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      
      // Create video element to capture frame
      const video = document.createElement('video');
      video.srcObject = stream;
      video.play();
      
      video.onloadedmetadata = () => {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        
        if (ctx) {
          ctx.drawImage(video, 0, 0);
          const imageData = canvas.toDataURL('image/jpeg', 0.8);
          setSelectedImage(imageData);
        }
        
        // Stop camera stream
        stream.getTracks().forEach(track => track.stop());
      };
    } catch (error) {
      console.error('Error accessing camera:', error);
      // Fallback to file upload
      fileInputRef.current?.click();
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    
    setIsDrawing(true);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.strokeStyle = selectedColor;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const handleSave = () => {
    if (!canvasRef.current || !imageRef.current) return;

    // Create a new canvas to combine image and annotations
    const combinedCanvas = document.createElement('canvas');
    const ctx = combinedCanvas.getContext('2d');
    if (!ctx) return;

    combinedCanvas.width = imageRef.current.naturalWidth;
    combinedCanvas.height = imageRef.current.naturalHeight;

    // Draw the original image
    ctx.drawImage(imageRef.current, 0, 0);

    // Draw the annotations (scaled to match original image size)
    const scaleX = imageRef.current.naturalWidth / canvasRef.current.width;
    const scaleY = imageRef.current.naturalHeight / canvasRef.current.height;
    
    ctx.save();
    ctx.scale(scaleX, scaleY);
    ctx.drawImage(canvasRef.current, 0, 0);
    ctx.restore();

    const annotatedImage = combinedCanvas.toDataURL('image/jpeg', 0.8);
    
    if (onSave) {
      onSave(annotatedImage);
    }
    
    handleClear();
    onClose();
  };

  const handleClear = () => {
    setSelectedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    }
  };

  const clearAnnotations = () => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="w-full max-w-6xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <GlowingCard intensity="high">
              <div className="p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {t('editor.title')}
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      Take photos and add annotations for inspection reports
                    </p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={onClose}
                    className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </motion.button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                  {/* Toolbar */}
                  <div className="lg:col-span-1 space-y-6">
                    {/* Image Upload */}
                    <div>
                      <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                        {t('editor.upload')}
                      </h3>
                      <div className="space-y-2">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full flex items-center justify-center space-x-2 p-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all"
                        >
                          <Upload className="h-5 w-5" />
                          <span className="text-sm font-medium">Upload Image</span>
                        </motion.button>
                        
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={handleCameraCapture}
                          className="w-full flex items-center justify-center space-x-2 p-3 bg-accent-500 text-white rounded-lg hover:bg-accent-600 transition-colors"
                        >
                          <Camera className="h-5 w-5" />
                          <span className="text-sm font-medium">Take Photo</span>
                        </motion.button>
                      </div>
                    </div>

                    {/* Tools */}
                    <div>
                      <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                        Annotation Tools
                      </h3>
                      <div className="grid grid-cols-2 gap-2">
                        {tools.map((tool) => (
                          <motion.button
                            key={tool.id}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setSelectedTool(tool.id)}
                            className={`flex flex-col items-center space-y-1 p-3 rounded-lg transition-all ${
                              selectedTool === tool.id
                                ? 'bg-primary-500 text-white'
                                : 'bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-600'
                            }`}
                          >
                            <tool.icon className="h-5 w-5" />
                            <span className="text-xs font-medium">{tool.label}</span>
                          </motion.button>
                        ))}
                      </div>
                    </div>

                    {/* Colors */}
                    <div>
                      <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                        {t('editor.color')}
                      </h3>
                      <div className="grid grid-cols-4 gap-2">
                        {colors.map((color) => (
                          <motion.button
                            key={color}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setSelectedColor(color)}
                            className={`w-8 h-8 rounded-full border-2 transition-all ${
                              selectedColor === color
                                ? 'border-gray-900 dark:border-white scale-110'
                                : 'border-gray-300 dark:border-gray-600'
                            }`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="space-y-2">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={clearAnnotations}
                        className="w-full flex items-center justify-center space-x-2 p-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                      >
                        <Undo className="h-4 w-4" />
                        <span className="text-sm">Clear Annotations</span>
                      </motion.button>
                      
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleClear}
                        className="w-full flex items-center justify-center space-x-2 p-2 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="text-sm">{t('editor.clear')}</span>
                      </motion.button>
                    </div>
                  </div>

                  {/* Canvas Area */}
                  <div className="lg:col-span-3">
                    <div className="bg-gray-100 dark:bg-dark-700 rounded-lg p-4 min-h-[500px] flex items-center justify-center">
                      {selectedImage ? (
                        <div className="relative max-w-full max-h-full">
                          <img
                            ref={imageRef}
                            src={selectedImage}
                            alt="Selected"
                            className="max-w-full max-h-[500px] object-contain rounded-lg"
                            onLoad={() => {
                              if (canvasRef.current && imageRef.current) {
                                const canvas = canvasRef.current;
                                const img = imageRef.current;
                                canvas.width = img.clientWidth;
                                canvas.height = img.clientHeight;
                              }
                            }}
                          />
                          <canvas
                            ref={canvasRef}
                            className="absolute inset-0 w-full h-full cursor-crosshair"
                            onMouseDown={startDrawing}
                            onMouseMove={draw}
                            onMouseUp={stopDrawing}
                            onMouseLeave={stopDrawing}
                          />
                        </div>
                      ) : (
                        <div className="text-center">
                          <Camera className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                          <p className="text-gray-600 dark:text-gray-400 mb-2">
                            No image selected
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-500">
                            Upload an image or take a photo to start annotating
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Bottom Actions */}
                    {selectedImage && (
                      <div className="flex justify-between items-center mt-4">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Selected tool: <span className="font-medium">{tools.find(t => t.id === selectedTool)?.label}</span>
                          {selectedTool !== 'text' && selectedTool !== 'sticker' && selectedTool !== 'emoji' && (
                            <span> • Color: <span className="inline-block w-3 h-3 rounded-full ml-1" style={{ backgroundColor: selectedColor }}></span></span>
                          )}
                        </div>
                        
                        <div className="flex space-x-3">
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={onClose}
                            className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                          >
                            {t('editor.cancel')}
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleSave}
                            className="flex items-center space-x-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                          >
                            <Save className="h-4 w-4" />
                            <span>{t('editor.save')}</span>
                          </motion.button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </GlowingCard>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PhotoEditorModal;