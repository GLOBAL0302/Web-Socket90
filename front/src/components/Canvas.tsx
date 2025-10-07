import { useEffect, useRef, useState } from "react";

const Canvas = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { offsetX, offsetY } = e.nativeEvent;
    const context = contextRef.current;
    if (!context) return;
    context.beginPath();
    context.moveTo(offsetX, offsetY);
    context.lineTo(offsetX, offsetY);
    context.stroke();
    setIsDrawing(true);
    e.preventDefault();
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const context = contextRef.current;
    if (!context) return;
    const { offsetX, offsetY } = e.nativeEvent;
    context.lineTo(offsetX, offsetY);
    context.stroke();
    e.preventDefault();
  };

  const stopDrawing = () => {
    const context = contextRef.current;
    if (!context) return;
    context.closePath();
    setIsDrawing(false);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      (canvas.width = 500), (canvas.height = 500);

      const context = canvas.getContext("2d")!;
      context.lineCap = "round";
      context.strokeStyle = "black";
      context.lineWidth = 5;

      contextRef.current = context;
    }
  }, []);

  return (
    <div>
      <canvas
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        className="border-2 box-border  border-black"
        ref={canvasRef}
        onMouseLeave={stopDrawing}
      ></canvas>
    </div>
  );
};

export default Canvas;
