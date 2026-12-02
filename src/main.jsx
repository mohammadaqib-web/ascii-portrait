import React, { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Upload,
  Download,
  Copy,
  Image as ImageIcon,
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  Github,
  ChevronDown,
  Maximize2,
  Minimize2,
  Instagram,
  InstagramIcon,
} from "lucide-react";
import "./styles.css";

const CHARSETS = {
  Standard: "@%#*+=-:. ",
  Blocks: "█▓▒░ ",
  Detailed:
    '$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,"^`. ',
  Minimal: "MWNXK0Okxdolc:,. ",
};
const SAMPLE = `                         .-+*#%%%%#*+-.                         
                     .-*%@@@@@@@@@@@@@@%*-.                     
                   :#@@@@@@@@@@@@@@@@@@@@@@#:                   
                 =%@@@@@@@@@@@@@@@@@@@@@@@@@@%=                 
               :%@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@%:               
              +@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@+              
             *@@@@@@@@@@@%#*+=--=+*#%@@@@@@@@@@@@@*             
            #@@@@@@@@%+-.            .-+%@@@@@@@@@@#            
           %@@@@@@@#-                    -#@@@@@@@%           
          %@@@@@@*.                        .*@@@@@@%          
         +@@@@@%:                            :%@@@@@+         
         %@@@@#                                #@@@@%         
        :@@@@@                                  @@@@@:        
        *@@@@+           .          .           +@@@@*        
        %@@@@.          :@*.      .*@:          .@@@@%        
        @@@@@           =@@@%####%@@@=           @@@@@        
        @@@@@            -%@@@@@@@@%-            @@@@@        
        #@@@@:              .::::.              :@@@@#        
        :@@@@@                                  @@@@@:        
         %@@@@*                                *@@@@%         
          #@@@@@+                            +@@@@@#          
           *@@@@@@=.                      .=@@@@@@*           
            -%@@@@@@%*-.              .-*%@@@@@@%-            
              +%@@@@@@@@%#*++====++*#%@@@@@@@@%+              
                :*%@@@@@@@@@@@@@@@@@@@@@@@@%*:                
                   :=*#%@@@@@@@@@@@@@@%#*=:                   
                         .:-=++++=-:.                         `;

