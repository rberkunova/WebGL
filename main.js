"use strict";

let gl;
let surface;
let shProgram;
let spaceball;
let textureHandler;

let uSlider;
let vSlider;

let uValue;
let vValue;

let vertexCount;
let triangleCount;

let diffuseCheckbox;
let specularCheckbox;
let normalCheckbox;

let lightAngle = 0;
let previousTime = null;

let texturesReady = false;

// Create shader program
function createProgram(gl, vertexSource, fragmentSource) {
  function compileShader(type, source) {
    const shader = gl.createShader(type);

    gl.shaderSource(shader, source);
    gl.compileShader(shader);

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const error = gl.getShaderInfoLog(shader);

      gl.deleteShader(shader);

      throw new Error("Shader compilation error: " + error);
    }

    return shader;
  }

  const vertexShader = compileShader(gl.VERTEX_SHADER, vertexSource);

  const fragmentShader = compileShader(gl.FRAGMENT_SHADER, fragmentSource);

  const program = gl.createProgram();

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);

  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error("Shader linking error: " + gl.getProgramInfoLog(program));
  }

  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  return program;
}

// Initialize WebGL
function initGL() {
  const program = createProgram(gl, vertexShaderSource, fragmentShaderSource);

  gl.useProgram(program);

  shProgram = {
    program: program,

    // Vertex attributes
    iAttribVertex: gl.getAttribLocation(program, "vertex"),

    iAttribNormal: gl.getAttribLocation(program, "normal"),

    iAttribUV: gl.getAttribLocation(program, "textureCoordinate"),

    iAttribTangent: gl.getAttribLocation(program, "tangent"),

    // Matrices
    iModelViewMatrix: gl.getUniformLocation(program, "ModelViewMatrix"),

    iProjectionMatrix: gl.getUniformLocation(program, "ProjectionMatrix"),

    // Light source
    iLightPosition: gl.getUniformLocation(program, "lightPosition"),

    // Textures
    iDiffuseTexture: gl.getUniformLocation(program, "diffuseTexture"),

    iSpecularTexture: gl.getUniformLocation(program, "specularTexture"),

    iNormalTexture: gl.getUniformLocation(program, "normalTexture"),

    // Texture visibility controls
    iUseDiffuseTexture: gl.getUniformLocation(program, "useDiffuseTexture"),

    iUseSpecularTexture: gl.getUniformLocation(program, "useSpecularTexture"),

    iUseNormalTexture: gl.getUniformLocation(program, "useNormalTexture"),
  };

  gl.enable(gl.DEPTH_TEST);

  gl.depthFunc(gl.LEQUAL);

  gl.clearColor(0.035, 0.067, 0.12, 1.0);

  surface = new Model(gl);

  textureHandler = new TextureHandler(gl);
}

// Transform point using ModelView matrix
function transformPoint(matrix, point) {
  const x = point[0];
  const y = point[1];
  const z = point[2];

  return [
    matrix[0] * x + matrix[4] * y + matrix[8] * z + matrix[12],

    matrix[1] * x + matrix[5] * y + matrix[9] * z + matrix[13],

    matrix[2] * x + matrix[6] * y + matrix[10] * z + matrix[14],
  ];
}

// Resize canvas
function resizeCanvas() {
  const canvas = gl.canvas;

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  const width = Math.max(1, Math.round(canvas.clientWidth * pixelRatio));

  const height = Math.max(1, Math.round(canvas.clientHeight * pixelRatio));

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  gl.viewport(0, 0, canvas.width, canvas.height);
}

