"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { fal } from "@fal-ai/client";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

interface FocalPoint {
  x: number;
  y: number;
}

interface AspectRatio {
  label: string;
  value: string;
  width: number;
  height: number;
}

const ASPECT_RATIOS: AspectRatio[] = [
  { label: "1:1", value: "1:1", width: 1, height: 1 },
  { label: "4:3", value: "4:3", width: 4, height: 3 },
  { label: "3:4", value: "3:4", width: 3, height: 4 },
  { label: "16:9", value: "16:9", width: 16, height: 9 },
  { label: "9:16", value: "9:16", width: 9, height: 16 },
  { label: "3:2", value: "3:2", width: 3, height: 2 },
  { label: "2:3", value: "2:3", width: 2, height: 3 },
];

function FalLogo({ className }: { className?: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 170 171" fill="none" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M109.571 0.690002C112.515 0.690002 114.874 3.08348 115.155 6.01352C117.665 32.149 138.466 52.948 164.603 55.458C167.534 55.7394 169.927 58.0985 169.927 61.042V110.255C169.927 113.198 167.534 115.557 164.603 115.839C138.466 118.349 117.665 139.148 115.155 165.283C114.874 168.213 112.515 170.607 109.571 170.607H60.3553C57.4116 170.607 55.0524 168.213 54.7709 165.283C52.2608 139.148 31.4601 118.349 5.32289 115.839C2.39266 115.557 -0.000976562 113.198 -0.000976562 110.255V61.042C-0.000976562 58.0985 2.39267 55.7394 5.3229 55.458C31.4601 52.948 52.2608 32.149 54.7709 6.01351C55.0524 3.08348 57.4116 0.690002 60.3553 0.690002H109.571ZM34.1182 85.5045C34.1182 113.776 57.0124 136.694 85.2539 136.694C113.495 136.694 136.39 113.776 136.39 85.5045C136.39 57.2332 113.495 34.3147 85.2539 34.3147C57.0124 34.3147 34.1182 57.2332 34.1182 85.5045Z"
        fill="currentColor"
      />
    </svg>
  );
}

const LANGUAGE_MAP: Record<string, string> = {
  nodejs: "javascript",
  javascript: "javascript",
  python: "python",
  bash: "bash",
  swift: "swift",
  kotlin: "kotlin",
  java: "java",
  dart: "dart",
};

const customStyle = {
  ...oneDark,
  'pre[class*="language-"]': {
    ...oneDark['pre[class*="language-"]'],
    background: "#0a0a0a",
    margin: 0,
    padding: "1rem",
    fontSize: "0.75rem",
    lineHeight: "1.6",
  },
  'code[class*="language-"]': {
    ...oneDark['code[class*="language-"]'],
    background: "transparent",
    fontSize: "0.75rem",
  },
};

function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lang = LANGUAGE_MAP[language] || language;

  return (
    <div className="relative group">
      <div className="absolute right-2 top-2 z-10">
        <button
          onClick={copyToClipboard}
          className="px-2 py-1 text-xs bg-[#1a1a1a] hover:bg-[#2a2a2a] text-muted-foreground transition-colors border border-border"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <div className="border border-border overflow-hidden">
        <SyntaxHighlighter
          language={lang}
          style={customStyle}
          showLineNumbers={code.split('\n').length > 5}
          wrapLines
          lineNumberStyle={{
            minWidth: "2.5em",
            paddingRight: "1em",
            color: "#4a4a4a",
            userSelect: "none",
          }}
        >
          {code}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}