function App() {
  const [ascii, setAscii] = useState(SAMPLE);
  const [imageUrl, setImageUrl] = useState("");
  const [fileName, setFileName] = useState("portrait-sample.jpg");
  const [width, setWidth] = useState(100);
  const [contrast, setContrast] = useState(1.25);
  const [brightness, setBrightness] = useState(0);
  const [invert, setInvert] = useState(true);
  const [color, setColor] = useState(false);
  const [charset, setCharset] = useState("Standard");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef(null);
  const canvasRef = useRef(null);
  const imageRef = useRef(null);
  const [showOriginalImage, setShowOriginalImage] = useState(false);
  const previewStageRef = useRef(null);
  const [fullscreenFontSize, setFullscreenFontSize] = useState(8);

  const generate = useCallback(
    (src = imageUrl) => {
      if (!src) return;
      setBusy(true);
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        const w = Math.max(24, Math.min(180, Number(width)));
        const h = Math.max(12, Math.round((img.height / img.width) * w * 0.48));
        canvas.width = w;
        canvas.height = h;
        ctx.drawImage(img, 0, 0, w, h);
        const pixels = ctx.getImageData(0, 0, w, h).data;
        const chars = CHARSETS[charset];
        let output = "";
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4;
            let lum =
              0.2126 * pixels[i] +
              0.7152 * pixels[i + 1] +
              0.0722 * pixels[i + 2];
            lum = (lum - 128) * contrast + 128 + Number(brightness);
            lum = Math.max(0, Math.min(255, lum));
            if (invert) lum = 255 - lum;
            const index = Math.min(
              chars.length - 1,
              Math.floor((lum / 255) * (chars.length - 1)),
            );
            output += chars[index];
          }
          if (y < h - 1) output += "\n";
        }
        setAscii(output);
        setBusy(false);
      };
      img.onerror = () => setBusy(false);
      img.src = src;
    },
    [imageUrl, width, contrast, brightness, invert, charset],
  );

  useEffect(() => {
    if (imageUrl) generate();
  }, [width, contrast, brightness, invert, charset, imageUrl, generate]);

  useEffect(() => {
    const calculateFontSize = () => {
      if (!document.fullscreenElement) return;

      const rows = ascii.split("\n").length;
      const cols = Math.max(...ascii.split("\n").map((line) => line.length));

      const availableWidth = window.innerWidth * 0.9;
      const availableHeight = window.innerHeight * 0.85;

      // Monospace characters are approximately 0.6em wide
      const widthSize = availableWidth / (cols * 0.6);
      const heightSize = availableHeight / (rows * 1.2);

      const calculatedSize = Math.min(widthSize, heightSize, 14);

      setFullscreenFontSize(Math.max(2, calculatedSize));
    };

    document.addEventListener("fullscreenchange", calculateFontSize);
    window.addEventListener("resize", calculateFontSize);

    calculateFontSize();

    return () => {
      document.removeEventListener("fullscreenchange", calculateFontSize);
      window.removeEventListener("resize", calculateFontSize);
    };
  }, [ascii]);

  const loadFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setFileName(file.name);
    if (imageRef.current) imageRef.current.src = url;
  };
  const copyAscii = async () => {
    await navigator.clipboard.writeText(ascii);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  const downloadTxt = () => {
    const blob = new Blob([ascii], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ascii-portrait.txt";
    a.click();
    URL.revokeObjectURL(url);
  };
  const downloadPng = () => {
    const lines = ascii.split("\n");
    const fontSize = 8;
    const lineHeight = 9;
    const c = document.createElement("canvas");
    c.width = Math.max(...lines.map((l) => l.length)) * 5 + 40;
    c.height = lines.length * lineHeight + 40;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#10110f";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#d6f36a";
    ctx.font = `${fontSize}px monospace`;
    ctx.textBaseline = "top";
    lines.forEach((line, i) => ctx.fillText(line, 20, 20 + i * lineHeight));
    const a = document.createElement("a");
    a.download = "ascii-portrait.png";
    a.href = c.toDataURL();
    a.click();
  };
  const reset = () => {
    setWidth(100);
    setContrast(1.25);
    setBrightness(0);
    setInvert(false);
    setCharset("Standard");
  };
  const handleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await previewStageRef.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error("Fullscreen error:", error);
    }
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top">
          <span className="brand-mark">
            G<span>.</span>
          </span>
          <span>
            GLYPH<span className="brand-light">ORA</span>
          </span>
        </a>
        <nav>
          <a href="#workspace">Workspace</a>
          <a href="#how-it-works">How it works</a>
        </nav>
        <a
          className="github-link"
          href="https://instagram.com/userinmotion._"
          target="_blank"
          rel="noreferrer"
        >
          <InstagramIcon size={16} /> <span>Instagram</span>
        </a>
      </header>

      <section className="hero" id="top">
        <div className="eyebrow">
          <span className="pulse" /> YOUR PHOTO, REIMAGINED
        </div>
        <h1>
          Pixels into <em>personality.</em>
        </h1>
        <p className="hero-copy">
          Transform any image into a one-of-a-kind text portrait. A little bit
          retro, a whole lot of character.
        </p>
        <div className="hero-meta">
          <span>
            <i /> INSTANT GENERATION
          </span>
          <span>
            <i /> 100% IN YOUR BROWSER
          </span>
          <span>
            <i /> FREE TO USE
          </span>
        </div>
      </section>

      <section className="workspace" id="workspace">
        <div className="section-heading">
          <div>
            <span className="section-kicker">THE CREATIVE SPACE</span>
            <h2>
              Your portrait lab<span>.</span>
            </h2>
          </div>
          <div className="step-indicator">
            <span>01</span> / 03 &nbsp; UPLOAD · TUNE · EXPORT
          </div>
        </div>
        <div className="editor-grid">
          <aside className="controls panel">
            <div className="panel-title">
              <div className="title-icon">
                <Upload size={16} />
              </div>
              <div>
                <h3>Image source</h3>
                <p>Start with a photo you love</p>
              </div>
            </div>
            <button
              className="upload-zone"
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                loadFile(e.dataTransfer.files[0]);
              }}
            >
              <span className="upload-icon">
                <ImageIcon size={21} />
              </span>
              <strong>Drop your image here</strong>
              <span>
                or <u>browse files</u>
              </span>
              <small>PNG, JPG or WEBP · up to 10 MB</small>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => loadFile(e.target.files[0])}
            />
            <div className="file-row">
              <div className="file-thumb">
                <ImageIcon size={15} />
              </div>
              <div className="file-info">
                <strong>{fileName}</strong>
                <span>
                  {imageUrl ? "Ready to transform" : "Sample artwork · preview"}
                </span>
              </div>
              <span className="ready-dot" />
            </div>
            <div className="control-divider" />
            <div className="panel-title tune-title">
              <div className="title-icon">
                <SlidersHorizontal size={16} />
              </div>
              <div>
                <h3>Fine tune</h3>
                <p>Make it unmistakably yours</p>
              </div>
              <button className="reset-btn" onClick={reset}>
                <RotateCcw size={13} /> Reset
              </button>
            </div>
            <label className="range-label">
              <span>Character width</span>
              <b>
                {width} <small>cols</small>
              </b>
            </label>
            <input
              className="range"
              type="range"
              min="40"
              max="150"
              value={width}
              onChange={(e) => setWidth(+e.target.value)}
            />
            <div className="range-ends">
              <span>Detailed</span>
              <span>Wide</span>
            </div>
            <label className="range-label">
              <span>Contrast</span>
              <b>
                {contrast.toFixed(2)}
                <small>×</small>
              </b>
            </label>
            <input
              className="range"
              type="range"
              min="0.5"
              max="2.5"
              step="0.05"
              value={contrast}
              onChange={(e) => setContrast(+e.target.value)}
            />
            <label className="range-label">
              <span>Brightness</span>
              <b>
                {brightness > 0 ? "+" : ""}
                {brightness}
              </b>
            </label>
            <input
              className="range"
              type="range"
              min="-80"
              max="80"
              value={brightness}
              onChange={(e) => setBrightness(+e.target.value)}
            />
            <div className="select-wrap">
              <label>Character set</label>
              <div className="select-box">
                <select
                  value={charset}
                  onChange={(e) => setCharset(e.target.value)}
                >
                  {Object.keys(CHARSETS).map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
                <ChevronDown size={15} />
              </div>
            </div>
            <div className="toggle-row">
              <div>
                <strong>Invert tones</strong>
                <span>Flip light and dark values</span>
              </div>
              <button
                className={`toggle ${invert ? "on" : ""}`}
                onClick={() => setInvert(!invert)}
                aria-label="Toggle invert tones"
              >
                <i />
              </button>
            </div>
          </aside>

          <section className="output-column">
            <div className="output-panel panel">
              <div className="output-top">
                <div>
                  <span className="section-kicker">LIVE PREVIEW</span>
                  <h3>
                    {showOriginalImage
                      ? "Original Image"
                      : "The transformation"}
                  </h3>
                </div>

                <div className="preview-actions">
                  {imageUrl && (
                    <button
                      className="view-toggle"
                      onClick={() => setShowOriginalImage(!showOriginalImage)}
                    >
                      <ImageIcon size={14} />
                      {showOriginalImage ? "View ASCII" : "View Image"}
                    </button>
                  )}

                  <button
                    className="fullscreen-btn"
                    onClick={handleFullscreen}
                    title="View ASCII in fullscreen"
                  >
                    <Maximize2 size={15} />
                    Full Screen
                  </button>

                  <span className="live-badge">
                    <i /> LIVE
                  </span>
                </div>
              </div>

              <div
                className="preview-stage"
                ref={previewStageRef}
                onClick={() => {
                  if (document.fullscreenElement) {
                    document.exitFullscreen();
                  }
                }}
              >
                <div className="preview-grid" />

                <button
                  className="fullscreen-exit"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleFullscreen();
                  }}
                  title="Exit fullscreen"
                  aria-label="Exit fullscreen"
                >
                  <Minimize2 size={19} />
                  <span>Exit fullscreen</span>
                </button>

                {showOriginalImage && imageUrl ? (
                  <img
                    src={imageUrl}
                    alt="Original uploaded portrait"
                    className="original-image-preview"
                  />
                ) : (
                  <div
                    className="ascii-portrait-container"
                    key={imageUrl || "sample"}
                  >
                    <div className="ascii-portrait-glow" />

                    <pre className="ascii-art animated-portrait">
                      {busy ? "COMPOSING YOUR PORTRAIT…" : ascii}
                    </pre>
                  </div>
                )}

                <div className="preview-corner">
                  {showOriginalImage ? "ORIGINAL / 001" : "ASCII / 001"}
                </div>
              </div>

              <div className="output-footer">
                <span>
                  <i /> {width} COLUMNS
                </span>
                <span>MONOSPACED OUTPUT</span>
                <button onClick={copyAscii}>
                  <Copy size={13} />
                  {copied ? "Copied!" : "Copy text"}
                </button>
              </div>
            </div>
            <div className="export-row">
              <div className="export-copy">
                <Sparkles size={17} />
                <div>
                  <strong>Looks like you?</strong>
                  <span>Take your creation out into the world.</span>
                </div>
              </div>
              <div className="export-actions">
                <button className="btn-secondary" onClick={downloadTxt}>
                  <Download size={15} /> .TXT
                </button>
                <button className="btn-primary" onClick={downloadPng}>
                  <Download size={15} /> Export PNG
                </button>
              </div>
            </div>
          </section>
        </div>
      </section>

      <section className="how" id="how-it-works">
        <div className="how-head">
          <span className="section-kicker">NO MAGIC WAND REQUIRED</span>
          <h2>Three steps. Endless character.</h2>
        </div>
        <div className="steps">
          <article>
            <span className="step-no">01</span>
            <div className="step-symbol">
              <Upload />
            </div>
            <h3>Bring a photo</h3>
            <p>
              Upload a portrait, a pet, or anything with a little personality.
            </p>
          </article>
          <article>
            <span className="step-no">02</span>
            <div className="step-symbol">Aa</div>
            <h3>Make it yours</h3>
            <p>
              Adjust density, contrast, brightness and character style until it
              feels right.
            </p>
          </article>
          <article>
            <span className="step-no">03</span>
            <div className="step-symbol">
              <Download />
            </div>
            <h3>Take it with you</h3>
            <p>
              Copy your text or export a crisp PNG to share wherever you like.
            </p>
          </article>
        </div>
      </section>
      <footer>
        <a className="brand" href="#top">
          <span className="brand-mark">
            A<span>.</span>
          </span>
          <span>
            ASCII<span className="brand-light">STUDIO</span>
          </span>
        </a>
        <span>MADE OF PIXELS & PUNCTUATION.</span>
        <span>© 2026 Glyphora</span>
      </footer>
      <canvas ref={canvasRef} hidden />
      <img ref={imageRef} hidden alt="" />
    </main>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
