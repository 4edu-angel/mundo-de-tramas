import * as THREE from "three";

export const PAGE_VERTEX_SHADER = /* glsl */ `
  uniform float uPageWidth;
  uniform float uPageHeight;
  uniform float uProgress;      // 0.0 (direita) -> 1.0 (esquerda)
  uniform float uDragY;         // -1.0 (base) -> +1.0 (topo)
  uniform float uVelocity;      // velocidade assinada do movimento
  uniform float uTurnDir;       // +1.0 avancando, -1.0 retornando
  uniform float uHoverCorner;   // 0.0..1.0 curvatura antecipatoria no canto
  uniform float uHoverSide;     // +1.0 canto inferior direito, -1.0 canto inferior esquerdo
  uniform float uOpenFactor;    // 0.0 fechado plano -> 1.0 aberto com arco organico
  uniform float uZRight;        // altura Z em repouso na pilha direita
  uniform float uZLeft;         // altura Z em repouso na pilha esquerda
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying float vBendFactor;
  varying float vLocalProgress;

  const float PI = 3.14159265359;

  vec3 computeDeformedPosition(vec2 uv, out float outBend, out float outLocalP) {
    float u = clamp(uv.x, 0.0, 1.0);
    float v = clamp(uv.y, 0.0, 1.0);
    float yLocal = (v - 0.5) * uPageHeight;

    float turnEnvelope = sin(clamp(uProgress, 0.0, 1.0) * PI);
    float yNorm = (v - 0.5) * 2.0;
    float distFromGrab = clamp(abs(yNorm - uDragY) * 0.5, 0.0, 1.0);

    // Atraso diagonal por ponto de pega + flexibilidade elastica do papel (zero na lombada u=0)
    float cornerLag = distFromGrab * pow(u, 1.25) * 0.24 * turnEnvelope;
    float flexLag = (u * u) * 0.14 * turnEnvelope;
    float velInertia = clamp(uVelocity, -3.5, 3.5) * 0.042 * (u * u) * turnEnvelope;
    float dirSign = uTurnDir >= 0.0 ? 1.0 : -1.0;

    float totalLag = (cornerLag + flexLag) * dirSign + velInertia;
    float localP = clamp(uProgress - totalLag, 0.0, 1.0);
    float theta = localP * PI;

    // Arco organico refinado de livro capa dura aberto: preserva volume real sem distorcer tabelas
    float openArchProfile = sin(u * PI) * pow(1.0 - u * 0.35, 0.55);
    float gutterDip = -0.011 * exp(-u * 12.0);
    float restArch = (openArchProfile * 0.058 + gutterDip) * uOpenFactor;

    // Curvatura cilindrica / Bezier durante a virada
    float r = u * uPageWidth;
    float liftArch = sin(theta) * sin(u * PI) * (0.29 + 0.14 * distFromGrab);

    // Compressao radial discreta preservando o comprimento fisico da folha
    float radialScale = 1.0 - 0.032 * sin(theta) * sin(u * PI);
    float xPos = r * radialScale * cos(theta);
    float zArc = r * radialScale * sin(theta) + liftArch * 0.44;

    // Ondulacao discreta de pergaminho em movimento rapido
    float flutter = sin(u * 10.0 - uTime * 11.5) *
                    smoothstep(0.32, 1.0, u) *
                    min(1.8, abs(uVelocity)) *
                    0.016 *
                    turnEnvelope;

    // Empilhamento Z sem atravessamento entre pilha direita e pilha esquerda
    float stackZ = mix(uZRight, uZLeft, smoothstep(0.06, 0.94, localP));
    float midLift = 0.042 * turnEnvelope;
    float zPos = stackZ + zArc + restArch * (1.0 - 0.68 * turnEnvelope) + midLift + flutter;

    // Curvatura antecipatoria (dog-ear peel) ao aproximar o cursor do canto inferior
    float peelStrength = uHoverCorner * (1.0 - turnEnvelope);
    if (peelStrength > 0.001) {
      float diag = (u - 0.56) + (0.44 - v);
      float peelMask = smoothstep(0.0, 0.64, diag);
      float peelSq = peelMask * peelMask * peelStrength;
      float sideDir = uHoverSide >= 0.0 ? 1.0 : -1.0;
      xPos -= sideDir * peelSq * 0.19;
      zPos += peelSq * 0.28;
      yLocal += peelSq * 0.04;
    }

    outBend = clamp(liftArch + peelStrength * 0.25, 0.0, 1.0);
    outLocalP = localP;
    return vec3(xPos, yLocal, zPos);
  }

  void main() {
    vUv = uv;

    float bend = 0.0;
    float localP = 0.0;
    vec3 pos = computeDeformedPosition(uv, bend, localP);

    float eps = 0.012;
    float dummyB, dummyP;
    vec2 uvDu = vec2(min(1.0, uv.x + eps), uv.y);
    vec2 uvDv = vec2(uv.x, min(1.0, uv.y + eps));
    vec3 posDu = computeDeformedPosition(uvDu, dummyB, dummyP);
    vec3 posDv = computeDeformedPosition(uvDv, dummyB, dummyP);

    vec3 tangentU = uv.x + eps <= 1.0
      ? (posDu - pos)
      : (pos - computeDeformedPosition(vec2(max(0.0, uv.x - eps), uv.y), dummyB, dummyP));
    vec3 tangentV = uv.y + eps <= 1.0
      ? (posDv - pos)
      : (pos - computeDeformedPosition(vec2(uv.x, max(0.0, uv.y - eps)), dummyB, dummyP));

    vec3 localNormal = normalize(cross(tangentU, tangentV));

    vBendFactor = bend;
    vLocalProgress = localP;

    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * localNormal);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const PAGE_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uFrontMap;
  uniform sampler2D uBackMap;
  uniform float uCastShadowPos;      // 0..1 posicao horizontal da sombra da folha acima
  uniform float uCastShadowStrength; // 0..1 intensidade da sombra projetada
  uniform float uCastShadowSide;     // +1 sombra sobre lado direito, -1 sobre lado esquerdo
  uniform float uIndexHoverMinY;     // faixa UV Y destacada no indice (0..1)
  uniform float uIndexHoverMaxY;
  uniform float uIndexHoverStrength; // 0..1
  uniform float uIsIndexFront;       // 1.0 se a frente for o Indice
  uniform float uIsIndexBack;        // 1.0 se o verso for o Indice
  uniform float uOpenFactor;
  uniform float uSharpenStrength;    // 0.0 em low/software, ~0.52 em GPUs dedicadas

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying float vBendFactor;
  varying float vLocalProgress;

  // Amostragem nitida com bias negativo de mipmap + micro unsharp mask adaptativo a densidade de pixels
  vec3 sampleCrispPage(sampler2D mapTex, vec2 uv) {
    float lodBias = -0.58;
    vec3 center = texture2D(mapTex, uv, lodBias).rgb;
    if (uSharpenStrength <= 0.01) {
      return center;
    }

    // Passo baseado na derivada em tela (100% adaptativo a resolucao/zoom sem serrilhado)
    vec2 px = max(fwidth(uv) * 0.55, vec2(0.00032));
    vec3 n = texture2D(mapTex, uv + vec2(0.0, px.y), lodBias).rgb;
    vec3 s = texture2D(mapTex, uv - vec2(0.0, px.y), lodBias).rgb;
    vec3 e = texture2D(mapTex, uv + vec2(px.x, 0.0), lodBias).rgb;
    vec3 w = texture2D(mapTex, uv - vec2(px.x, 0.0), lodBias).rgb;

    vec3 blur = (n + s + e + w) * 0.25;
    vec3 detail = center - blur;
    vec3 sharpened = center + clamp(detail, vec3(-0.14), vec3(0.14)) * uSharpenStrength;
    return clamp(sharpened, 0.0, 1.0);
  }

  void main() {
    bool isFront = gl_FrontFacing;
    vec2 sampleUv = isFront ? vUv : vec2(1.0 - vUv.x, vUv.y);
    vec3 texRgb = isFront
      ? sampleCrispPage(uFrontMap, sampleUv)
      : sampleCrispPage(uBackMap, sampleUv);

    // Normal consistente em frente e verso
    vec3 N = normalize(isFront ? vWorldNormal : -vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);

    // Iluminacao calibrada para leitura cristalina + materialidade real de pergaminho
    vec3 keyLightDir = normalize(vec3(-0.24, 0.36, 0.96));
    vec3 fillLightDir = normalize(vec3(0.45, -0.12, 0.88));

    float ndlKey = max(dot(N, keyLightDir), 0.0);
    float ndlFill = max(dot(N, fillLightDir), 0.0);

    // Papel antigo fosco: brilho especular estritamente modulado pela luminancia do papel,
    // preservando tinta preta e carmesim 100% densas e sem lavagem acinzentada!
    float paperLuma = dot(texRgb, vec3(0.299, 0.587, 0.114));
    vec3 H = normalize(keyLightDir + V);
    float spec = pow(max(dot(N, H), 0.0), 28.0) * 0.024 * (paperLuma * paperLuma);

    // Curva tonal que preserva o contraste impresso e responde fisicamente a dobradura
    float diffuseTerm = 0.52 + 0.42 * ndlKey + 0.10 * ndlFill;
    vec3 warmTint = mix(vec3(0.985, 0.965, 0.935), vec3(1.015, 0.995, 0.965), ndlKey);
    vec3 lighting = warmTint * diffuseTerm;

    // Ambient Occlusion cirurgico somente no vinco fisico da lombada (sem escurecer tabelas)
    float gutterAO = mix(0.70, 1.0, smoothstep(0.0, 0.088, vUv.x));
    gutterAO = mix(1.0, gutterAO, uOpenFactor);

    // Self-shadowing organico durante a curvatura da folha
    float bendShade = 1.0 - vBendFactor * 0.18 * (1.0 - ndlKey * 0.75);

    // Sombra projetada dinamica da folha imediatamente acima durante virada ou hover
    float castShadow = 1.0;
    if (uCastShadowStrength > 0.005) {
      float distFromSpine = vUv.x;
      float shadowMask = 1.0 - smoothstep(
        max(0.0, uCastShadowPos - 0.26),
        min(1.0, uCastShadowPos + 0.16),
        distFromSpine
      );
      castShadow = 1.0 - shadowMask * uCastShadowStrength * 0.42;
    }

    // Delicado acabamento nas extremidades fisicas da folha
    float edgeX = smoothstep(0.0, 0.012, vUv.x) * smoothstep(1.0, 0.988, vUv.x);
    float edgeY = smoothstep(0.0, 0.010, vUv.y) * smoothstep(1.0, 0.990, vUv.y);
    float deckleEdge = mix(0.93, 1.0, edgeX * edgeY);

    // Micro reforco de contraste nas tintas escuras/carmesim (compensa compressao ACES)
    vec3 inkEnhanced = pow(max(texRgb, vec3(0.0001)), vec3(1.04));

    vec3 finalColor = inkEnhanced * lighting * gutterAO * bendShade * castShadow * deckleEdge;
    finalColor += vec3(0.98, 0.93, 0.80) * spec * gutterAO;

    // Destaque dourado quente + barra vertical vermelho imperial ao passar sobre um capitulo na Pagina 01 (Indice)
    float isIndexSurface = isFront ? uIsIndexFront : uIsIndexBack;
    if (isIndexSurface > 0.5 && uIndexHoverStrength > 0.01) {
      float inRow = step(uIndexHoverMinY, sampleUv.y) * step(sampleUv.y, uIndexHoverMaxY);
      float inMargin = step(0.078, sampleUv.x) * step(sampleUv.x, 0.93);
      float highlight = inRow * inMargin * uIndexHoverStrength;
      finalColor = mix(
        finalColor,
        finalColor * vec3(1.06, 0.99, 0.84) + vec3(0.11, 0.075, 0.018),
        highlight * 0.62
      );

      // Filete vertical vermelho imperial na borda esquerda da linha destacada (espaco linear -> #790D0D)
      float leftAccentBar =
        inRow *
        step(0.068, sampleUv.x) *
        step(sampleUv.x, 0.082) *
        uIndexHoverStrength;
      vec3 imperialRedLinear = vec3(0.22, 0.012, 0.01);
      finalColor = mix(finalColor, imperialRedLinear, leftAccentBar * 0.92);
    }

    gl_FragColor = vec4(finalColor, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export interface PageShaderUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uPageWidth: THREE.IUniform<number>;
  uPageHeight: THREE.IUniform<number>;
  uProgress: THREE.IUniform<number>;
  uDragY: THREE.IUniform<number>;
  uVelocity: THREE.IUniform<number>;
  uTurnDir: THREE.IUniform<number>;
  uHoverCorner: THREE.IUniform<number>;
  uHoverSide: THREE.IUniform<number>;
  uOpenFactor: THREE.IUniform<number>;
  uZRight: THREE.IUniform<number>;
  uZLeft: THREE.IUniform<number>;
  uTime: THREE.IUniform<number>;
  uFrontMap: THREE.IUniform<THREE.Texture>;
  uBackMap: THREE.IUniform<THREE.Texture>;
  uCastShadowPos: THREE.IUniform<number>;
  uCastShadowStrength: THREE.IUniform<number>;
  uCastShadowSide: THREE.IUniform<number>;
  uIndexHoverMinY: THREE.IUniform<number>;
  uIndexHoverMaxY: THREE.IUniform<number>;
  uIndexHoverStrength: THREE.IUniform<number>;
  uIsIndexFront: THREE.IUniform<number>;
  uIsIndexBack: THREE.IUniform<number>;
  uSharpenStrength: THREE.IUniform<number>;
}

/**
 * Cria geometria de pagina subdividida com pivot exatamente na lombada (x = 0 .. pageWidth).
 */
export function createPageGeometry(
  pageWidth: number,
  pageHeight: number,
  segmentsX: number,
  segmentsY: number
): THREE.PlaneGeometry {
  const geom = new THREE.PlaneGeometry(
    pageWidth,
    pageHeight,
    segmentsX,
    segmentsY
  );
  geom.translate(pageWidth / 2, 0, 0);
  return geom;
}

/**
 * Instancia um ShaderMaterial double-sided da engine PageCurlEngine.
 */
export function createPageCurlMaterial(params: {
  pageWidth: number;
  pageHeight: number;
  frontTexture: THREE.Texture;
  backTexture: THREE.Texture;
  zRight: number;
  zLeft: number;
  isIndexFront?: boolean;
  isIndexBack?: boolean;
  sharpenStrength?: number;
}): THREE.ShaderMaterial {
  const uniforms: PageShaderUniforms = {
    uPageWidth: { value: params.pageWidth },
    uPageHeight: { value: params.pageHeight },
    uProgress: { value: 0 },
    uDragY: { value: -0.55 },
    uVelocity: { value: 0 },
    uTurnDir: { value: 1 },
    uHoverCorner: { value: 0 },
    uHoverSide: { value: 1 },
    uOpenFactor: { value: 0 },
    uZRight: { value: params.zRight },
    uZLeft: { value: params.zLeft },
    uTime: { value: 0 },
    uFrontMap: { value: params.frontTexture },
    uBackMap: { value: params.backTexture },
    uCastShadowPos: { value: 0 },
    uCastShadowStrength: { value: 0 },
    uCastShadowSide: { value: 1 },
    uIndexHoverMinY: { value: 0 },
    uIndexHoverMaxY: { value: 0 },
    uIndexHoverStrength: { value: 0 },
    uIsIndexFront: { value: params.isIndexFront ? 1 : 0 },
    uIsIndexBack: { value: params.isIndexBack ? 1 : 0 },
    uSharpenStrength: { value: params.sharpenStrength ?? 0.52 },
  };

  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader: PAGE_VERTEX_SHADER,
    fragmentShader: PAGE_FRAGMENT_SHADER,
    side: THREE.DoubleSide,
  });
}