const CODE_EXAMPLES = {
  nodejs: `import { fal } from "@fal-ai/client";

// Detect focal point
const result = await fal.subscribe("fal-ai/moondream3-preview/point", {
  input: {
    image_url: "https://example.com/your-image.jpg",
    prompt: "focal point",
  },
  logs: true,
  onQueueUpdate: (update) => {
    if (update.status === "IN_PROGRESS") {
      update.logs.map((log) => log.message).forEach(console.log);
    }
  },
});

// Get focal point coordinates (normalized 0-1)
const focalPoint = result.data.points[0];
console.log(\`Focal point: x=\${focalPoint.x}, y=\${focalPoint.y}\`);

// Calculate crop area centered on focal point
function calculateCrop(imageWidth, imageHeight, focalX, focalY, aspectRatio) {
  const [ratioW, ratioH] = aspectRatio.split(":").map(Number);
  const targetAspect = ratioW / ratioH;
  const imageAspect = imageWidth / imageHeight;

  let cropWidth, cropHeight;
  if (imageAspect > targetAspect) {
    cropHeight = imageHeight;
    cropWidth = cropHeight * targetAspect;
  } else {
    cropWidth = imageWidth;
    cropHeight = cropWidth / targetAspect;
  }

  let cropX = focalX * imageWidth - cropWidth / 2;
  let cropY = focalY * imageHeight - cropHeight / 2;

  cropX = Math.max(0, Math.min(cropX, imageWidth - cropWidth));
  cropY = Math.max(0, Math.min(cropY, imageHeight - cropHeight));

  return { x: cropX, y: cropY, width: cropWidth, height: cropHeight };
}

const crop = calculateCrop(1920, 1080, focalPoint.x, focalPoint.y, "1:1");`,

  python: `import fal_client

def on_queue_update(update):
    if isinstance(update, fal_client.InProgress):
        for log in update.logs:
            print(log["message"])

# Detect focal point
result = fal_client.subscribe(
    "fal-ai/moondream3-preview/point",
    arguments={
        "image_url": "https://example.com/your-image.jpg",
        "prompt": "focal point",
    },
    with_logs=True,
    on_queue_update=on_queue_update,
)

# Get focal point coordinates (normalized 0-1)
focal_point = result["points"][0]
print(f"Focal point: x={focal_point['x']}, y={focal_point['y']}")

# Calculate crop area centered on focal point
def calculate_crop(image_width, image_height, focal_x, focal_y, aspect_ratio):
    ratio_w, ratio_h = map(int, aspect_ratio.split(":"))
    target_aspect = ratio_w / ratio_h
    image_aspect = image_width / image_height

    if image_aspect > target_aspect:
        crop_height = image_height
        crop_width = crop_height * target_aspect
    else:
        crop_width = image_width
        crop_height = crop_width / target_aspect

    crop_x = focal_x * image_width - crop_width / 2
    crop_y = focal_y * image_height - crop_height / 2

    crop_x = max(0, min(crop_x, image_width - crop_width))
    crop_y = max(0, min(crop_y, image_height - crop_height))

    return {"x": int(crop_x), "y": int(crop_y), "width": int(crop_width), "height": int(crop_height)}

# Usage with Pillow
from PIL import Image

img = Image.open("your-image.jpg")
crop = calculate_crop(img.width, img.height, focal_point["x"], focal_point["y"], "1:1")
cropped = img.crop((crop["x"], crop["y"], crop["x"] + crop["width"], crop["y"] + crop["height"]))
cropped.save("cropped-image.jpg")`,

  swift: `import FalClient

let fal = FalClient.withEnvCredentials()

// Detect focal point
let result = try await fal.subscribe(
    to: "fal-ai/moondream3-preview/point",
    input: [
        "image_url": "https://example.com/your-image.jpg",
        "prompt": "focal point",
    ],
    includeLogs: true
) { update in
    if case let .inProgress(logs) = update {
        print(logs)
    }
}

// Get focal point coordinates
let focalPoint = result["points"][0]
print("Focal point: x=\\(focalPoint["x"]), y=\\(focalPoint["y"])")

// Calculate crop area
func calculateCrop(
    imageWidth: Int, imageHeight: Int,
    focalX: Double, focalY: Double,
    aspectRatio: (Int, Int)
) -> (x: Int, y: Int, width: Int, height: Int) {
    let targetAspect = Double(aspectRatio.0) / Double(aspectRatio.1)
    let imageAspect = Double(imageWidth) / Double(imageHeight)

    var cropWidth, cropHeight: Double
    if imageAspect > targetAspect {
        cropHeight = Double(imageHeight)
        cropWidth = cropHeight * targetAspect
    } else {
        cropWidth = Double(imageWidth)
        cropHeight = cropWidth / targetAspect
    }

    var cropX = focalX * Double(imageWidth) - cropWidth / 2
    var cropY = focalY * Double(imageHeight) - cropHeight / 2

    cropX = max(0, min(cropX, Double(imageWidth) - cropWidth))
    cropY = max(0, min(cropY, Double(imageHeight) - cropHeight))

    return (Int(cropX), Int(cropY), Int(cropWidth), Int(cropHeight))
}`,

  kotlin: `import ai.fal.client.kt

val fal = createFalClient()

// Detect focal point
val result = fal.subscribe(
    "fal-ai/moondream3-preview/point",
    mapOf(
        "image_url" to "https://example.com/your-image.jpg",
        "prompt" to "focal point"
    ),
    options = SubscribeOptions(logs = true)
) { update ->
    if (update is QueueStatus.InProgress) {
        println(update.logs)
    }
}

// Get focal point coordinates
val points = result["points"] as List<Map<String, Double>>
val focalPoint = points[0]
println("Focal point: x=\${focalPoint["x"]}, y=\${focalPoint["y"]}")

// Calculate crop area
fun calculateCrop(
    imageWidth: Int, imageHeight: Int,
    focalX: Double, focalY: Double,
    ratioW: Int, ratioH: Int
): Map<String, Int> {
    val targetAspect = ratioW.toDouble() / ratioH
    val imageAspect = imageWidth.toDouble() / imageHeight

    var cropWidth: Double
    var cropHeight: Double

    if (imageAspect > targetAspect) {
        cropHeight = imageHeight.toDouble()
        cropWidth = cropHeight * targetAspect
    } else {
        cropWidth = imageWidth.toDouble()
        cropHeight = cropWidth / targetAspect
    }

    var cropX = focalX * imageWidth - cropWidth / 2
    var cropY = focalY * imageHeight - cropHeight / 2

    cropX = maxOf(0.0, minOf(cropX, imageWidth - cropWidth))
    cropY = maxOf(0.0, minOf(cropY, imageHeight - cropHeight))

    return mapOf("x" to cropX.toInt(), "y" to cropY.toInt(), "width" to cropWidth.toInt(), "height" to cropHeight.toInt())
}`,

  java: `import ai.fal.client.*;
import ai.fal.client.queue.*;

var fal = FalClient.withEnvCredentials();

// Detect focal point
var input = Map.of(
    "image_url", "https://example.com/your-image.jpg",
    "prompt", "focal point"
);

var result = fal.subscribe("fal-ai/moondream3-preview/point",
    SubscribeOptions.<JsonObject>builder()
        .input(input)
        .logs(true)
        .resultType(JsonObject.class)
        .onQueueUpdate(update -> {
            if (update instanceof QueueStatus.InProgress) {
                System.out.println(((QueueStatus.InProgress) update).getLogs());
            }
        })
        .build()
);

// Get focal point coordinates
var points = result.getAsJsonArray("points");
var focalPoint = points.get(0).getAsJsonObject();
double focalX = focalPoint.get("x").getAsDouble();
double focalY = focalPoint.get("y").getAsDouble();

// Calculate crop area
public static Map<String, Integer> calculateCrop(
    int imageWidth, int imageHeight,
    double focalX, double focalY,
    int ratioW, int ratioH
) {
    double targetAspect = (double) ratioW / ratioH;
    double imageAspect = (double) imageWidth / imageHeight;

    double cropWidth, cropHeight;
    if (imageAspect > targetAspect) {
        cropHeight = imageHeight;
        cropWidth = cropHeight * targetAspect;
    } else {
        cropWidth = imageWidth;
        cropHeight = cropWidth / targetAspect;
    }

    double cropX = focalX * imageWidth - cropWidth / 2;
    double cropY = focalY * imageHeight - cropHeight / 2;

    cropX = Math.max(0, Math.min(cropX, imageWidth - cropWidth));
    cropY = Math.max(0, Math.min(cropY, imageHeight - cropHeight));

    return Map.of("x", (int) cropX, "y", (int) cropY, "width", (int) cropWidth, "height", (int) cropHeight);
}`,

  dart: `import 'package:fal_client/fal_client.dart';

final fal = FalClient.withCredentials("FAL_KEY");

// Detect focal point
final output = await fal.subscribe(
  "fal-ai/moondream3-preview/point",
  input: {
    "image_url": "https://example.com/your-image.jpg",
    "prompt": "focal point",
  },
  logs: true,
  onQueueUpdate: (update) => print(update),
);

// Get focal point coordinates
final focalPoint = output.data["points"][0];
print("Focal point: x=\${focalPoint["x"]}, y=\${focalPoint["y"]}");

// Calculate crop area
Map<String, int> calculateCrop(
  int imageWidth, int imageHeight,
  double focalX, double focalY,
  int ratioW, int ratioH,
) {
  final targetAspect = ratioW / ratioH;
  final imageAspect = imageWidth / imageHeight;

  double cropWidth, cropHeight;
  if (imageAspect > targetAspect) {
    cropHeight = imageHeight.toDouble();
    cropWidth = cropHeight * targetAspect;
  } else {
    cropWidth = imageWidth.toDouble();
    cropHeight = cropWidth / targetAspect;
  }

  var cropX = focalX * imageWidth - cropWidth / 2;
  var cropY = focalY * imageHeight - cropHeight / 2;

  cropX = cropX.clamp(0, imageWidth - cropWidth);
  cropY = cropY.clamp(0, imageHeight - cropHeight);

  return {"x": cropX.toInt(), "y": cropY.toInt(), "width": cropWidth.toInt(), "height": cropHeight.toInt()};
}`,
};

