import { useEffect, useRef, useState } from "react";

interface IDrawingData {
  type: 'start' | 'draw' | 'end' | 'clear';
  offsetX: number;
  offsetY: number;
}

const Canvas = () => {
  const ws = useRef<WebSocket | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);

  const sendDrawingData = (data: IDrawingData) => {
    if (!ws.current) return;
    ws.current.send(JSON.stringify(data));
  };

  const clearCanvas = () => {
    const context = contextRef.current;
    const canvas = canvasRef.current;
    if (!context || !canvas) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    sendDrawingData({ type: 'clear', offsetX: 0, offsetY: 0 });
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { offsetX, offsetY } = e.nativeEvent;
    const context = contextRef.current;
    if (!context) return;
    context.beginPath();
    context.moveTo(offsetX, offsetY);
    context.lineTo(offsetX, offsetY);
    context.stroke();
    setIsDrawing(true);
    sendDrawingData({ type: 'start', offsetX, offsetY });
    e.preventDefault();
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const context = contextRef.current;
    if (!context) return;
    
    const { offsetX, offsetY } = e.nativeEvent;
    context.lineTo(offsetX, offsetY);
    context.stroke();
 
    sendDrawingData({ type: 'draw', offsetX, offsetY });
    e.preventDefault();
  };

  const stopDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const { offsetX, offsetY } = e.nativeEvent;
    const context = contextRef.current;
    if (!context) return;
    context.closePath();
    setIsDrawing(false);
    sendDrawingData({ type: 'end', offsetX, offsetY });
  };

  useEffect(() => {
    ws.current = new WebSocket("ws://localhost:8000/canvas");

    ws.current.onopen = () => {
      console.log("WebSocket connected");
    };
    ws.current.onclose = () => {
      console.log("WebSocket closed");
    };
    ws.current.onerror = (error) => {
      console.error("WebSocket error:", error);
    };
    ws.current.onmessage = (event) => {
      const drawingData = JSON.parse(event.data) as IDrawingData;
      console.log("Received drawing data:", drawingData);
      
      const context = contextRef.current;
      if (!context) return;

      if (drawingData.type === "start") {
        context.beginPath();
        context.moveTo(drawingData.offsetX, drawingData.offsetY);
        context.lineTo(drawingData.offsetX, drawingData.offsetY);
        context.stroke();
      } else if (drawingData.type === 'draw') {
        context.lineTo(drawingData.offsetX, drawingData.offsetY);
        context.stroke();
      } else if (drawingData.type === 'end') {
        context.closePath();
      } else if (drawingData.type === 'clear') {
        const canvas = canvasRef.current;
        if (canvas) {
          context.clearRect(0, 0, canvas.width, canvas.height);
        }
      }
    };

    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = 500;
      canvas.height = 500;
      const context = canvas.getContext("2d")!;
      context.lineCap = "round";
      context.strokeStyle = "black";
      context.lineWidth = 5;
      contextRef.current = context;
    }

    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, []);

  return (
    <div>
      <div className="mb-4">
        <button 
          onClick={clearCanvas}
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
        >
          Clear Canvas
        </button>
      </div>
      <canvas
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        className="border-2 box-border border-black"
        ref={canvasRef}
        onMouseLeave={stopDrawing}
      ></canvas>
    </div>
  );
};

export default Canvas;
