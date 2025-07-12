import React, { useState, useRef, useEffect } from 'react';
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
  Save,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Move
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import GlowingCard from '../UI/GlowingCard';

interface PhotoAnnotationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (annotatedPhoto: AnnotatedPhoto) => void;
}

interface AnnotatedPhoto {
  id: string;
  originalUrl: string;
  annotatedUrl?: string;
  thumbnail: string;
  annotations: Annotation[];
  caption?: string;
}

interface Annotation {
  id: string;
  type: 'pen' | 'circle' | 'square' | 'arrow' | 'text' | 'sticker' | 'emoji';
  data: any;
  position: { x: number; y: number };
  size?: { width: number; height: number };
  color?: string;
  text?: string;
}

const PhotoAnnotationModal: React.FC<PhotoAnnotationModalProps> = ({ isOpen, onClose, onSave }) => {
  const { t } = useLanguage();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedTool, setSelectedTool] = useState<string>('pen');
  const [selectedColor, setSelectedColor] = useState('#ff0000');
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPath, setCurrentPath] = useState<string>('');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [lastPanPoint, setLastPanPoint] = useState({ x: 0, y: 0 });
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const tools = [
    { id: 'pen', icon: Pen, label: 'Pen' },
    { id: 'circle', icon: Circle, label: 'Circle' },
    { id: 'square', icon: Square, label: 'Rectangle' },
    { id: 'arrow', icon: ArrowRight, label: 'Arrow' },
    { id: 'text', icon: Type, label: 'Text' },
    { id: 'sticker', icon: Sticker, label: 'Sticker' },
    { id: 'emoji', icon: Smile, label: 'Emoji' }
  ];

  const colors = [
    '#ff0000', '#00ff00', '#0000ff', '#ffff00', 
    '#ff00ff', '#00ffff', '#000000', '#ffffff',
    '#ff8800', '#8800ff', '#00ff88', '#ff0088'
  ];

  const stickers = ['⚠️', '✅', '❌', '⭐', '🔥', '💧', '⚡', '🔧', '📏', '🎯'];

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
        setAnnotations([]);
        setZoom(1);
        setPan({ x: 0, y: 0 });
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
          setAnnotations([]);
          setZoom(1);
          setPan({ x: 0, y: 0 });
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

  const getRelativePosition = (e: React.MouseEvent) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    
    const rect = svgRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - pan.x) / zoom;
    const y = (e.clientY - rect.top - pan.y) / zoom;
    
    return { x, y };
  };

  const startDrawing = (e: React.MouseEvent) => {
    if (selectedTool === 'move') {
      setIsPanning(true);
      setLastPanPoint({ x: e.clientX, y: e.clientY });
      return;
    }

    const pos = getRelativePosition(e);
    setIsDrawing(true);

    if (selectedTool === 'pen') {
      setCurrentPath(`M ${pos.x} ${pos.y}`);
    } else if (selectedTool === 'text') {
      const text = prompt('Enter text:');
      if (text) {
        const newAnnotation: Annotation = {
          id: Date.now().toString(),
          type: 'text',
          data: { text },
          position: pos,
          color: selectedColor,
          text
        };
        setAnnotations(prev => [...prev, newAnnotation]);
      }
    } else if (selectedTool === 'sticker' || selectedTool === 'emoji') {
      // Show sticker/emoji picker
      const sticker = stickers[Math.floor(Math.random() * stickers.length)];
      const newAnnotation: Annotation = {
        id: Date.now().toString(),
        type: selectedTool,
        data: { sticker },
        position: pos,
        text: sticker
      };
      setAnnotations(prev => [...prev, newAnnotation]);
    }
  };

  const draw = (e: React.MouseEvent) => {
    if (isPanning) {
      const deltaX = e.clientX - lastPanPoint.x;
      const deltaY = e.clientY - lastPanPoint.y;
      setPan(prev => ({ x: prev.x + deltaX, y: prev.y + deltaY }));
      setLastPanPoint({ x: e.clientX, y: e.clientY });
      return;
    }

    if (!isDrawing) return;
    
    const pos = getRelativePosition(e);

    if (selectedTool === 'pen') {
      setCurrentPath(prev => `${prev} L ${pos.x} ${pos.y}`);
    }
  };

  const stopDrawing = (e: React.MouseEvent) => {
    if (isPanning) {
      setIsPanning(false);
      return;
    }

    if (!isDrawing) return;
    
    const pos = getRelativePosition(e);
    setIsDrawing(false);

    if (selectedTool === 'pen' && currentPath) {
      const newAnnotation: Annotation = {
        id: Date.now().toString(),
        type: 'pen',
        data: { path: currentPath },
        position: { x: 0, y: 0 },
        color: selectedColor
      };
      setAnnotations(prev => [...prev, newAnnotation]);
      setCurrentPath('');
    } else if (selectedTool === 'circle' || selectedTool === 'square' || selectedTool === 'arrow') {
      const startPos = getRelativePosition({ clientX: e.clientX - (e.clientX - e.currentTarget.getBoundingClientRect().left), clientY: e.clientY - (e.clientY - e.currentTarget.getBoundingClientRect().top) } as any);
      const newAnnotation: Annotation = {
        id: Date.now().toString(),
        type: selectedTool,
        data: { startPos, endPos: pos },
        position: startPos,
        size: { width: Math.abs(pos.x - startPos.x), height: Math.abs(pos.y - startPos.y) },
        color: selectedColor
      };
      setAnnotations(prev => [...prev, newAnnotation]);
    }
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev * 1.2, 3));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev / 1.2, 0.5));
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const clearAnnotations = () => {
    setAnnotations([]);
  };

  const undoLastAnnotation = () => {
    setAnnotations(prev => prev.slice(0, -1));
  };

  const handleSave = () => {
    if (!selectedImage) return;

    // Create a canvas to combine image and annotations
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx || !imageRef.current) return;

    canvas.width = imageRef.current.naturalWidth;
    canvas.height = imageRef.current.naturalHeight;

    // Draw the original image
    ctx.drawImage(imageRef.current, 0, 0);

    // Draw annotations
    annotations.forEach(annotation => {
      ctx.strokeStyle = annotation.color || '#ff0000';
      ctx.fillStyle = annotation.color || '#ff0000';
      ctx.lineWidth = 3;

      switch (annotation.type) {
        case 'pen':
          if (annotation.data.path) {
            const path = new Path2D(annotation.data.path);
            ctx.stroke(path);
          }
          break;
        case 'circle':
          const radius = Math.min(annotation.size?.width || 0, annotation.size?.height || 0) / 2;
          ctx.beginPath();
          ctx.arc(annotation.position.x + radius, annotation.position.y + radius, radius, 0, 2 * Math.PI);
          ctx.stroke();
          break;
        case 'square':
          ctx.strokeRect(annotation.position.x, annotation.position.y, annotation.size?.width || 0, annotation.size?.height || 0);
          break;
        case 'text':
          ctx.font = '20px Arial';
          ctx.fillText(annotation.text || '', annotation.position.x, annotation.position.y);
          break;
        case 'sticker':
        case 'emoji':
          ctx.font = '30px Arial';
          ctx.fillText(annotation.text || '', annotation.position.x, annotation.position.y);
          break;
      }
    });

    const annotatedImage = canvas.toDataURL('image/jpeg', 0.8);
    
    const result: AnnotatedPhoto = {
      id: Date.now().toString(),
      originalUrl: selectedImage,
      annotatedUrl: annotatedImage,
      thumbnail: annotatedImage,
      annotations,
      caption: `Annotated photo ${new Date().toLocaleTimeString()}`
    };
    
    if (onSave) {
      onSave(result);
    }
    
    handleClear();
    onClose();
  };

  const handleClear = () => {
    setSelectedImage(null);
    setAnnotations([]);
    setCurrentPath('');
    setZoom(1);
    setPan({ x: 0, y: 0 });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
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
            className="w-full max-w-7xl max-h-[95vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <GlowingCard intensity="high">
              <div className="p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                      Photo Editor & Annotation
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      Take photos and add professional annotations for inspection reports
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
                        Image Source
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
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setSelectedTool('move')}
                          className={`flex flex-col items-center space-y-1 p-3 rounded-lg transition-all ${
                            selectedTool === 'move'
                              ? 'bg-blue-500 text-white'
                              : 'bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-600'
                          }`}
                        >
                          <Move className="h-5 w-5" />
                          <span className="text-xs font-medium">Move</span>
                        </motion.button>
                        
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
                        Color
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

                    {/* Stickers */}
                    {(selectedTool === 'sticker' || selectedTool === 'emoji') && (
                      <div>
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                          Stickers
                        </h3>
                        <div className="grid grid-cols-5 gap-2">
                          {stickers.map((sticker, index) => (
                            <motion.button
                              key={index}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => {
                                const newAnnotation: Annotation = {
                                  id: Date.now().toString(),
                                  type: selectedTool,
                                  data: { sticker },
                                  position: { x: 100, y: 100 },
                                  text: sticker
                                };
                                setAnnotations(prev => [...prev, newAnnotation]);
                              }}
                              className="w-8 h-8 flex items-center justify-center text-lg hover:bg-gray-100 dark:hover:bg-dark-600 rounded transition-colors"
                            >
                              {sticker}
                            </motion.button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* View Controls */}
                    <div>
                      <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                        View Controls
                      </h3>
                      <div className="space-y-2">
                        <div className="flex space-x-2">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleZoomIn}
                            className="flex-1 flex items-center justify-center p-2 bg-gray-100 dark:bg-dark-700 rounded hover:bg-gray-200 dark:hover:bg-dark-600 transition-colors"
                          >
                            <ZoomIn className="h-4 w-4" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleZoomOut}
                            className="flex-1 flex items-center justify-center p-2 bg-gray-100 dark:bg-dark-700 rounded hover:bg-gray-200 dark:hover:bg-dark-600 transition-colors"
                          >
                            <ZoomOut className="h-4 w-4" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleResetView}
                            className="flex-1 flex items-center justify-center p-2 bg-gray-100 dark:bg-dark-700 rounded hover:bg-gray-200 dark:hover:bg-dark-600 transition-colors"
                          >
                            <RotateCcw className="h-4 w-4" />
                          </motion.button>
                        </div>
                        <div className="text-center text-xs text-gray-500">
                          Zoom: {Math.round(zoom * 100)}%
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="space-y-2">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={undoLastAnnotation}
                        disabled={annotations.length === 0}
                        className="w-full flex items-center justify-center space-x-2 p-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <Undo className="h-4 w-4" />
                        <span className="text-sm">Undo Last</span>
                      </motion.button>
                      
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={clearAnnotations}
                        disabled={annotations.length === 0}
                        className="w-full flex items-center justify-center space-x-2 p-2 text-orange-600 dark:text-orange-400 hover:text-orange-800 dark:hover:text-orange-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <Palette className="h-4 w-4" />
                        <span className="text-sm">Clear Annotations</span>
                      </motion.button>
                      
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleClear}
                        className="w-full flex items-center justify-center space-x-2 p-2 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="text-sm">Clear All</span>
                      </motion.button>
                    </div>
                  </div>

                  {/* Canvas Area */}
                  <div className="lg:col-span-3">
                    <div className="bg-gray-100 dark:bg-dark-700 rounded-lg p-4 min-h-[600px] flex items-center justify-center overflow-hidden">
                      {selectedImage ? (
                        <div className="relative w-full h-full">
                          <div 
                            className="relative overflow-hidden rounded-lg"
                            style={{ 
                              transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`,
                              transformOrigin: 'center center'
                            }}
                          >
                            <img
                              ref={imageRef}
                              src={selectedImage}
                              alt="Selected"
                              className="max-w-full max-h-[500px] object-contain rounded-lg"
                              draggable={false}
                            />
                            
                            {/* SVG Overlay for Annotations */}
                            <svg
                              ref={svgRef}
                              className="absolute inset-0 w-full h-full cursor-crosshair"
                              onMouseDown={startDrawing}
                              onMouseMove={draw}
                              onMouseUp={stopDrawing}
                              onMouseLeave={stopDrawing}
                              style={{ cursor: selectedTool === 'move' ? 'move' : 'crosshair' }}
                            >
                              {/* Existing annotations */}
                              {annotations.map((annotation) => {
                                switch (annotation.type) {
                                  case 'pen':
                                    return (
                                      <path
                                        key={annotation.id}
                                        d={annotation.data.path}
                                        stroke={annotation.color}
                                        strokeWidth="3"
                                        fill="none"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                      />
                                    );
                                  case 'circle':
                                    const radius = Math.min(annotation.size?.width || 0, annotation.size?.height || 0) / 2;
                                    return (
                                      <circle
                                        key={annotation.id}
                                        cx={annotation.position.x + radius}
                                        cy={annotation.position.y + radius}
                                        r={radius}
                                        stroke={annotation.color}
                                        strokeWidth="3"
                                        fill="none"
                                      />
                                    );
                                  case 'square':
                                    return (
                                      <rect
                                        key={annotation.id}
                                        x={annotation.position.x}
                                        y={annotation.position.y}
                                        width={annotation.size?.width || 0}
                                        height={annotation.size?.height || 0}
                                        stroke={annotation.color}
                                        strokeWidth="3"
                                        fill="none"
                                      />
                                    );
                                  case 'text':
                                    return (
                                      <text
                                        key={annotation.id}
                                        x={annotation.position.x}
                                        y={annotation.position.y}
                                        fill={annotation.color}
                                        fontSize="20"
                                        fontFamily="Arial"
                                      >
                                        {annotation.text}
                                      </text>
                                    );
                                  case 'sticker':
                                  case 'emoji':
                                    return (
                                      <text
                                        key={annotation.id}
                                        x={annotation.position.x}
                                        y={annotation.position.y}
                                        fontSize="30"
                                        fontFamily="Arial"
                                      >
                                        {annotation.text}
                                      </text>
                                    );
                                  default:
                                    return null;
                                }
                              })}
                              
                              {/* Current drawing path */}
                              {isDrawing && selectedTool === 'pen' && currentPath && (
                                <path
                                  d={currentPath}
                                  stroke={selectedColor}
                                  strokeWidth="3"
                                  fill="none"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              )}
                            </svg>
                          </div>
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
                          Selected tool: <span className="font-medium">{tools.find(t => t.id === selectedTool)?.label || selectedTool}</span>
                          {selectedTool !== 'text' && selectedTool !== 'sticker' && selectedTool !== 'emoji' && selectedTool !== 'move' && (
                            <span> • Color: <span className="inline-block w-3 h-3 rounded-full ml-1" style={{ backgroundColor: selectedColor }}></span></span>
                          )}
                          <span> • Annotations: {annotations.length}</span>
                        </div>
                        
                        <div className="flex space-x-3">
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={onClose}
                            className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                          >
                            Cancel
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleSave}
                            className="flex items-center space-x-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                          >
                            <Save className="h-4 w-4" />
                            <span>Save Annotated Photo</span>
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

export default PhotoAnnotationModal;