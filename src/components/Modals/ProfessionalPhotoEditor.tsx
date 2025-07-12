import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Camera, Upload, Circle, Square, ArrowRight, Type, Save, Undo, RotateCcw, ZoomIn, ZoomOut, Move, AlertTriangle, CheckCircle, Target, Zap, Droplets, Thermometer, SwitchCamera, FlashlightOff as FlashOff, Slash as FlashOn, RefreshCw } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import GlowingCard from '../UI/GlowingCard';
import { useToast } from '../../hooks/useToast';
import Toast from '../UI/Toast';

interface ProfessionalPhotoEditorProps {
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
  type: 'circle' | 'square' | 'arrow' | 'text' | 'defect' | 'warning' | 'ok' | 'moisture' | 'electrical';
  data: any;
  position: { x: number; y: number };
  size?: { width: number; height: number };
  color?: string;
  text?: string;
}

const ProfessionalPhotoEditor: React.FC<ProfessionalPhotoEditorProps> = ({ 
  isOpen, 
  onClose, 
  onSave 
}) => {
  const { t } = useLanguage();
  const { toastState, hideToast, showSuccess, showError, showInfo } = useToast();
  
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedTool, setSelectedTool] = useState<string>('circle');
  const [selectedColor, setSelectedColor] = useState('#ff0000');
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [lastPanPoint, setLastPanPoint] = useState({ x: 0, y: 0 });
  const [isCapturing, setIsCapturing] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [availableCameras, setAvailableCameras] = useState<MediaDeviceInfo[]>([]);
  const [currentCameraIndex, setCurrentCameraIndex] = useState(0);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Professional inspection tools matching the report format
  const tools = [
    { id: 'circle', icon: Circle, label: 'Circle Defect', color: '#ff0000', description: 'Highlight defective areas' },
    { id: 'square', icon: Square, label: 'Rectangle Area', color: '#ff8800', description: 'Mark inspection zones' },
    { id: 'arrow', icon: ArrowRight, label: 'Point Arrow', color: '#0066ff', description: 'Point to specific issues' },
    { id: 'text', icon: Type, label: 'Text Label', color: '#000000', description: 'Add measurement notes' },
    { id: 'warning', icon: AlertTriangle, label: 'Warning', color: '#ff0000', description: 'Critical issues' },
    { id: 'moisture', icon: Droplets, label: 'Moisture Issue', color: '#0066ff', description: 'Water damage/moisture' },
    { id: 'electrical', icon: Zap, label: 'Electrical Issue', color: '#ffaa00', description: 'Electrical problems' },
    { id: 'ok', icon: CheckCircle, label: 'OK Status', color: '#00aa00', description: 'Good condition' }
  ];

  // Professional color palette for inspections
  const colors = [
    '#ff0000', // Red - Critical defects
    '#ff8800', // Orange - Major issues  
    '#ffaa00', // Yellow - Minor issues
    '#00aa00', // Green - OK/Good condition
    '#0066ff', // Blue - Information/Moisture
    '#8800ff', // Purple - Special notes
    '#000000', // Black - Text
    '#ffffff'  // White - Highlights
  ];

  // Get available cameras on component mount
  useEffect(() => {
    const getCameras = async () => {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const cameras = devices.filter(device => device.kind === 'videoinput');
        setAvailableCameras(cameras);
        
        // Auto-select back camera if available, otherwise front camera
        const backCamera = cameras.find(camera => 
          camera.label.toLowerCase().includes('back') || 
          camera.label.toLowerCase().includes('rear') ||
          camera.label.toLowerCase().includes('environment')
        );
        
        if (backCamera) {
          const backIndex = cameras.indexOf(backCamera);
          setCurrentCameraIndex(backIndex);
          setFacingMode('environment');
        } else if (cameras.length > 0) {
          setCurrentCameraIndex(0);
          setFacingMode('user');
        }
      } catch (error) {
        console.error('Error getting cameras:', error);
      }
    };

    if (isOpen) {
      getCameras();
    }
  }, [isOpen]);

  const handleCameraCapture = async () => {
    try {
      setIsCapturing(true);
      showInfo('Starting Camera', 'Initializing camera...');
      
      // Stop any existing stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      let constraints: MediaStreamConstraints;

      // Try to use specific camera if available
      if (availableCameras.length > 0 && availableCameras[currentCameraIndex]) {
        constraints = {
          video: {
            deviceId: { exact: availableCameras[currentCameraIndex].deviceId },
            width: { ideal: 1920, max: 1920 },
            height: { ideal: 1080, max: 1080 },
            aspectRatio: { ideal: 16/9 }
          }
        };
      } else {
        // Fallback to facingMode
        constraints = {
          video: {
            facingMode: facingMode,
            width: { ideal: 1920, max: 1920 },
            height: { ideal: 1080, max: 1080 },
            aspectRatio: { ideal: 16/9 }
          }
        };
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        
        videoRef.current.onloadedmetadata = () => {
          setIsCapturing(true);
          showSuccess('Camera Ready', 'Camera is ready for photo capture.');
        };
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      setIsCapturing(false);
      
      // Try fallback options
      if (facingMode === 'environment') {
        showError('Back Camera Failed', 'Trying front camera...');
        setFacingMode('user');
        setTimeout(() => handleCameraCapture(), 1000);
      } else {
        showError('Camera Error', 'Unable to access camera. Please check permissions or use file upload.');
      }
    }
  };

  const switchCamera = async () => {
    if (availableCameras.length <= 1) {
      showError('No Other Cameras', 'Only one camera is available on this device.');
      return;
    }

    const nextIndex = (currentCameraIndex + 1) % availableCameras.length;
    setCurrentCameraIndex(nextIndex);
    
    // Determine facing mode based on camera label
    const nextCamera = availableCameras[nextIndex];
    const isBackCamera = nextCamera.label.toLowerCase().includes('back') || 
                        nextCamera.label.toLowerCase().includes('rear') ||
                        nextCamera.label.toLowerCase().includes('environment');
    
    setFacingMode(isBackCamera ? 'environment' : 'user');
    
    if (isCapturing) {
      await handleCameraCapture();
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;

    const canvas = document.createElement('canvas');
    const video = videoRef.current;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Flip image if using front camera
      if (facingMode === 'user') {
        ctx.scale(-1, 1);
        ctx.drawImage(video, -canvas.width, 0);
      } else {
        ctx.drawImage(video, 0, 0);
      }
      
      const imageData = canvas.toDataURL('image/jpeg', 0.9);
      setSelectedImage(imageData);
      
      // Stop camera stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      
      setIsCapturing(false);
      showSuccess('Photo Captured', 'Photo captured successfully. Ready for professional annotation.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCapturing(false);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
        setAnnotations([]);
        setZoom(1);
        setPan({ x: 0, y: 0 });
        showSuccess('Image Uploaded', 'Image ready for professional annotation.');
      };
      reader.readAsDataURL(file);
    }
  };

  const getRelativePosition = (e: React.MouseEvent | React.TouchEvent) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    
    const rect = svgRef.current.getBoundingClientRect();
    let clientX, clientY;
    
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    const x = (clientX - rect.left - pan.x) / zoom;
    const y = (clientY - rect.top - pan.y) / zoom;
    
    return { x, y };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    
    if (selectedTool === 'move') {
      setIsPanning(true);
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      setLastPanPoint({ x: clientX, y: clientY });
      return;
    }

    const pos = getRelativePosition(e);
    setIsDrawing(true);
    setStartPoint(pos);

    if (selectedTool === 'text') {
      const text = prompt('Enter measurement or inspection note:');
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
        showSuccess('Text Added', 'Inspection note has been added to the photo.');
      }
      setIsDrawing(false);
    } else if (['warning', 'moisture', 'electrical', 'ok'].includes(selectedTool)) {
      const tool = tools.find(t => t.id === selectedTool);
      const newAnnotation: Annotation = {
        id: Date.now().toString(),
        type: selectedTool as any,
        data: { marker: selectedTool },
        position: pos,
        color: tool?.color || selectedColor
      };
      setAnnotations(prev => [...prev, newAnnotation]);
      showSuccess('Marker Added', `${tool?.label} marker has been added to the photo.`);
      setIsDrawing(false);
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    
    if (isPanning) {
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      const deltaX = clientX - lastPanPoint.x;
      const deltaY = clientY - lastPanPoint.y;
      setPan(prev => ({ x: prev.x + deltaX, y: prev.y + deltaY }));
      setLastPanPoint({ x: clientX, y: clientY });
      return;
    }
  };

  const stopDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    
    if (isPanning) {
      setIsPanning(false);
      return;
    }

    if (!isDrawing || !startPoint) return;
    
    const endPos = getRelativePosition(e);
    setIsDrawing(false);

    if (selectedTool === 'circle') {
      const radius = Math.sqrt(
        Math.pow(endPos.x - startPoint.x, 2) + Math.pow(endPos.y - startPoint.y, 2)
      );
      
      const newAnnotation: Annotation = {
        id: Date.now().toString(),
        type: 'circle',
        data: { radius, center: startPoint },
        position: startPoint,
        color: selectedColor
      };
      setAnnotations(prev => [...prev, newAnnotation]);
      showSuccess('Circle Added', 'Defect circle has been marked on the photo.');
    } else if (selectedTool === 'square') {
      const width = Math.abs(endPos.x - startPoint.x);
      const height = Math.abs(endPos.y - startPoint.y);
      
      const newAnnotation: Annotation = {
        id: Date.now().toString(),
        type: 'square',
        data: { width, height },
        position: {
          x: Math.min(startPoint.x, endPos.x),
          y: Math.min(startPoint.y, endPos.y)
        },
        size: { width, height },
        color: selectedColor
      };
      setAnnotations(prev => [...prev, newAnnotation]);
      showSuccess('Rectangle Added', 'Inspection area has been marked on the photo.');
    } else if (selectedTool === 'arrow') {
      const newAnnotation: Annotation = {
        id: Date.now().toString(),
        type: 'arrow',
        data: { start: startPoint, end: endPos },
        position: startPoint,
        color: selectedColor
      };
      setAnnotations(prev => [...prev, newAnnotation]);
      showSuccess('Arrow Added', 'Pointer arrow has been added to the photo.');
    }

    setStartPoint(null);
  };

  const handleSave = () => {
    if (!selectedImage) {
      showError('No Image', 'Please capture or upload an image first.');
      return;
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx || !imageRef.current) return;

    canvas.width = imageRef.current.naturalWidth;
    canvas.height = imageRef.current.naturalHeight;

    // Draw the original image
    ctx.drawImage(imageRef.current, 0, 0);

    // Draw annotations with professional styling
    annotations.forEach(annotation => {
      ctx.strokeStyle = annotation.color || '#ff0000';
      ctx.fillStyle = annotation.color || '#ff0000';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const scaleX = canvas.width / (imageRef.current?.clientWidth || 1);
      const scaleY = canvas.height / (imageRef.current?.clientHeight || 1);

      switch (annotation.type) {
        case 'circle':
          const radius = annotation.data.radius * scaleX;
          const center = {
            x: annotation.data.center.x * scaleX,
            y: annotation.data.center.y * scaleY
          };
          ctx.beginPath();
          ctx.arc(center.x, center.y, radius, 0, 2 * Math.PI);
          ctx.stroke();
          break;
          
        case 'square':
          const x = annotation.position.x * scaleX;
          const y = annotation.position.y * scaleY;
          const width = (annotation.size?.width || 0) * scaleX;
          const height = (annotation.size?.height || 0) * scaleY;
          ctx.strokeRect(x, y, width, height);
          break;
          
        case 'arrow':
          const start = {
            x: annotation.data.start.x * scaleX,
            y: annotation.data.start.y * scaleY
          };
          const end = {
            x: annotation.data.end.x * scaleX,
            y: annotation.data.end.y * scaleY
          };
          
          // Draw arrow line
          ctx.beginPath();
          ctx.moveTo(start.x, start.y);
          ctx.lineTo(end.x, end.y);
          ctx.stroke();
          
          // Draw arrowhead
          const angle = Math.atan2(end.y - start.y, end.x - start.x);
          const arrowLength = 20;
          ctx.beginPath();
          ctx.moveTo(end.x, end.y);
          ctx.lineTo(
            end.x - arrowLength * Math.cos(angle - Math.PI / 6),
            end.y - arrowLength * Math.sin(angle - Math.PI / 6)
          );
          ctx.moveTo(end.x, end.y);
          ctx.lineTo(
            end.x - arrowLength * Math.cos(angle + Math.PI / 6),
            end.y - arrowLength * Math.sin(angle + Math.PI / 6)
          );
          ctx.stroke();
          break;
          
        case 'text':
          ctx.font = `${24 * scaleX}px Arial`;
          ctx.fillText(
            annotation.text || '', 
            annotation.position.x * scaleX, 
            annotation.position.y * scaleY
          );
          break;
          
        case 'warning':
          // Draw warning triangle
          const warningSize = 30 * scaleX;
          const wx = annotation.position.x * scaleX;
          const wy = annotation.position.y * scaleY;
          
          ctx.beginPath();
          ctx.moveTo(wx, wy - warningSize);
          ctx.lineTo(wx - warningSize, wy + warningSize);
          ctx.lineTo(wx + warningSize, wy + warningSize);
          ctx.closePath();
          ctx.fill();
          
          // Add exclamation mark
          ctx.fillStyle = '#ffffff';
          ctx.font = `${20 * scaleX}px Arial`;
          ctx.textAlign = 'center';
          ctx.fillText('!', wx, wy + 5);
          ctx.textAlign = 'start';
          break;
          
        case 'moisture':
          // Draw moisture droplet
          const dropSize = 20 * scaleX;
          const dx = annotation.position.x * scaleX;
          const dy = annotation.position.y * scaleY;
          
          ctx.beginPath();
          ctx.arc(dx, dy + dropSize/2, dropSize/2, 0, Math.PI);
          ctx.bezierCurveTo(
            dx - dropSize/2, dy,
            dx + dropSize/2, dy,
            dx, dy - dropSize/2
          );
          ctx.fill();
          break;
          
        case 'electrical':
          // Draw lightning bolt
          const boltSize = 25 * scaleX;
          const ex = annotation.position.x * scaleX;
          const ey = annotation.position.y * scaleY;
          
          ctx.beginPath();
          ctx.moveTo(ex - boltSize/3, ey - boltSize);
          ctx.lineTo(ex + boltSize/3, ey - boltSize/3);
          ctx.lineTo(ex - boltSize/6, ey - boltSize/3);
          ctx.lineTo(ex + boltSize/3, ey + boltSize);
          ctx.lineTo(ex - boltSize/3, ey + boltSize/3);
          ctx.lineTo(ex + boltSize/6, ey + boltSize/3);
          ctx.closePath();
          ctx.fill();
          break;
          
        case 'ok':
          // Draw checkmark circle
          const checkSize = 25 * scaleX;
          const cx = annotation.position.x * scaleX;
          const cy = annotation.position.y * scaleY;
          
          ctx.beginPath();
          ctx.arc(cx, cy, checkSize, 0, 2 * Math.PI);
          ctx.fill();
          
          // Draw checkmark
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3 * scaleX;
          ctx.beginPath();
          ctx.moveTo(cx - checkSize/2, cy);
          ctx.lineTo(cx - checkSize/4, cy + checkSize/3);
          ctx.lineTo(cx + checkSize/2, cy - checkSize/3);
          ctx.stroke();
          break;
      }
    });

    const annotatedImage = canvas.toDataURL('image/jpeg', 0.9);
    
    const result: AnnotatedPhoto = {
      id: Date.now().toString(),
      originalUrl: selectedImage,
      annotatedUrl: annotatedImage,
      thumbnail: annotatedImage,
      annotations,
      caption: `Professional inspection photo ${new Date().toLocaleTimeString()}`
    };
    
    if (onSave) {
      onSave(result);
    }
    
    showSuccess('Photo Saved', 'Professional annotated photo has been saved successfully.');
    handleClear();
    onClose();
  };

  const handleClear = () => {
    setSelectedImage(null);
    setAnnotations([]);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    stopCamera();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleZoomIn = () => setZoom(prev => Math.min(prev * 1.2, 3));
  const handleZoomOut = () => setZoom(prev => Math.max(prev / 1.2, 0.5));
  const handleResetView = () => { setZoom(1); setPan({ x: 0, y: 0 }); };
  const undoLastAnnotation = () => {
    if (annotations.length > 0) {
      setAnnotations(prev => prev.slice(0, -1));
      showSuccess('Annotation Undone', 'Last annotation has been removed.');
    }
  };
  const clearAnnotations = () => {
    setAnnotations([]);
    showSuccess('Annotations Cleared', 'All annotations have been removed.');
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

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
                      Professional Inspection Photo Editor
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      Capture and annotate photos with professional inspection tools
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
                  {/* Professional Toolbar */}
                  <div className="lg:col-span-1 space-y-6">
                    {/* Image Source */}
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

                        {/* Camera Controls */}
                        {availableCameras.length > 1 && (
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={switchCamera}
                            className="w-full flex items-center justify-center space-x-2 p-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-600 transition-colors"
                          >
                            <SwitchCamera className="h-4 w-4" />
                            <span className="text-xs">
                              {facingMode === 'environment' ? 'Back Camera' : 'Front Camera'}
                            </span>
                          </motion.button>
                        )}
                      </div>
                    </div>

                    {/* Professional Tools */}
                    <div>
                      <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                        Professional Tools
                      </h3>
                      <div className="space-y-2">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setSelectedTool('move')}
                          className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-all ${
                            selectedTool === 'move'
                              ? 'bg-blue-500 text-white'
                              : 'bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-600'
                          }`}
                        >
                          <Move className="h-5 w-5" />
                          <div className="text-left">
                            <div className="font-medium text-sm">Pan & Zoom</div>
                            <div className="text-xs opacity-75">Navigate image</div>
                          </div>
                        </motion.button>
                        
                        {tools.map((tool) => (
                          <motion.button
                            key={tool.id}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => {
                              setSelectedTool(tool.id);
                              setSelectedColor(tool.color);
                            }}
                            className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-all ${
                              selectedTool === tool.id
                                ? 'bg-primary-500 text-white'
                                : 'bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-600'
                            }`}
                          >
                            <tool.icon className="h-5 w-5" style={{ color: selectedTool === tool.id ? 'white' : tool.color }} />
                            <div className="text-left">
                              <div className="font-medium text-sm">{tool.label}</div>
                              <div className="text-xs opacity-75">{tool.description}</div>
                            </div>
                          </motion.button>
                        ))}
                      </div>
                    </div>

                    {/* Professional Colors */}
                    <div>
                      <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                        Inspection Colors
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
                        <RotateCcw className="h-4 w-4" />
                        <span className="text-sm">Clear Annotations</span>
                      </motion.button>
                    </div>
                  </div>

                  {/* Professional Canvas Area */}
                  <div className="lg:col-span-3">
                    <div className="bg-gray-100 dark:bg-dark-700 rounded-lg p-4 min-h-[600px] flex items-center justify-center overflow-hidden">
                      {/* Camera View */}
                      {isCapturing && (
                        <div className="relative w-full h-full">
                          <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className="w-full h-full object-cover rounded-lg"
                            style={{ 
                              transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' 
                            }}
                          />
                          
                          {/* Camera Controls Overlay */}
                          <div className="absolute top-4 left-4 right-4 flex justify-between items-center">
                            <div className="bg-black/50 text-white px-3 py-1 rounded-lg text-sm">
                              {facingMode === 'environment' ? 'Back Camera' : 'Front Camera'}
                            </div>
                            
                            {availableCameras.length > 1 && (
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={switchCamera}
                                className="bg-black/50 text-white p-2 rounded-lg"
                              >
                                <SwitchCamera className="h-5 w-5" />
                              </motion.button>
                            )}
                          </div>
                          
                          {/* Capture Controls */}
                          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-4">
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={capturePhoto}
                              className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg"
                            >
                              <div className="w-12 h-12 bg-red-500 rounded-full"></div>
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={stopCamera}
                              className="px-4 py-2 bg-gray-800 text-white rounded-lg"
                            >
                              Cancel
                            </motion.button>
                          </div>
                        </div>
                      )}

                      {/* Professional Image Editor */}
                      {selectedImage && !isCapturing ? (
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
                              alt="Inspection Photo"
                              className="max-w-full max-h-[500px] object-contain rounded-lg"
                              draggable={false}
                            />
                            
                            {/* Professional SVG Overlay for Annotations */}
                            <svg
                              ref={svgRef}
                              className="absolute inset-0 w-full h-full"
                              onMouseDown={startDrawing}
                              onMouseMove={draw}
                              onMouseUp={stopDrawing}
                              onMouseLeave={stopDrawing}
                              onTouchStart={startDrawing}
                              onTouchMove={draw}
                              onTouchEnd={stopDrawing}
                              style={{ cursor: selectedTool === 'move' ? 'move' : 'crosshair' }}
                            >
                              {/* Professional annotations */}
                              {annotations.map((annotation) => {
                                switch (annotation.type) {
                                  case 'circle':
                                    const radius = annotation.data.radius;
                                    const center = annotation.data.center;
                                    return (
                                      <circle
                                        key={annotation.id}
                                        cx={center.x}
                                        cy={center.y}
                                        r={radius}
                                        stroke={annotation.color}
                                        strokeWidth="4"
                                        fill="none"
                                        strokeDasharray="none"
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
                                        strokeWidth="4"
                                        fill="none"
                                      />
                                    );
                                  case 'arrow':
                                    const start = annotation.data.start;
                                    const end = annotation.data.end;
                                    const angle = Math.atan2(end.y - start.y, end.x - start.x);
                                    const arrowLength = 15;
                                    return (
                                      <g key={annotation.id}>
                                        <line
                                          x1={start.x}
                                          y1={start.y}
                                          x2={end.x}
                                          y2={end.y}
                                          stroke={annotation.color}
                                          strokeWidth="4"
                                          markerEnd="url(#arrowhead)"
                                        />
                                        <polygon
                                          points={`${end.x},${end.y} ${end.x - arrowLength * Math.cos(angle - Math.PI / 6)},${end.y - arrowLength * Math.sin(angle - Math.PI / 6)} ${end.x - arrowLength * Math.cos(angle + Math.PI / 6)},${end.y - arrowLength * Math.sin(angle + Math.PI / 6)}`}
                                          fill={annotation.color}
                                        />
                                      </g>
                                    );
                                  case 'text':
                                    return (
                                      <text
                                        key={annotation.id}
                                        x={annotation.position.x}
                                        y={annotation.position.y}
                                        fill={annotation.color}
                                        fontSize="16"
                                        fontFamily="Arial"
                                        fontWeight="bold"
                                      >
                                        {annotation.text}
                                      </text>
                                    );
                                  case 'warning':
                                    return (
                                      <g key={annotation.id}>
                                        <polygon
                                          points={`${annotation.position.x},${annotation.position.y - 20} ${annotation.position.x - 20},${annotation.position.y + 20} ${annotation.position.x + 20},${annotation.position.y + 20}`}
                                          fill={annotation.color}
                                          stroke="#ffffff"
                                          strokeWidth="2"
                                        />
                                        <text
                                          x={annotation.position.x}
                                          y={annotation.position.y + 5}
                                          fill="#ffffff"
                                          fontSize="16"
                                          fontFamily="Arial"
                                          fontWeight="bold"
                                          textAnchor="middle"
                                        >
                                          !
                                        </text>
                                      </g>
                                    );
                                  case 'moisture':
                                    return (
                                      <g key={annotation.id}>
                                        <path
                                          d={`M ${annotation.position.x} ${annotation.position.y - 15} Q ${annotation.position.x - 10} ${annotation.position.y} ${annotation.position.x} ${annotation.position.y + 10} Q ${annotation.position.x + 10} ${annotation.position.y} ${annotation.position.x} ${annotation.position.y - 15}`}
                                          fill={annotation.color}
                                          stroke="#ffffff"
                                          strokeWidth="2"
                                        />
                                      </g>
                                    );
                                  case 'electrical':
                                    return (
                                      <g key={annotation.id}>
                                        <path
                                          d={`M ${annotation.position.x - 8} ${annotation.position.y - 15} L ${annotation.position.x + 8} ${annotation.position.y - 5} L ${annotation.position.x - 2} ${annotation.position.y - 5} L ${annotation.position.x + 8} ${annotation.position.y + 15} L ${annotation.position.x - 8} ${annotation.position.y + 5} L ${annotation.position.x + 2} ${annotation.position.y + 5} Z`}
                                          fill={annotation.color}
                                          stroke="#ffffff"
                                          strokeWidth="2"
                                        />
                                      </g>
                                    );
                                  case 'ok':
                                    return (
                                      <g key={annotation.id}>
                                        <circle
                                          cx={annotation.position.x}
                                          cy={annotation.position.y}
                                          r="15"
                                          fill={annotation.color}
                                          stroke="#ffffff"
                                          strokeWidth="2"
                                        />
                                        <path
                                          d={`M ${annotation.position.x - 8} ${annotation.position.y} L ${annotation.position.x - 3} ${annotation.position.y + 5} L ${annotation.position.x + 8} ${annotation.position.y - 5}`}
                                          stroke="#ffffff"
                                          strokeWidth="3"
                                          fill="none"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                        />
                                      </g>
                                    );
                                  default:
                                    return null;
                                }
                              })}
                            </svg>
                          </div>
                        </div>
                      ) : !isCapturing ? (
                        <div className="text-center">
                          <Camera className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                          <p className="text-gray-600 dark:text-gray-400 mb-2">
                            No inspection photo selected
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-500">
                            Upload an image or take a photo to start professional annotation
                          </p>
                        </div>
                      ) : null}
                    </div>

                    {/* Professional Bottom Actions */}
                    {selectedImage && !isCapturing && (
                      <div className="flex justify-between items-center mt-4">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          <span className="font-medium">Tool:</span> {tools.find(t => t.id === selectedTool)?.label || selectedTool}
                          <span className="ml-4 font-medium">Annotations:</span> {annotations.length}
                          <span className="ml-4 font-medium">Zoom:</span> {Math.round(zoom * 100)}%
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
                            className="flex items-center space-x-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors shadow-lg"
                          >
                            <Save className="h-4 w-4" />
                            <span>Save Professional Annotation</span>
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

      {/* Toast Notifications */}
      <Toast
        isVisible={toastState.isVisible}
        onClose={hideToast}
        type={toastState.type}
        title={toastState.title}
        message={toastState.message}
        duration={toastState.duration}
      />
    </AnimatePresence>
  );
};

export default ProfessionalPhotoEditor;