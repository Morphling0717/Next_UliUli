declare namespace Live2DCubismCore {
  export const AlignofMoc: number;
  export const AlignofModel: number;
  export const MocVersion_Unknown: number;
  export const MocVersion_30: number;
  export const MocVersion_33: number;
  export const MocVersion_40: number;
  export const MocVersion_42: number;
  export const MocVersion_50: number;
  export const ParameterType_Normal: number;
  export const ParameterType_BlendShape: number;

  export type csmParameterType = number;
  export type csmLogFunction = (message: string) => void;

  export class Version {
    static csmGetVersion(): number;
    static csmGetLatestMocVersion(): number;
    static csmGetMocVersion(moc: Moc, address: ArrayBuffer): number;
  }

  export class Logging {
    static csmGetLogFunction(): csmLogFunction;
    static csmSetLogFunction(handler: csmLogFunction): void;
  }

  export class Memory {
    static initializeAmountOfMemory(memorySize?: number): void;
  }

  export class Moc {
    readonly _ptr: number;
    hasMocConsistency(address: ArrayBuffer): number;
    static fromArrayBuffer(buffer: ArrayBuffer): Moc;
    _release(): void;
  }

  export class CanvasInfo {
    readonly CanvasWidth: number;
    readonly CanvasHeight: number;
    readonly CanvasOriginX: number;
    readonly CanvasOriginY: number;
    readonly PixelsPerUnit: number;
  }

  export class Parameters {
    readonly count: number;
    readonly ids: string[];
    readonly types: Int32Array;
    readonly minimumValues: Float32Array;
    readonly maximumValues: Float32Array;
    readonly defaultValues: Float32Array;
    readonly values: Float32Array;
    readonly repeats: Uint8Array;
    readonly keyCounts: Int32Array;
    readonly keyValues: Float32Array[];
  }

  export class Parts {
    readonly count: number;
    readonly ids: string[];
    readonly opacities: Float32Array;
    readonly parentIndices: Int32Array;
  }

  export class Drawables {
    readonly count: number;
    readonly ids: string[];
    readonly constantFlags: Uint8Array;
    readonly dynamicFlags: Uint8Array;
    readonly textureIndices: Int32Array;
    readonly drawOrders: Int32Array;
    readonly renderOrders: Int32Array;
    readonly opacities: Float32Array;
    readonly maskCounts: Int32Array;
    readonly masks: Int32Array[];
    readonly vertexCounts: Int32Array;
    readonly vertexPositions: Float32Array[];
    readonly vertexUvs: Float32Array[];
    readonly indexCounts: Int32Array;
    readonly indices: Uint16Array[];
    readonly multiplyColors: Float32Array;
    readonly screenColors: Float32Array;
    readonly parentPartIndices: Int32Array;
    resetDynamicFlags(): void;
  }

  export class Model {
    readonly canvasinfo: CanvasInfo;
    readonly parameters: Parameters;
    readonly parts: Parts;
    readonly drawables: Drawables;
    update(): void;
    release(): void;
    static fromMoc(moc: Moc): Model;
  }

  export class Utils {
    static hasBlendAdditiveBit(bitfield: number): boolean;
    static hasBlendMultiplicativeBit(bitfield: number): boolean;
    static hasIsDoubleSidedBit(bitfield: number): boolean;
    static hasIsInvertedMaskBit(bitfield: number): boolean;
    static hasIsVisibleBit(bitfield: number): boolean;
    static hasVisibilityDidChangeBit(bitfield: number): boolean;
    static hasOpacityDidChangeBit(bitfield: number): boolean;
    static hasDrawOrderDidChangeBit(bitfield: number): boolean;
    static hasRenderOrderDidChangeBit(bitfield: number): boolean;
    static hasVertexPositionsDidChangeBit(bitfield: number): boolean;
    static hasBlendColorDidChangeBit(bitfield: number): boolean;
  }
}
