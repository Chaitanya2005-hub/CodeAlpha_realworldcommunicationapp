import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  PencilIcon, 
  EraserIcon, 
  RectangleGroupIcon, 
  CircleIcon,
  CursorArrowRaysIcon,
  TrashIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';
import { useSocket } from '../../context/SocketContext';
import { fabric } from 'fabric';

const Whiteboard = ({ roomId }) => {
  const canvasRef = useRef(null);
  const [canvas, setCanvas] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentTool, setCurrentTool] = useState('pencil');
  const [currentColor, setCurrentColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(2);
  const [history, setHistory] = useState([]);
  const [historyStep, setHistoryStep] = useState(0);
  
  const { socket, sendWhiteboardData } = useSocket();

  const tools = [
    { id: 'pencil', icon: PencilIcon, label: 'Pencil' },
    { id: 'eraser', icon: EraserIcon, label: 'Eraser' },
    { id: 'rectangle', icon: RectangleGroupIcon, label: 'Rectangle' },
    { id: 'circle', icon: CircleIcon, label: 'Circle' },
    { id: 'select', icon: CursorArrowRaysIcon, label: 'Select' }
  ];

  const colors = [
    '#000000', '#FF0000', '#00FF00', '#0000FF', 
    '#FFFF00', '#FF00FF', '#00FFFF', '#FFFFFF',
    '#800080', '#FFA500', '#800000', '#008000'
  ];

  const brushSizes = [1, 2, 4, 8, 16, 32];

  useEffect(() => {
    if (canvasRef.current) {
      const fabricCanvas = new fabric.Canvas(canvasRef.current, {
        width: canvasRef.current.offsetWidth,
        height: canvasRef.current.offsetHeight,
        backgroundColor: '#ffffff',
        isDrawingMode: true,
        freeDrawingBrush: new fabric.PencilBrush(fabricCanvas)
      });

      fabricCanvas.freeDrawingBrush.width = brushSize;
      fabricCanvas.freeDrawingBrush.color = currentColor;

      setCanvas(fabricCanvas);

      // Handle canvas events
      fabricCanvas.on('path:created', (e) => {
        const drawData = {
          type: 'path',
          path: e.path.toObject(),
          tool: currentTool,
          color: currentColor,
          brushSize: brushSize
        };
        
        if (socket) {
          sendWhiteboardData(roomId, drawData);
        }
        
        saveToHistory();
      });

      fabricCanvas.on('object:modified', () => {
        saveToHistory();
      });

      // Handle window resize
      const handleResize = () => {
        const container = canvasRef.current.parentElement;
        fabricCanvas.setDimensions({
          width: container.offsetWidth,
          height: container.offsetHeight
        });
      };

      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        fabricCanvas.dispose();
      };
    }
  }, []);

  useEffect(() => {
    if (canvas) {
      canvas.isDrawingMode = currentTool === 'pencil' || currentTool === 'eraser';
      
      if (currentTool === 'eraser') {
        canvas.freeDrawingBrush = new fabric.EraserBrush(canvas);
        canvas.freeDrawingBrush.width = brushSize * 2;
      } else if (currentTool === 'pencil') {
        canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
        canvas.freeDrawingBrush.width = brushSize;
        canvas.freeDrawingBrush.color = currentColor;
      }
    }
  }, [currentTool, currentColor, brushSize, canvas]);

  useEffect(() => {
    if (socket) {
      socket.on('whiteboard-update', handleWhiteboardUpdate);
      
      return () => {
        socket.off('whiteboard-update', handleWhiteboardUpdate);
      };
    }
  }, [socket]);

  const handleWhiteboardUpdate = (data) => {
    if (canvas && data.drawData) {
      const { type, path, tool, color, brushSize } = data.drawData;
      
      if (type === 'path') {
        fabric.util.enlivenObjects([path], (objects) => {
          objects.forEach((obj) => {
            canvas.add(obj);
            canvas.renderAll();
          });
        });
      }
    }
  };

  const saveToHistory = useCallback(() => {
    if (canvas) {
      const canvasState = JSON.stringify(canvas.toJSON());
      const newHistory = history.slice(0, historyStep + 1);
      newHistory.push(canvasState);
      
      if (newHistory.length > 50) {
        newHistory.shift();
      }
      
      setHistory(newHistory);
      setHistoryStep(newHistory.length - 1);
    }
  }, [canvas, history, historyStep]);

  const undo = useCallback(() => {
    if (historyStep > 0) {
      const previousState = history[historyStep - 1];
      canvas.loadFromJSON(previousState, () => {
        canvas.renderAll();
        setHistoryStep(historyStep - 1);
      });
    }
  }, [canvas, history, historyStep]);

  const redo = useCallback(() => {
    if (historyStep < history.length - 1) {
      const nextState = history[historyStep + 1];
      canvas.loadFromJSON(nextState, () => {
        canvas.renderAll();
        setHistoryStep(historyStep + 1);
      });
    }
  }, [canvas, history, historyStep]);

  const clearCanvas = () => {
    if (canvas) {
      canvas.clear();
      canvas.backgroundColor = '#ffffff';
      canvas.renderAll();
      saveToHistory();
    }
  };

  const addShape = (shapeType) => {
    if (!canvas) return;

    let shape;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    switch (shapeType) {
      case 'rectangle':
        shape = new fabric.Rect({
          left: centerX - 50,
          top: centerY - 50,
          width: 100,
          height: 100,
          fill: 'transparent',
          stroke: currentColor,
          strokeWidth: brushSize
        });
        break;
      
      case 'circle':
        shape = new fabric.Circle({
          left: centerX - 50,
          top: centerY - 50,
          radius: 50,
          fill: 'transparent',
          stroke: currentColor,
          strokeWidth: brushSize
        });
        break;
      
      default:
        return;
    }

    canvas.add(shape);
    canvas.setActiveObject(shape);
    canvas.renderAll();
    saveToHistory();
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Toolbar */}
      <div className="glass-effect-dark border-b border-white/10 p-3">
        <div className="flex items-center justify-between">
          {/* Tools */}
          <div className="flex items-center space-x-2">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <motion.button
                  key={tool.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentTool(tool.id)}
                  className={`p-2 rounded-lg transition-all duration-300 ${
                    currentTool === tool.id
                      ? 'bg-gradient-to-r from-accent-cyan to-accent-purple text-white'
                      : 'glass-effect hover:bg-white/10 text-gray-300'
                  }`}
                  title={tool.label}
                >
                  <Icon className="w-4 h-4" />
                </motion.button>
              );
            })}
            
            <div className="w-px h-6 bg-white/20 mx-2"></div>
            
            {/* Actions */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={undo}
              disabled={historyStep <= 0}
              className="p-2 rounded-lg glass-effect hover:bg-white/10 text-gray-300 disabled:opacity-50"
              title="Undo"
            >
              <ArrowPathIcon className="w-4 h-4 transform rotate-180" />
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={redo}
              disabled={historyStep >= history.length - 1}
              className="p-2 rounded-lg glass-effect hover:bg-white/10 text-gray-300 disabled:opacity-50"
              title="Redo"
            >
              <ArrowPathIcon className="w-4 h-4" />
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={clearCanvas}
              className="p-2 rounded-lg glass-effect hover:bg-red-500/20 text-red-400"
              title="Clear"
            >
              <TrashIcon className="w-4 h-4" />
            </motion.button>
          </div>

          {/* Color and Size Controls */}
          <div className="flex items-center space-x-4">
            {/* Colors */}
            <div className="flex items-center space-x-2">
              {colors.map((color) => (
                <motion.button
                  key={color}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.8 }}
                  onClick={() => setCurrentColor(color)}
                  className={`w-6 h-6 rounded-full border-2 transition-all duration-200 ${
                    currentColor === color ? 'border-accent-cyan' : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>

            {/* Brush Size */}
            <div className="flex items-center space-x-2">
              <span className="text-gray-300 text-sm">Size:</span>
              {brushSizes.map((size) => (
                <motion.button
                  key={size}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setBrushSize(size)}
                  className={`px-2 py-1 rounded text-sm transition-all duration-200 ${
                    brushSize === size
                      ? 'bg-accent-cyan text-white'
                      : 'glass-effect hover:bg-white/10 text-gray-300'
                  }`}
                >
                  {size}
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Canvas Container */}
      <div className="flex-1 relative overflow-hidden">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
        />
        
        {/* Drawing indicator */}
        {isDrawing && (
          <div className="absolute top-4 right-4 px-3 py-1 bg-accent-cyan/20 border border-accent-cyan/50 rounded-full text-accent-cyan text-sm">
            Drawing...
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="glass-effect-dark border-t border-white/10 px-4 py-2">
        <div className="flex items-center justify-between text-xs text-gray-400">
          <span>Tool: {currentTool.charAt(0).toUpperCase() + currentTool.slice(1)}</span>
          <span>Color: {currentColor}</span>
          <span>Size: {brushSize}px</span>
          <span>Objects: {canvas?.getObjects().length || 0}</span>
        </div>
      </div>
    </div>
  );
};

export default Whiteboard;
