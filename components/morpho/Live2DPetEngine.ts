"use client";

import { CubismFramework, LogLevel, Option } from "@/vendor/live2d-cubism-framework/live2dcubismframework";
import { CubismIdHandle } from "@/vendor/live2d-cubism-framework/id/cubismid";
import { CubismMatrix44 } from "@/vendor/live2d-cubism-framework/math/cubismmatrix44";
import { CubismMoc } from "@/vendor/live2d-cubism-framework/model/cubismmoc";
import { CubismModel } from "@/vendor/live2d-cubism-framework/model/cubismmodel";
import { CubismPhysics } from "@/vendor/live2d-cubism-framework/physics/cubismphysics";
import { CubismRenderer_WebGL } from "@/vendor/live2d-cubism-framework/rendering/cubismrenderer_webgl";

export type FacialExpressionKey = "key1" | "key2" | "key3" | "key4";
export type AllExpressionKey = FacialExpressionKey | "key5";

const CORE_SCRIPT_URL = "/live2d/core/live2dcubismcore.min.js";
const MODEL_BASE_URL = "/live2d/chibi-uli";

// Measured exact visible model-space bounds of Q版丝瓜.moc3:
// x: [-0.2884, 0.2805] (width 0.5688, center -0.004)
// y: [-0.5205, 0.5175] (height 1.038, center -0.002)
const MODEL_CENTER_X = -0.004;
const MODEL_CENTER_Y = -0.002;
const MODEL_VISIBLE_SPAN_Y = 1.13; // crisp full-body framing with headroom for butterfly ears & mic

type Model3Json = {
  FileReferences?: {
    Moc?: string;
    Textures?: string[];
    Physics?: string;
  };
};

let coreReadyPromise: Promise<void> | null = null;

function isCubismCoreReady(): boolean {
  if (typeof window === "undefined") return false;
  const core = (window as unknown as { Live2DCubismCore?: typeof Live2DCubismCore }).Live2DCubismCore;
  if (!core?.Version?.csmGetVersion) return false;
  try {
    return core.Version.csmGetVersion() > 0;
  } catch {
    return false;
  }
}

export function ensureCubismCoreLoaded(): Promise<void> {
  if (isCubismCoreReady()) {
    ensureFrameworkInitialized();
    return Promise.resolve();
  }
  if (coreReadyPromise) return coreReadyPromise;

  coreReadyPromise = new Promise<void>((resolve, reject) => {
    if (typeof window === "undefined" || typeof document === "undefined") {
      reject(new Error("Cubism Core requires browser environment"));
      return;
    }

    const waitForWasm = (attemptsLeft: number) => {
      if (isCubismCoreReady()) {
        ensureFrameworkInitialized();
        resolve();
        return;
      }
      if (attemptsLeft <= 0) {
        coreReadyPromise = null;
        reject(new Error("Live2D Cubism Core WASM initialization timed out"));
        return;
      }
      window.setTimeout(() => waitForWasm(attemptsLeft - 1), 35);
    };

    const existing = document.querySelector<HTMLScriptElement>(
      `script[data-cubism-core="true"]`,
    );
    if (existing) {
      waitForWasm(120);
      return;
    }

    const script = document.createElement("script");
    script.src = CORE_SCRIPT_URL;
    script.async = true;
    script.dataset.cubismCore = "true";
    script.onload = () => waitForWasm(120);
    script.onerror = () => {
      coreReadyPromise = null;
      reject(new Error(`Failed to load ${CORE_SCRIPT_URL}`));
    };
    document.head.appendChild(script);
  });

  return coreReadyPromise;
}

