"use strict";

let gl, surface, shProgram, spaceball;
let showU, showV;

function createProgram(gl, vertexSource, fragmentSource) {
  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader));
    }
    return shader;
  }

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program));
  }
  return program;
}

function initGL() {
  const prog = createProgram(gl, vertexShaderSource, fragmentShaderSource);
  gl.useProgram(prog);
  shProgram = {
    iAttribVertex: gl.getAttribLocation(prog, "vertex"),
    iModelViewProjectionMatrix: gl.getUniformLocation(
      prog,
      "ModelViewProjectionMatrix",
    ),
    iColor: gl.getUniformLocation(prog, "color"),
  };
  gl.enableVertexAttribArray(shProgram.iAttribVertex);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0.035, 0.067, 0.12, 1);
  surface = new Model(gl);
}

function draw() {
  const canvas = gl.canvas;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
  const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  gl.viewport(0, 0, width, height);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  const aspect = width / height;
  const fov = 2 * Math.atan(0.35 / Math.min(1, aspect));
  const projection = m4.perspective(fov, aspect, 10, 45);
  const tilt = m4.axisRotation([1, 0, 0], -0.48);
  const rotation = m4.multiply(spaceball.getViewMatrix(), tilt);
  const view = m4.multiply(m4.translation(0, 0, -26), rotation);
  const mvp = m4.multiply(projection, view);
  gl.uniformMatrix4fv(shProgram.iModelViewProjectionMatrix, false, mvp);
  surface.Draw(shProgram, showU.checked, showV.checked);
}

function init() {
  const canvas = document.getElementById("webglcanvas");
  showU = document.getElementById("show-u");
  showV = document.getElementById("show-v");
  try {
    gl = canvas.getContext("webgl", { antialias: true });
    if (!gl) throw new Error("WebGL is unavailable in this browser.");
    initGL();
    spaceball = new TrackballRotator(canvas, draw, 0);
    for (const input of [showU, showV]) {
      input.addEventListener("change", () => {
        if (!showU.checked && !showV.checked) {
          (input === showU ? showV : showU).checked = true;
        }
        draw();
      });
    }
    window.addEventListener("resize", draw);
    draw();
  } catch (error) {
    document.getElementById("message").textContent = error.message;
    console.error(error);
  }
}

window.addEventListener("load", init);