const API_KEY_STORAGE_KEY = "fal-api-key";

export default function FocalCropper() {
  const [image, setImage] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [focalPoint, setFocalPoint] = useState<FocalPoint | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(ASPECT_RATIOS[0]);
  const [customRatio, setCustomRatio] = useState<string>("");
  const [isCustomRatio, setIsCustomRatio] = useState(false);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isDropHover, setIsDropHover] = useState(false);
  const [apiKey, setApiKey] = useState<string>("");
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState<string>("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const storedKey = localStorage.getItem(API_KEY_STORAGE_KEY);
    if (storedKey) {
      setApiKey(storedKey);
    } else {
      setShowApiKeyModal(true);
    }
  }, []);

  const saveApiKey = useCallback(() => {
    if (apiKeyInput.trim()) {
      localStorage.setItem(API_KEY_STORAGE_KEY, apiKeyInput.trim());
      setApiKey(apiKeyInput.trim());
      setShowApiKeyModal(false);
      setError(null);
    }
  }, [apiKeyInput]);

  const clearApiKey = useCallback(() => {
    localStorage.removeItem(API_KEY_STORAGE_KEY);
    setApiKey("");
    setApiKeyInput("");
    setShowApiKeyModal(true);
  }, []);

  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file');
      return;
    }

    setError(null);
    setFocalPoint(null);
    setCroppedImage(null);
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setImage(dataUrl);

      const img = new Image();
      img.onload = () => {
        imageRef.current = img;
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDropHover(false);

    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDropHover(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (dropZoneRef.current && !dropZoneRef.current.contains(e.relatedTarget as Node)) {
      setIsDropHover(false);
    }
  }, []);

  const parseCustomRatio = useCallback((value: string): AspectRatio | null => {
    const match = value.match(/^(\d+(?:\.\d+)?)\s*[:/x]\s*(\d+(?:\.\d+)?)$/);
    if (match) {
      const w = parseFloat(match[1]);
      const h = parseFloat(match[2]);
      if (w > 0 && h > 0) {
        return { label: `${w}:${h}`, value: `${w}:${h}`, width: w, height: h };
      }
    }
    return null;
  }, []);

  const handleCustomRatioChange = useCallback((value: string) => {
    setCustomRatio(value);
    const parsed = parseCustomRatio(value);
    if (parsed) {
      setAspectRatio(parsed);
      setCroppedImage(null);
    }
  }, [parseCustomRatio]);

  const cropWithFocalPoint = useCallback((point: FocalPoint) => {
    if (!imageRef.current || !canvasRef.current) return;

    const img = imageRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const targetAspect = aspectRatio.width / aspectRatio.height;

    let cropWidth: number;
    let cropHeight: number;

    const imageAspect = img.width / img.height;

    if (imageAspect > targetAspect) {
      cropHeight = img.height;
      cropWidth = cropHeight * targetAspect;
    } else {
      cropWidth = img.width;
      cropHeight = cropWidth / targetAspect;
    }

    const focalX = point.x * img.width;
    const focalY = point.y * img.height;

    let cropX = focalX - cropWidth / 2;
    let cropY = focalY - cropHeight / 2;

    cropX = Math.max(0, Math.min(cropX, img.width - cropWidth));
    cropY = Math.max(0, Math.min(cropY, img.height - cropHeight));

    canvas.width = cropWidth;
    canvas.height = cropHeight;

    ctx.drawImage(
      img,
      cropX, cropY, cropWidth, cropHeight,
      0, 0, cropWidth, cropHeight
    );

    setCroppedImage(canvas.toDataURL("image/png"));
  }, [aspectRatio]);

  const handleCrop = useCallback(async () => {
    if (!image) return;

    if (!apiKey) {
      setShowApiKeyModal(true);
      return;
    }

    setLoading(true);
    setError(null);
    setCroppedImage(null);

    try {
      // Configure fal with user's API key
      fal.config({ credentials: apiKey });

      // Convert base64 to blob and upload to fal storage
      const response = await fetch(image);
      const blob = await response.blob();
      const file = new File([blob], "image.jpg", { type: blob.type });
      const imageUrl = await fal.storage.upload(file);

      // Call focal point detection
      const result = await fal.subscribe("fal-ai/moondream3-preview/point", {
        input: {
          image_url: imageUrl,
          prompt: "focal point",
          preview: true,
        },
      });

      const data = result.data as { points?: Array<{ x: number; y: number }> };

      if (data.points && data.points.length > 0) {
        const point = { x: data.points[0].x, y: data.points[0].y };
        setFocalPoint(point);
        cropWithFocalPoint(point);
      } else {
        setError("No focal point detected");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "An error occurred";
      if (message.includes("401") || message.includes("unauthorized") || message.includes("Unauthorized")) {
        setError("Invalid API key. Please check your key and try again.");
        setShowApiKeyModal(true);
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  }, [image, apiKey, cropWithFocalPoint]);

  const downloadImage = useCallback(() => {
    if (!croppedImage) return;

    const link = document.createElement("a");
    link.download = `smartcrop-${aspectRatio.value.replace(":", "x")}.png`;
    link.href = croppedImage;
    link.click();
  }, [croppedImage, aspectRatio]);

  const getRelativePosition = useCallback((clientX: number, clientY: number): FocalPoint | null => {
    if (!imageContainerRef.current) return null;

    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));

    return { x, y };
  }, []);

  const updateFocalPoint = useCallback((newPoint: FocalPoint) => {
    setFocalPoint(newPoint);
    cropWithFocalPoint(newPoint);
  }, [cropWithFocalPoint]);

  const handleImageClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (isDragging) return;
    const point = getRelativePosition(e.clientX, e.clientY);
    if (point) {
      updateFocalPoint(point);
    }
  }, [isDragging, getRelativePosition, updateFocalPoint]);

  const handleDragStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragMove = useCallback((e: MouseEvent | TouchEvent) => {
    if (!isDragging) return;

    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const point = getRelativePosition(clientX, clientY);
    if (point) {
      setFocalPoint(point);
    }
  }, [isDragging, getRelativePosition]);

  const handleDragEnd = useCallback(() => {
    if (isDragging && focalPoint) {
      cropWithFocalPoint(focalPoint);
    }
    setIsDragging(false);
  }, [isDragging, focalPoint, cropWithFocalPoint]);

  // Add global mouse/touch listeners for drag
  React.useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleDragMove);
      window.addEventListener('mouseup', handleDragEnd);
      window.addEventListener('touchmove', handleDragMove);
      window.addEventListener('touchend', handleDragEnd);

      return () => {
        window.removeEventListener('mousemove', handleDragMove);
        window.removeEventListener('mouseup', handleDragEnd);
        window.removeEventListener('touchmove', handleDragMove);
        window.removeEventListener('touchend', handleDragEnd);
      };
    }
  }, [isDragging, handleDragMove, handleDragEnd]);

  return (
    <div className="min-h-screen bg-background">
      {/* API Key Modal */}
      {showApiKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
          <div className="bg-card border border-border p-6 w-full max-w-md mx-4">
            <div className="flex items-center gap-3 mb-4">
              <FalLogo className="text-primary" />
              <h2 className="font-semibold text-lg">Enter API Key</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Enter your fal.ai API key to use Smart Crop. Your key is stored locally in your browser.
            </p>
            <Input
              type="password"
              placeholder="fal_..."
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && saveApiKey()}
              className="mb-4"
              autoFocus
            />
            <div className="flex gap-3">
              <Button onClick={saveApiKey} disabled={!apiKeyInput.trim()} className="flex-1">
                Save Key
              </Button>
              {apiKey && (
                <Button variant="outline" onClick={() => setShowApiKeyModal(false)}>
                  Cancel
                </Button>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              Get your API key at{" "}
              <a
                href="https://fal.ai/dashboard/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                fal.ai/dashboard/keys
              </a>
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FalLogo className="text-primary" />
            <span className="font-semibold text-lg">Smart Crop</span>
          </div>
          <div className="flex items-center gap-4">
            {apiKey && (
              <button
                onClick={clearApiKey}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
                </svg>
                Change Key
              </button>
            )}
            <a
              href="https://fal.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Powered by fal.ai
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Upload Section */}
        <div className="border border-border bg-card p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Drag & Drop Upload */}
            <div className="flex-1">
              <label className="block text-xs text-muted-foreground mb-2 uppercase tracking-wider">
                Image
              </label>
              <div
                ref={dropZoneRef}
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                className={`border-2 border-dashed transition-all cursor-pointer p-6 flex flex-col items-center justify-center gap-3 min-h-[120px] ${
                  isDropHover
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <div className={`w-12 h-12 flex items-center justify-center transition-colors ${isDropHover ? 'text-primary' : 'text-muted-foreground'}`}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="17 8 12 3 7 8"/>
                    <line x1="12" y1="3" x2="12" y2="15"/>
                  </svg>
                </div>
                {fileName ? (
                  <div className="text-center">
                    <p className="text-sm font-medium truncate max-w-[200px]">{fileName}</p>
                    <p className="text-xs text-muted-foreground mt-1">Click or drop to replace</p>
                  </div>
                ) : (
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">
                      <span className="text-foreground font-medium">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">PNG, JPG, WebP up to 10MB</p>
                  </div>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>

            {/* Ratio & Crop */}
            <div className="flex flex-col gap-4 lg:w-[200px]">
              <div>
                <label className="block text-xs text-muted-foreground mb-2 uppercase tracking-wider">
                  Aspect Ratio
                </label>
                <div className="flex flex-wrap gap-2">
                  {ASPECT_RATIOS.map((ratio) => (
                    <button
                      key={ratio.value}
                      onClick={() => {
                        setAspectRatio(ratio);
                        setIsCustomRatio(false);
                        setCustomRatio("");
                        setCroppedImage(null);
                      }}
                      className={`px-3 py-1.5 text-sm border transition-colors ${
                        !isCustomRatio && aspectRatio.value === ratio.value
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border hover:border-primary/50 text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {ratio.label}
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      setIsCustomRatio(true);
                      if (customRatio) {
                        const parsed = parseCustomRatio(customRatio);
                        if (parsed) setAspectRatio(parsed);
                      }
                    }}
                    className={`px-3 py-1.5 text-sm border transition-colors ${
                      isCustomRatio
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border hover:border-primary/50 text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Custom
                  </button>
                </div>
                {isCustomRatio && (
                  <div className="mt-3">
                    <Input
                      type="text"
                      placeholder="e.g. 16:9, 4:3, 2.35:1"
                      value={customRatio}
                      onChange={(e) => handleCustomRatioChange(e.target.value)}
                      className="h-9 text-sm"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Format: width:height or width/height
                    </p>
                  </div>
                )}
              </div>

              <Button
                onClick={handleCrop}
                disabled={!image || loading}
                className="h-11 w-full"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                    </svg>
                    Processing
                  </span>
                ) : (
                  "Crop"
                )}
              </Button>
            </div>
          </div>

          {error && (
            <div className="mt-4 p-3 border border-destructive/30 bg-destructive/10 text-destructive text-sm">
              {error}
            </div>
          )}
        </div>

        {/* Preview Grid */}
        {image && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
            {/* Original */}
            <div className="border border-border bg-card">
              <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Original</span>
                {focalPoint && (
                  <span className="text-xs text-primary">
                    Focus: {(focalPoint.x * 100).toFixed(0)}%, {(focalPoint.y * 100).toFixed(0)}%
                  </span>
                )}
              </div>
              <div className="p-4">
                <div
                  ref={imageContainerRef}
                  className="relative bg-muted/30 cursor-crosshair select-none"
                  onClick={handleImageClick}
                >
                  <img
                    src={image}
                    alt="Original"
                    className="w-full h-auto pointer-events-none"
                    draggable={false}
                  />
                  {focalPoint && (
                    <div
                      className={`absolute w-5 h-5 bg-primary border-2 border-white shadow-lg transform -translate-x-1/2 -translate-y-1/2 cursor-grab ${isDragging ? 'cursor-grabbing scale-125' : 'hover:scale-110'} transition-transform`}
                      style={{
                        left: `${focalPoint.x * 100}%`,
                        top: `${focalPoint.y * 100}%`,
                      }}
                      onMouseDown={handleDragStart}
                      onTouchStart={handleDragStart}
                    />
                  )}
                </div>
                {focalPoint && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Click anywhere or drag the marker to adjust focus point
                  </p>
                )}
              </div>
            </div>

            {/* Result */}
            <div className="border border-border bg-card">
              <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">
                  Result {croppedImage && <span className="text-foreground ml-1">{aspectRatio.label}</span>}
                </span>
                {croppedImage && (
                  <button
                    onClick={downloadImage}
                    className="text-xs text-primary hover:text-primary/80 transition-colors flex items-center gap-1"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                      <polyline points="7 10 12 15 17 10"/>
                      <line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                    Download
                  </button>
                )}
              </div>
              <div className="p-4">
                {croppedImage ? (
                  <div className="bg-muted/30">
                    <img
                      src={croppedImage}
                      alt="Cropped"
                      className="w-full h-auto"
                    />
                  </div>
                ) : (
                  <div className="aspect-square bg-muted/30 flex items-center justify-center">
                    <span className="text-sm text-muted-foreground">
                      {loading ? "Analyzing image..." : "Select ratio and click Crop"}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!image && (
          <div className="border border-dashed border-border p-16 flex flex-col items-center justify-center text-center mb-12">
            <div className="w-16 h-16 bg-muted flex items-center justify-center mb-4">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted-foreground">
                <rect x="3" y="3" width="18" height="18" rx="0"/>
                <circle cx="8.5" cy="8.5" r="1.5"/>
                <path d="M21 15l-5-5L5 21"/>
              </svg>
            </div>
            <p className="text-muted-foreground text-sm mb-1">No image selected</p>
            <p className="text-muted-foreground/60 text-xs">Upload an image to get started</p>
          </div>
        )}

        {/* Integration Section */}
        <div className="border border-border bg-card">
          <div className="px-6 py-4 border-b border-border">
            <div className="flex items-center gap-3 mb-2">
              <FalLogo className="text-primary w-5 h-5" />
              <h2 className="font-semibold">Integrate Smart Crop</h2>
            </div>
            <p className="text-sm text-muted-foreground">
              Use the fal.ai API to add intelligent focal point detection and smart cropping to your applications.
            </p>
          </div>

          <div className="p-6">
            {/* How it works */}
            <div className="mb-8">
              <h3 className="text-xs text-muted-foreground uppercase tracking-wider mb-4">How it works</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="border border-border p-4">
                  <div className="w-8 h-8 bg-primary/10 text-primary flex items-center justify-center text-sm font-mono mb-3">1</div>
                  <h4 className="font-medium text-sm mb-1">Detect Focal Point</h4>
                  <p className="text-xs text-muted-foreground">
                    Send your image to the <code className="text-primary">moondream3-preview/point</code> endpoint with prompt &quot;focal point&quot;
                  </p>
                </div>
                <div className="border border-border p-4">
                  <div className="w-8 h-8 bg-primary/10 text-primary flex items-center justify-center text-sm font-mono mb-3">2</div>
                  <h4 className="font-medium text-sm mb-1">Get Coordinates</h4>
                  <p className="text-xs text-muted-foreground">
                    Receive normalized (0-1) x,y coordinates representing the most important point in the image
                  </p>
                </div>
                <div className="border border-border p-4">
                  <div className="w-8 h-8 bg-primary/10 text-primary flex items-center justify-center text-sm font-mono mb-3">3</div>
                  <h4 className="font-medium text-sm mb-1">Calculate Crop</h4>
                  <p className="text-xs text-muted-foreground">
                    Use the focal point as center, apply your target aspect ratio, and clamp to image boundaries
                  </p>
                </div>
              </div>
            </div>

            {/* Code Examples */}
            <div>
              <h3 className="text-xs text-muted-foreground uppercase tracking-wider mb-4">Code Examples</h3>
              <Tabs defaultValue="nodejs" className="w-full">
                <TabsList className="w-full justify-start bg-transparent border-b border-border p-0 h-auto gap-0 flex-wrap">
                  <TabsTrigger
                    value="nodejs"
                    className="data-[state=active]:bg-transparent data-[state=active]:border-primary data-[state=active]:text-foreground border-b-2 border-transparent rounded-none px-3 py-2 text-sm"
                  >
                    Node.js
                  </TabsTrigger>
                  <TabsTrigger
                    value="python"
                    className="data-[state=active]:bg-transparent data-[state=active]:border-primary data-[state=active]:text-foreground border-b-2 border-transparent rounded-none px-3 py-2 text-sm"
                  >
                    Python
                  </TabsTrigger>
                  <TabsTrigger
                    value="swift"
                    className="data-[state=active]:bg-transparent data-[state=active]:border-primary data-[state=active]:text-foreground border-b-2 border-transparent rounded-none px-3 py-2 text-sm"
                  >
                    Swift
                  </TabsTrigger>
                  <TabsTrigger
                    value="kotlin"
                    className="data-[state=active]:bg-transparent data-[state=active]:border-primary data-[state=active]:text-foreground border-b-2 border-transparent rounded-none px-3 py-2 text-sm"
                  >
                    Kotlin
                  </TabsTrigger>
                  <TabsTrigger
                    value="java"
                    className="data-[state=active]:bg-transparent data-[state=active]:border-primary data-[state=active]:text-foreground border-b-2 border-transparent rounded-none px-3 py-2 text-sm"
                  >
                    Java
                  </TabsTrigger>
                  <TabsTrigger
                    value="dart"
                    className="data-[state=active]:bg-transparent data-[state=active]:border-primary data-[state=active]:text-foreground border-b-2 border-transparent rounded-none px-3 py-2 text-sm"
                  >
                    Dart
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="nodejs" className="mt-4">
                  <div className="mb-3">
                    <p className="text-sm text-muted-foreground mb-2">Install the fal.ai client:</p>
                    <CodeBlock code="npm install @fal-ai/client" language="bash" />
                  </div>
                  <CodeBlock code={CODE_EXAMPLES.nodejs} language="javascript" />
                </TabsContent>

                <TabsContent value="python" className="mt-4">
                  <div className="mb-3">
                    <p className="text-sm text-muted-foreground mb-2">Install the fal.ai client:</p>
                    <CodeBlock code="pip install fal-client" language="bash" />
                  </div>
                  <CodeBlock code={CODE_EXAMPLES.python} language="python" />
                </TabsContent>

                <TabsContent value="swift" className="mt-4">
                  <div className="mb-3">
                    <p className="text-sm text-muted-foreground mb-2">Add the Swift package:</p>
                    <CodeBlock code="https://github.com/fal-ai/fal-swift" language="bash" />
                  </div>
                  <CodeBlock code={CODE_EXAMPLES.swift} language="swift" />
                </TabsContent>

                <TabsContent value="kotlin" className="mt-4">
                  <div className="mb-3">
                    <p className="text-sm text-muted-foreground mb-2">Add the Kotlin dependency:</p>
                    <CodeBlock code={`implementation("ai.fal.client:fal-client-kotlin:0.7.1")`} language="kotlin" />
                  </div>
                  <CodeBlock code={CODE_EXAMPLES.kotlin} language="kotlin" />
                </TabsContent>

                <TabsContent value="java" className="mt-4">
                  <div className="mb-3">
                    <p className="text-sm text-muted-foreground mb-2">Add the Java dependency:</p>
                    <CodeBlock code={`implementation("ai.fal.client:fal-client-java:0.7.1")`} language="java" />
                  </div>
                  <CodeBlock code={CODE_EXAMPLES.java} language="java" />
                </TabsContent>

                <TabsContent value="dart" className="mt-4">
                  <div className="mb-3">
                    <p className="text-sm text-muted-foreground mb-2">Add the Dart package:</p>
                    <CodeBlock code="flutter pub add fal_client" language="bash" />
                  </div>
                  <CodeBlock code={CODE_EXAMPLES.dart} language="dart" />
                </TabsContent>
              </Tabs>
            </div>

            {/* API Reference Link */}
            <div className="mt-8 pt-6 border-t border-border flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Need more details? Check out the full API documentation.
              </p>
              <a
                href="https://fal.ai/models/fal-ai/moondream3-preview/point/api"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary hover:text-primary/80 transition-colors flex items-center gap-1"
              >
                API Reference
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                  <polyline points="15 3 21 3 21 9"/>
                  <line x1="10" y1="14" x2="21" y2="3"/>
                </svg>
              </a>
            </div>
          </div>
        </div>

        <canvas ref={canvasRef} className="hidden" />
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-12">
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <FalLogo className="w-4 h-4" />
            <span>Built with fal.ai</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <a href="https://fal.ai/models" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">
              Models
            </a>
            <a href="https://fal.ai/docs" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">
              Docs
            </a>
            <a href="https://github.com/fal-ai-community" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
