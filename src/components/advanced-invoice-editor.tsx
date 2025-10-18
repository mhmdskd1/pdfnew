import React, { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { 
  Move, 
  Type, 
  AlignLeft, 
  AlignCenter, 
  AlignRight,
  Bold,
  Italic,
  Plus,
  Trash2,
  Save,
  Undo,
  Redo
} from 'lucide-react';

export interface EditableElement {
  id: string;
  type: 'text' | 'heading' | 'image' | 'table' | 'line';
  content: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  fontSize: number;
  fontFamily: string;
  fontWeight: 'normal' | 'bold';
  fontStyle: 'normal' | 'italic';
  textAlign: 'left' | 'center' | 'right';
  color: string;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  rotation?: number;
}

interface AdvancedInvoiceEditorProps {
  elements: EditableElement[];
  onElementsChange: (elements: EditableElement[]) => void;
  canvasWidth?: number;
  canvasHeight?: number;
  onSave?: () => void;
}

export const AdvancedInvoiceEditor: React.FC<AdvancedInvoiceEditorProps> = ({
  elements,
  onElementsChange,
  canvasWidth = 800,
  canvasHeight = 1123, // A4 ratio
  onSave
}) => {
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [dragData, setDragData] = useState<{ 
    isDragging: boolean;
    startX: number;
    startY: number;
    elementId: string | null;
  }>({ isDragging: false, startX: 0, startY: 0, elementId: null });
  const [history, setHistory] = useState<EditableElement[][]>([elements]);
  const [historyIndex, setHistoryIndex] = useState(0);
  
  const canvasRef = useRef<HTMLDivElement>(null);

  const selectedElement = elements.find(el => el.id === selectedElementId);

  // History management
  const saveToHistory = useCallback((newElements: EditableElement[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push([...newElements]);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [history, historyIndex]);

  const undo = () => {
    if (historyIndex > 0) {
      const previousElements = history[historyIndex - 1];
      onElementsChange([...previousElements]);
      setHistoryIndex(historyIndex - 1);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const nextElements = history[historyIndex + 1];
      onElementsChange([...nextElements]);
      setHistoryIndex(historyIndex + 1);
    }
  };

  // Element manipulation
  const updateElement = (id: string, updates: Partial<EditableElement>) => {
    const newElements = elements.map(el => 
      el.id === id ? { ...el, ...updates } : el
    );
    onElementsChange(newElements);
    saveToHistory(newElements);
  };

  const addElement = (type: EditableElement['type']) => {
    const newElement: EditableElement = {
      id: `element-${Date.now()}`,
      type,
      content: type === 'text' ? 'نص جديد' : type === 'heading' ? 'عنوان جديد' : '',
      x: 50,
      y: 50,
      width: 200,
      height: type === 'line' ? 2 : undefined,
      fontSize: type === 'heading' ? 18 : 12,
      fontFamily: 'Arial',
      fontWeight: 'normal',
      fontStyle: 'normal',
      textAlign: 'left',
      color: '#000000',
    };

    const newElements = [...elements, newElement];
    onElementsChange(newElements);
    saveToHistory(newElements);
    setSelectedElementId(newElement.id);
  };

  const deleteElement = (id: string) => {
    const newElements = elements.filter(el => el.id !== id);
    onElementsChange(newElements);
    saveToHistory(newElements);
    if (selectedElementId === id) {
      setSelectedElementId(null);
    }
  };

  // Drag and drop handlers
  const handleMouseDown = (e: React.MouseEvent, elementId: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    setDragData({
      isDragging: true,
      startX: e.clientX - rect.left,
      startY: e.clientY - rect.top,
      elementId,
    });
    setSelectedElementId(elementId);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragData.isDragging || !dragData.elementId) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const currentX = e.clientX - rect.left;
    const currentY = e.clientY - rect.top;
    
    const deltaX = currentX - dragData.startX;
    const deltaY = currentY - dragData.startY;

    const element = elements.find(el => el.id === dragData.elementId);
    if (!element) return;

    const newX = Math.max(0, Math.min(canvasWidth - element.width, element.x + deltaX));
    const newY = Math.max(0, Math.min(canvasHeight - 20, element.y + deltaY));

    updateElement(dragData.elementId, { x: newX, y: newY });

    setDragData(prev => ({
      ...prev,
      startX: currentX,
      startY: currentY,
    }));
  };

  const handleMouseUp = () => {
    setDragData({ isDragging: false, startX: 0, startY: 0, elementId: null });
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      setSelectedElementId(null);
    }
  };

  return (
    <div className="flex h-full gap-4">
      {/* Canvas */}
      <div className="flex-1 bg-gray-100 p-4 overflow-auto">
        <div className="mb-4 flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={undo}
            disabled={historyIndex <= 0}
          >
            <Undo className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={redo}
            disabled={historyIndex >= history.length - 1}
          >
            <Redo className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => addElement('text')}
          >
            <Type className="h-4 w-4 ml-1" />
            نص
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => addElement('heading')}
          >
            <Type className="h-4 w-4 ml-1" />
            عنوان
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => addElement('line')}
          >
            <div className="w-4 h-0.5 bg-current ml-1" />
            خط
          </Button>
          {onSave && (
            <Button size="sm" onClick={onSave}>
              <Save className="h-4 w-4 ml-1" />
              حفظ
            </Button>
          )}
        </div>

        <div
          ref={canvasRef}
          className="relative bg-white shadow-lg mx-auto"
          style={{
            width: canvasWidth,
            height: canvasHeight,
            cursor: dragData.isDragging ? 'grabbing' : 'default',
          }}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onClick={handleCanvasClick}
        >
          {elements.map((element) => (
            <div
              key={element.id}
              className={`absolute cursor-move border-2 transition-all ${
                selectedElementId === element.id
                  ? 'border-blue-500 bg-blue-50/20'
                  : 'border-transparent hover:border-gray-300'
              }`}
              style={{
                left: element.x,
                top: element.y,
                width: element.width,
                height: element.height,
                fontSize: element.fontSize,
                fontFamily: element.fontFamily,
                fontWeight: element.fontWeight,
                fontStyle: element.fontStyle,
                textAlign: element.textAlign,
                color: element.color,
                backgroundColor: element.backgroundColor,
                borderColor: element.borderColor,
                borderWidth: element.borderWidth,
                transform: element.rotation ? `rotate(${element.rotation}deg)` : undefined,
              }}
              onMouseDown={(e) => handleMouseDown(e, element.id)}
            >
              {element.type === 'line' ? (
                <div 
                  className="w-full bg-current"
                  style={{ height: element.height || 2 }}
                />
              ) : (
                <div className="w-full h-full p-1 overflow-hidden">
                  {element.content}
                </div>
              )}
              
              {selectedElementId === element.id && (
                <Button
                  size="icon"
                  variant="destructive"
                  className="absolute -top-2 -right-2 h-6 w-6"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteElement(element.id);
                  }}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Properties Panel */}
      <div className="w-80 bg-white border-l">
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="text-lg">
              {selectedElement ? 'تحرير العنصر' : 'خصائص العناصر'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 overflow-auto">
            {selectedElement ? (
              <>
                {/* Content */}
                {selectedElement.type !== 'line' && (
                  <div className="space-y-2">
                    <Label>المحتوى</Label>
                    <Input
                      value={selectedElement.content}
                      onChange={(e) => updateElement(selectedElement.id, { content: e.target.value })}
                    />
                  </div>
                )}

                {/* Position */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label>X</Label>
                    <Input
                      type="number"
                      value={selectedElement.x}
                      onChange={(e) => updateElement(selectedElement.id, { x: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Y</Label>
                    <Input
                      type="number"
                      value={selectedElement.y}
                      onChange={(e) => updateElement(selectedElement.id, { y: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                </div>

                {/* Size */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label>العرض</Label>
                    <Input
                      type="number"
                      value={selectedElement.width}
                      onChange={(e) => updateElement(selectedElement.id, { width: parseInt(e.target.value) || 100 })}
                    />
                  </div>
                  {selectedElement.type === 'line' && (
                    <div className="space-y-2">
                      <Label>السمك</Label>
                      <Input
                        type="number"
                        value={selectedElement.height || 2}
                        onChange={(e) => updateElement(selectedElement.id, { height: parseInt(e.target.value) || 2 })}
                      />
                    </div>
                  )}
                </div>

                {/* Typography */}
                {selectedElement.type !== 'line' && (
                  <>
                    <div className="space-y-2">
                      <Label>حجم الخط</Label>
                      <Slider
                        value={[selectedElement.fontSize]}
                        onValueChange={([value]) => updateElement(selectedElement.id, { fontSize: value })}
                        min={8}
                        max={72}
                        step={1}
                      />
                      <div className="text-center text-sm text-gray-500">{selectedElement.fontSize}px</div>
                    </div>

                    <div className="space-y-2">
                      <Label>نوع الخط</Label>
                      <Select
                        value={selectedElement.fontFamily}
                        onValueChange={(value) => updateElement(selectedElement.id, { fontFamily: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Arial">Arial</SelectItem>
                          <SelectItem value="Times New Roman">Times New Roman</SelectItem>
                          <SelectItem value="Helvetica">Helvetica</SelectItem>
                          <SelectItem value="Georgia">Georgia</SelectItem>
                          <SelectItem value="Verdana">Verdana</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>نمط الخط</Label>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant={selectedElement.fontWeight === 'bold' ? 'default' : 'outline'}
                          onClick={() => updateElement(selectedElement.id, { 
                            fontWeight: selectedElement.fontWeight === 'bold' ? 'normal' : 'bold' 
                          })}
                        >
                          <Bold className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant={selectedElement.fontStyle === 'italic' ? 'default' : 'outline'}
                          onClick={() => updateElement(selectedElement.id, { 
                            fontStyle: selectedElement.fontStyle === 'italic' ? 'normal' : 'italic' 
                          })}
                        >
                          <Italic className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>المحاذاة</Label>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant={selectedElement.textAlign === 'left' ? 'default' : 'outline'}
                          onClick={() => updateElement(selectedElement.id, { textAlign: 'left' })}
                        >
                          <AlignLeft className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant={selectedElement.textAlign === 'center' ? 'default' : 'outline'}
                          onClick={() => updateElement(selectedElement.id, { textAlign: 'center' })}
                        >
                          <AlignCenter className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant={selectedElement.textAlign === 'right' ? 'default' : 'outline'}
                          onClick={() => updateElement(selectedElement.id, { textAlign: 'right' })}
                        >
                          <AlignRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </>
                )}

                {/* Color */}
                <div className="space-y-2">
                  <Label>اللون</Label>
                  <Input
                    type="color"
                    value={selectedElement.color}
                    onChange={(e) => updateElement(selectedElement.id, { color: e.target.value })}
                  />
                </div>

                {/* Background Color */}
                {selectedElement.type !== 'line' && (
                  <div className="space-y-2">
                    <Label>لون الخلفية</Label>
                    <Input
                      type="color"
                      value={selectedElement.backgroundColor || '#ffffff'}
                      onChange={(e) => updateElement(selectedElement.id, { backgroundColor: e.target.value })}
                    />
                  </div>
                )}
              </>
            ) : (
              <div className="text-center text-gray-500 py-8">
                اختر عنصراً لتحريره أو أضف عنصراً جديداً
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};