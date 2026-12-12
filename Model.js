"use strict";

class Model {
  constructor(gl) {
    this.gl = gl;
    this.a = 1.5;
    this.b = 3;
    this.c = 2;
    this.d = 4;
    this.curveCount = 30;
    this.segments = 100;

    this.uCurves = this.generateUCurves();
    this.vCurves = this.generateVCurves();
    this.uBuffers = this.createBuffers(this.uCurves);
    this.vBuffers = this.createBuffers(this.vCurves);
  }

  // Encyclopedia of Analytical Surfaces, p. 558, Fig. 1 (u = t).
  getSurfacePoint(u, v) {
    const { a, b, c, d } = this;
    const sinV = Math.sin(v);
    const cosV = Math.cos(v);
    const cosU = Math.cos(u);
    const f = (a * b) / Math.sqrt((a * sinV) ** 2 + (b * cosV) ** 2);
    const g = (d * d - c * c) / f;
    const radius = 0.5 * (f * (1 + cosU) + g * (1 - cosU));

    return [radius * cosV, radius * sinV, 0.5 * (f - g) * Math.sin(u)];
  }

  generateUCurves() {
    return this.generateCurves((u, fixedV) => this.getSurfacePoint(u, fixedV));
  }

  generateVCurves() {
    return this.generateCurves((v, fixedU) => this.getSurfacePoint(fixedU, v));
  }

  generateCurves(pointAt) {
    const curves = [];
    const tau = 2 * Math.PI;
    for (let i = 0; i < this.curveCount; i++) {
      const fixed = (tau * i) / this.curveCount;
      const curve = new Float32Array(3 * (this.segments + 1));
      for (let j = 0; j < this.segments; j++) {
        const angle = (tau * j) / this.segments;
        curve.set(pointAt(angle, fixed), 3 * j);
      }
      // Repeat the first vertex to close the line strip exactly.
      curve.set(curve.subarray(0, 3), 3 * this.segments);
      curves.push(curve);
    }
    return curves;
  }

  createBuffers(curves) {
    const gl = this.gl;
    return curves.map((curve) => {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, curve, gl.STATIC_DRAW);
      return { buffer, count: curve.length / 3 };
    });
  }

  drawCurves(buffers, shader, color) {
    const gl = this.gl;
    gl.uniform4fv(shader.iColor, color);
    for (const { buffer, count } of buffers) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.vertexAttribPointer(shader.iAttribVertex, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINE_STRIP, 0, count);
    }
  }

  Draw(shader, showU, showV) {
    if (showU) this.drawCurves(this.uBuffers, shader, [0.23, 0.88, 0.84, 1]);
    if (showV) this.drawCurves(this.vBuffers, shader, [1, 0.71, 0.35, 1]);
  }
}