// Draw textured surface
function draw() {
  if (!gl || !surface || !spaceball || !texturesReady) {
    return;
  }

  resizeCanvas();

  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  gl.useProgram(shProgram.program);

  const canvas = gl.canvas;

  const aspect = canvas.width / canvas.height;

  // Perspective projection
  const fieldOfView = 2 * Math.atan(0.35 / Math.min(1, aspect));

  const projectionMatrix = m4.perspective(fieldOfView, aspect, 1, 100);

  // Initial model rotation
  const initialRotation = m4.axisRotation([1, 0, 0], -0.48);

  // Mouse rotation
  const mouseRotation = spaceball.getViewMatrix();

  const rotationMatrix = m4.multiply(mouseRotation, initialRotation);

  // Camera translation
  const translationMatrix = m4.translation(0, 0, -26);

  // ModelView matrix
  const modelViewMatrix = m4.multiply(translationMatrix, rotationMatrix);

  gl.uniformMatrix4fv(shProgram.iModelViewMatrix, false, modelViewMatrix);

  gl.uniformMatrix4fv(shProgram.iProjectionMatrix, false, projectionMatrix);

  // Rotating point light
  const lightRadius = 14;

  const lightPosition = [
    lightRadius * Math.cos(lightAngle),
    6,
    lightRadius * Math.sin(lightAngle),
  ];

  const transformedLightPosition = transformPoint(
    modelViewMatrix,
    lightPosition,
  );

  gl.uniform3fv(shProgram.iLightPosition, transformedLightPosition);

  // Bind diffuse, specular and normal textures
  textureHandler.bindTextures(shProgram);

  // Enable or disable individual textures
  gl.uniform1i(shProgram.iUseDiffuseTexture, diffuseCheckbox.checked ? 1 : 0);

  gl.uniform1i(shProgram.iUseSpecularTexture, specularCheckbox.checked ? 1 : 0);

  gl.uniform1i(shProgram.iUseNormalTexture, normalCheckbox.checked ? 1 : 0);

  surface.Draw(shProgram);
}

// Animate light source
function animate(currentTime) {
  if (previousTime === null) {
    previousTime = currentTime;
  }

  const deltaTime = Math.min((currentTime - previousTime) / 1000, 0.1);

  previousTime = currentTime;

  const lightSpeed = 0.7;

  lightAngle += deltaTime * lightSpeed;

  if (lightAngle >= 2 * Math.PI) {
    lightAngle -= 2 * Math.PI;
  }

  draw();

  requestAnimationFrame(animate);
}

// Update surface after changing sliders
function updateSurface() {
  const uSegments = Number(uSlider.value);
  const vSegments = Number(vSlider.value);

  uValue.textContent = uSegments;
  vValue.textContent = vSegments;

  surface.updateSurface(uSegments, vSegments);

  updateStatistics();
}

// Update geometry statistics
function updateStatistics() {
  vertexCount.textContent = surface.vertexCount.toLocaleString("en-US");

  triangleCount.textContent = (surface.indexCount / 3).toLocaleString("en-US");
}

// Initialize user interface
function initControls() {
  uSlider = document.getElementById("u-slider");

  vSlider = document.getElementById("v-slider");

  uValue = document.getElementById("u-value");

  vValue = document.getElementById("v-value");

  vertexCount = document.getElementById("vertex-count");

  triangleCount = document.getElementById("triangle-count");

  diffuseCheckbox = document.getElementById("diffuse-checkbox");

  specularCheckbox = document.getElementById("specular-checkbox");

  normalCheckbox = document.getElementById("normal-checkbox");

  uSlider.addEventListener("input", updateSurface);

  vSlider.addEventListener("input", updateSurface);

  diffuseCheckbox.addEventListener("change", draw);

  specularCheckbox.addEventListener("change", draw);

  normalCheckbox.addEventListener("change", draw);

  updateSurface();
}

// Main initialization
async function init() {
  const canvas = document.getElementById("webglcanvas");

  const message = document.getElementById("message");

  try {
    gl = canvas.getContext("webgl", {
      antialias: true,
    });

    if (!gl) {
      throw new Error("WebGL is not supported by your browser.");
    }

    initGL();

    spaceball = new TrackballRotator(canvas, draw, 0);

    initControls();

    message.textContent = "Loading textures...";

    // Wait until all textures are loaded
    await textureHandler.loadAll();

    texturesReady = true;

    message.textContent = "Drag to rotate the surface.";

    window.addEventListener("resize", draw);

    requestAnimationFrame(animate);
  } catch (error) {
    message.textContent = error.message;

    message.style.color = "#ff8080";

    console.error(error);
  }
}

window.addEventListener("load", init);