function ensureFrameworkInitialized(): void {
  if (!CubismFramework.isStarted()) {
    const option = new Option();
    option.loggingLevel = LogLevel.LogLevel_Off;
    option.logFunction = () => {};
    CubismFramework.startUp(option);
  }
  if (!CubismFramework.isInitialized()) {
    // 32 MB WASM heap ensures plenty of room for Q版丝瓜 (9.8 MB moc3) + remounts
    CubismFramework.initialize(32 * 1024 * 1024);
  }
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load Live2D texture: ${src}`));
    img.src = src;
  });
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(curr: number, target: number, alpha: number): number {
  return curr + (target - curr) * alpha;
}

const KEY_PARAM_MAP: Record<AllExpressionKey, string> = {
  key1: "Key1",
  key2: "Key2",
  key3: "Key3",
  key4: "Key4",
  key5: "Key5",
};

export class Live2DPetEngine {
  private canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext | null = null;
  private moc: CubismMoc | null = null;
  private model: CubismModel | null = null;
  private physics: CubismPhysics | null = null;
  private renderer: CubismRenderer_WebGL | null = null;
  private textures: WebGLTexture[] = [];
  private mvpMatrix = new CubismMatrix44();

  private paramIds: Record<string, CubismIdHandle> = {};
  private rafId = 0;
  private lastTimestamp = 0;
  private elapsed = 0;
  private disposed = false;
  private paused = false;

  // Smooth cursor / gaze tracking state
  private targetGazeX = 0;
  private targetGazeY = 0;
  private gazeX = 0;
  private gazeY = 0;

  // Drag physics impulse
  private isDragging = false;
  private targetDragVx = 0;
  private targetDragVy = 0;
  private dragTilt = 0;
  private dragLift = 0;

  // Auto-blinking state
  private blinkTimer = 2.4;
  private blinkPhase = 0; // > 0 while mid-blink
  private blinkDuration = 0.16;
  private pendingDoubleBlink = false;

  // Expressive reactions
  private patTimer = 0;
  private pokeTimer = 0;
  private speakTimer = 0;

  // Smooth expression blend weights (0..1)
  private activeFacial: FacialExpressionKey | null = null;
  private micActive = false;
  private keyWeights: Record<AllExpressionKey, number> = {
    key1: 0,
    key2: 0,
    key3: 0,
    key4: 0,
    key5: 0,
  };

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.stopLoop();
  };

  private handleContextRestored = () => {
    if (!this.disposed && !this.paused) {
      this.startLoop();
    }
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
  }

  public async init(assetVersion?: number): Promise<void> {
    await ensureCubismCoreLoaded();
    if (this.disposed) return;

    const gl = this.canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: "default",
    });

    if (!gl) {
      throw new Error("WebGL context unavailable for Live2D pet");
    }
    this.gl = gl;
    this.canvas.addEventListener("webglcontextlost", this.handleContextLost, false);
    this.canvas.addEventListener("webglcontextrestored", this.handleContextRestored, false);

    const vQuery = assetVersion ? `?v=${assetVersion}` : "";
    const modelRes = await fetch(`${MODEL_BASE_URL}/chibi-uli.model3.json${vQuery}`);
    if (!modelRes.ok) {
      throw new Error(`Failed to fetch Live2D model manifest (${modelRes.status})`);
    }
    const modelJson = (await modelRes.json()) as Model3Json;
    if (this.disposed) return;

    const mocFile = modelJson.FileReferences?.Moc || "chibi-uli.moc3";
    const physicsFile = modelJson.FileReferences?.Physics || "chibi-uli.physics3.json";
    const texFiles = modelJson.FileReferences?.Textures || [
      "textures/texture_00.webp",
      "textures/texture_01.webp",
      "textures/texture_02.webp",
    ];

    const [mocBuffer, physicsBuffer, images] = await Promise.all([
      fetch(`${MODEL_BASE_URL}/${mocFile}${vQuery}`).then((r) => {
        if (!r.ok) throw new Error(`Failed to fetch moc3 (${r.status})`);
        return r.arrayBuffer();
      }),
      fetch(`${MODEL_BASE_URL}/${physicsFile}${vQuery}`)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .catch(() => null),
      Promise.all(texFiles.map((f) => loadImageElement(`${MODEL_BASE_URL}/${f}${vQuery}`))),
    ]);

    if (this.disposed) return;

    const moc = CubismMoc.create(mocBuffer, true);
    if (!moc) {
      throw new Error("CubismMoc.create returned null for Q版丝瓜.moc3");
    }
    const model = moc.createModel();
    if (!model) {
      CubismMoc.delete(moc);
      throw new Error("CubismMoc.createModel returned null");
    }

    this.moc = moc;
    this.model = model;

    if (physicsBuffer && physicsBuffer.byteLength > 0) {
      this.physics = CubismPhysics.create(physicsBuffer, physicsBuffer.byteLength);
      this.physics?.stabilization(model);
    }

    // Cache all commonly animated parameter handles once
    const idMgr = CubismFramework.getIdManager();
    const trackedIds = [
      "ParamAngleX",
      "ParamAngleY",
      "ParamAngleZ",
      "ParamBodyAngleX",
      "ParamBodyAngleY",
      "ParamBodyAngleZ",
      "ParamEyeLOpen",
      "ParamEyeROpen",
      "ParamEyeLSmile",
      "ParamEyeRSmile",
      "EyeL_Squint",
      "EyeR_Squint",
      "ParamEyeBallX",
      "ParamEyeBallY",
      "ParamBrowLY",
      "ParamBrowRY",
      "ParamMouthForm",
      "ParamMouthOpenY",
      "ParamCheekPuff",
      "ParamBreath",
      "ParamHipY",
      "Key1",
      "Key2",
      "Key3",
      "Key4",
      "Key5",
    ];
    for (const id of trackedIds) {
      this.paramIds[id] = idMgr.getId(id);
    }

    // Save clean default parameter state before animation loop
    model.saveParameters();

    const renderer = new CubismRenderer_WebGL();
    renderer.initialize(model, 1);
    renderer.setClippingMaskBufferSize(512);
    renderer.startUp(gl);
    renderer.setIsPremultipliedAlpha(true);
    renderer.setIsCulling(false);

    // Upload premultiplied WebP textures with trilinear mipmaps
    images.forEach((img, texIndex) => {
      const texture = gl.createTexture();
      if (!texture) return;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.bindTexture(gl.TEXTURE_2D, null);
      this.textures.push(texture);
      renderer.bindTexture(texIndex, texture);
    });

    this.renderer = renderer;
    this.resize();
    this.lastTimestamp = performance.now();
    if (!this.paused) {
      this.startLoop();
    }
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const cssWidth = Math.max(1, Math.round(rect.width));
    const cssHeight = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.max(1, Math.round(cssWidth * dpr));
    const targetH = Math.max(1, Math.round(cssHeight * dpr));

    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }

    const aspect = targetH / targetW;
    const scaleY = 2.0 / MODEL_VISIBLE_SPAN_Y;
    const scaleX = scaleY * aspect;

    this.mvpMatrix.loadIdentity();
    this.mvpMatrix.scale(scaleX, scaleY);
    this.mvpMatrix.translateRelative(-MODEL_CENTER_X, -MODEL_CENTER_Y - 0.008);
  }

  public setPointerTarget(normX: number, normY: number): void {
    this.targetGazeX = clamp(normX, -1, 1);
    this.targetGazeY = clamp(normY, -1, 1);
  }

  public resetPointerTarget(): void {
    this.targetGazeX = 0;
    this.targetGazeY = 0;
  }

  public setDragImpulse(vx: number, vy: number, dragging: boolean): void {
    this.isDragging = dragging;
    this.targetDragVx = clamp(vx, -45, 45);
    this.targetDragVy = clamp(vy, -45, 45);
  }

  public triggerHeadPat(): void {
    this.patTimer = 1.45;
  }

  public triggerPoke(): void {
    this.pokeTimer = 0.95;
  }

  public triggerSpeak(durationSeconds = 2.0): void {
    this.speakTimer = Math.max(this.speakTimer, durationSeconds);
  }

  public setFacialExpression(key: FacialExpressionKey | null): void {
    this.activeFacial = key;
  }

  public setMicActive(active: boolean): void {
    this.micActive = active;
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      this.stopLoop();
    } else if (!this.disposed && this.renderer) {
      this.lastTimestamp = performance.now();
      this.startLoop();
    }
  }

  private startLoop(): void {
    if (this.rafId || this.disposed) return;
    const tick = (now: number) => {
      if (this.disposed || this.paused) {
        this.rafId = 0;
        return;
      }
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = clamp(Number.isFinite(rawDt) ? rawDt : 0.016, 0.001, 0.05);

      this.updateAndRender(dt);
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  private setParam(id: string, value: number): void {
    const handle = this.paramIds[id];
    if (handle && this.model) {
      this.model.setParameterValueById(handle, value);
    }
  }

  private addParam(id: string, delta: number): void {
    const handle = this.paramIds[id];
    if (handle && this.model) {
      this.model.addParameterValueById(handle, delta);
    }
  }

  private updateBlink(dt: number): number {
    if (this.blinkPhase > 0) {
      this.blinkPhase -= dt;
      const t = 1 - clamp(this.blinkPhase / this.blinkDuration, 0, 1);
      // Smooth blink curve: closes quickly, reopens smoothly
      const closed = Math.sin(t * Math.PI);
      if (this.blinkPhase <= 0) {
        if (this.pendingDoubleBlink) {
          this.pendingDoubleBlink = false;
          this.blinkDuration = 0.14;
          this.blinkPhase = this.blinkDuration;
        } else {
          this.blinkTimer = 2.6 + Math.random() * 3.4;
        }
      }
      return 1 - closed;
    }

    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkDuration = 0.15 + Math.random() * 0.05;
      this.blinkPhase = this.blinkDuration;
      this.pendingDoubleBlink = Math.random() < 0.22;
    }
    return 1;
  }

  private updateAndRender(dt: number): void {
    const gl = this.gl;
    const model = this.model;
    const renderer = this.renderer;
    if (!gl || !model || !renderer) return;

    this.elapsed += dt;

    // 1. Restore default pose before applying procedural layers
    model.loadParameters();

    // 2. Smoothly blend expression/prop toggles (Key1..Key5)
    const expLerp = clamp(dt * 8.5, 0, 1);
    (Object.keys(KEY_PARAM_MAP) as AllExpressionKey[]).forEach((k) => {
      const target = k === "key5" ? (this.micActive ? 1 : 0) : this.activeFacial === k ? 1 : 0;
      this.keyWeights[k] = lerp(this.keyWeights[k], target, expLerp);
      if (this.keyWeights[k] > 0.001) {
        this.setParam(KEY_PARAM_MAP[k], this.keyWeights[k]);
      }
    });

    // 3. Smooth gaze tracking + subtle organic idle sway
    const gazeAlpha = clamp(dt * 7.0, 0, 1);
    this.gazeX = lerp(this.gazeX, this.targetGazeX, gazeAlpha);
    this.gazeY = lerp(this.gazeY, this.targetGazeY, gazeAlpha);

    const idleHeadX = Math.sin(this.elapsed * 0.85) * 4.2;
    const idleHeadY = Math.sin(this.elapsed * 1.12 + 0.7) * 2.6;
    const idleHeadZ = Math.sin(this.elapsed * 0.68 + 1.3) * 3.8;
    const micBob = this.keyWeights.key5 * Math.sin(this.elapsed * 3.8) * 5.2;

    // 4. Drag physics inertia (hair/ears swing with velocity!)
    const dragTargetTilt = this.isDragging ? clamp(-this.targetDragVx * 1.15, -26, 26) : 0;
    const dragTargetLift = this.isDragging ? clamp(-this.targetDragVy * 0.25 + 4.5, -4, 9) : 0;
    this.dragTilt = lerp(this.dragTilt, dragTargetTilt, clamp(dt * 12, 0, 1));
    this.dragLift = lerp(this.dragLift, dragTargetLift, clamp(dt * 10, 0, 1));
    this.targetDragVx = lerp(this.targetDragVx, 0, clamp(dt * 9, 0, 1));
    this.targetDragVy = lerp(this.targetDragVy, 0, clamp(dt * 9, 0, 1));

    // 5. Tap/Pat/Poke procedural bursts
    let patFactor = 0;
    let patTilt = 0;
    let patBounce = 0;
    if (this.patTimer > 0) {
      this.patTimer = Math.max(0, this.patTimer - dt);
      const norm = this.patTimer / 1.45;
      patFactor = Math.sin(clamp(norm * Math.PI, 0, Math.PI));
      patTilt = Math.sin(this.elapsed * 9.5) * 11 * patFactor;
      patBounce = Math.sin(norm * Math.PI * 2) * 3.2 * patFactor;
    }

    let pokeFactor = 0;
    let pokeBounce = 0;
    let pokeTilt = 0;
    if (this.pokeTimer > 0) {
      this.pokeTimer = Math.max(0, this.pokeTimer - dt);
      const norm = this.pokeTimer / 0.95;
      pokeFactor = Math.sin(clamp(norm * Math.PI, 0, Math.PI));
      pokeBounce = Math.sin((1 - norm) * Math.PI * 2.5) * 4.8 * pokeFactor;
      pokeTilt = Math.sin((1 - norm) * Math.PI * 3.0) * 12 * pokeFactor;
    }

    // 6. Combine head & body orientation
    const headX = clamp(this.gazeX * 26 + idleHeadX, -30, 30);
    const headY = clamp(this.gazeY * 20 + idleHeadY - patFactor * 5, -30, 30);
    const headZ = clamp(
      -this.gazeX * 7 + idleHeadZ + micBob + this.dragTilt + patTilt + pokeTilt,
      -30,
      30,
    );

    const bodyX = clamp(this.gazeX * 7.5 + Math.sin(this.elapsed * 0.65) * 2.0, -10, 10);
    const bodyY = clamp(this.gazeY * 4.5 + Math.sin(this.elapsed * 1.35) * 1.4, -10, 10);
    const bodyZ = clamp(
      this.gazeX * 3.2 + Math.sin(this.elapsed * 0.68 + 0.4) * 2.2 + this.dragTilt * 0.35 + micBob * 0.45,
      -10,
      10,
    );

    this.setParam("ParamAngleX", headX);
    this.setParam("ParamAngleY", headY);
    this.setParam("ParamAngleZ", headZ);
    this.setParam("ParamBodyAngleX", bodyX);
    this.setParam("ParamBodyAngleY", bodyY);
    this.setParam("ParamBodyAngleZ", bodyZ);
    this.setParam("ParamHipY", clamp(this.dragLift + patBounce + pokeBounce, -1, 10));

    // Eye gaze (note Q版丝瓜.vtube.json maps EyeRightX inverted: [-1..1] -> [1..-1],
    // so positive screen X = negative ParamEyeBallX!)
    this.setParam("ParamEyeBallX", clamp(this.gazeX * 0.85, -1, 1));
    this.setParam("ParamEyeBallY", clamp(this.gazeY * 0.75, -1, 1));

    // 7. Breathing & auto-blink + happy eye smile on head-pat
    const breath = (Math.sin(this.elapsed * 2.15) + 1) * 0.5;
    this.setParam("ParamBreath", breath);

    const blinkOpen = this.updateBlink(dt);
    const smileEye = clamp(patFactor * 0.95 + this.keyWeights.key2 * 0.65, 0, 1);
    const eyeOpen = clamp(blinkOpen * (1 - patFactor * 0.65), 0, 1);
    this.setParam("ParamEyeLOpen", eyeOpen);
    this.setParam("ParamEyeROpen", eyeOpen);
    this.setParam("ParamEyeLSmile", smileEye);
    this.setParam("ParamEyeRSmile", smileEye);
    if (patFactor > 0.02) {
      this.setParam("EyeL_Squint", patFactor * 0.55);
      this.setParam("EyeR_Squint", patFactor * 0.55);
      this.setParam("ParamBrowLY", patFactor * 0.45);
      this.setParam("ParamBrowRY", patFactor * 0.45);
    }

    // 8. Mouth talking / singing / smiling animation
    let mouthOpen = 0;
    if (this.speakTimer > 0) {
      this.speakTimer = Math.max(0, this.speakTimer - dt);
      const env = Math.min(1, this.speakTimer * 2.5);
      mouthOpen =
        (0.22 + 0.36 * Math.abs(Math.sin(this.elapsed * 13.5)) + 0.16 * Math.sin(this.elapsed * 7.2) ** 2) *
        env;
    } else if (this.keyWeights.key5 > 0.25) {
      // Soft humming / singing mouth motion while holding the butterfly mic
      mouthOpen =
        (0.14 + 0.28 * Math.abs(Math.sin(this.elapsed * 5.6))) * this.keyWeights.key5;
    }
    this.setParam("ParamMouthOpenY", clamp(mouthOpen, 0, 0.85));

    const mouthSmile = clamp(
      0.22 + patFactor * 0.75 + this.keyWeights.key2 * 0.7 - this.keyWeights.key4 * 0.95,
      -1,
      1,
    );
    this.setParam("ParamMouthForm", mouthSmile);

    if (this.keyWeights.key4 > 0.05) {
      this.addParam("ParamCheekPuff", this.keyWeights.key4 * 0.6);
    }

    // 9. Evaluate Cubism 5 physics (hair, butterfly ears, braid, ribbons, jelly eyes)
    this.physics?.evaluate(model, dt);

    // 10. Commit deformed vertices and render WebGL pass
    model.update();

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    renderer.setRenderState(
      null as unknown as WebGLFramebuffer,
      [0, 0, this.canvas.width, this.canvas.height],
    );
    renderer.setMvpMatrix(this.mvpMatrix);
    renderer.drawModel();
  }

  public dispose(): void {
    this.disposed = true;
    this.stopLoop();

    this.canvas.removeEventListener("webglcontextlost", this.handleContextLost);
    this.canvas.removeEventListener("webglcontextrestored", this.handleContextRestored);

    if (this.renderer) {
      this.renderer.release();
      this.renderer = null;
    }
    if (this.physics) {
      CubismPhysics.delete(this.physics);
      this.physics = null;
    }
    if (this.moc && this.model) {
      this.moc.deleteModel(this.model);
      this.model = null;
    }
    if (this.moc) {
      CubismMoc.delete(this.moc);
      this.moc = null;
    }
    if (this.gl) {
      for (const tex of this.textures) {
        this.gl.deleteTexture(tex);
      }
      this.textures = [];
      this.gl = null;
    }
  }
}
