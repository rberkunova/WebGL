"use strict";

class Model {
  constructor(gl) {
    this.gl = gl;

    // Virich Cyclic Surface parameters
    this.a = 1.5;
    this.b = 3;
    this.c = 2;
    this.d = 4;

    // Surface granularity
    this.uSegments = 60;
    this.vSegments = 60;

    // WebGL buffers
    this.vertexBuffer = gl.createBuffer();
    this.normalBuffer = gl.createBuffer();
    this.indexBuffer = gl.createBuffer();

    this.indexCount = 0;
    this.vertexCount = 0;

    this.updateSurface(this.uSegments, this.vSegments);
  }

  // Virich Cyclic Surface
  // Encyclopedia of Analytical Surfaces, page 558, Fig. 1
  getSurfacePoint(u, v) {
    const { a, b, c, d } = this;

    const sinV = Math.sin(v);
    const cosV = Math.cos(v);
    const cosU = Math.cos(u);
    const sinU = Math.sin(u);

    const f = (a * b) / Math.sqrt(a * a * sinV * sinV + b * b * cosV * cosV);

    const g = (d * d - c * c) / f;

    const radius = 0.5 * (f * (1 + cosU) + g * (1 - cosU));

    const x = radius * cosV;
    const y = radius * sinV;
    const z = 0.5 * (f - g) * sinU;

    return [x, y, z];
  }

  // Generate surface vertices
  generateVertices() {
    const vertices = [];

    const uStep = (2 * Math.PI) / this.uSegments;
    const vStep = (2 * Math.PI) / this.vSegments;

    for (let i = 0; i < this.uSegments; i++) {
      const u = i * uStep;

      for (let j = 0; j < this.vSegments; j++) {
        const v = j * vStep;

        const point = this.getSurfacePoint(u, v);

        vertices.push(point[0], point[1], point[2]);
      }
    }

    return new Float32Array(vertices);
  }

  // Generate indexed triangles
  generateIndices() {
    const indices = [];

    for (let i = 0; i < this.uSegments; i++) {
      for (let j = 0; j < this.vSegments; j++) {
        const nextI = (i + 1) % this.uSegments;
        const nextJ = (j + 1) % this.vSegments;

        const v0 = i * this.vSegments + j;

        const v1 = nextI * this.vSegments + j;

        const v2 = nextI * this.vSegments + nextJ;

        const v3 = i * this.vSegments + nextJ;

        // First triangle
        indices.push(v0, v3, v2);

        // Second triangle
        indices.push(v0, v2, v1);
      }
    }

    return new Uint16Array(indices);
  }

  // Facet Area Weighted Average normals
  calculateNormals(vertices, indices) {
    const normals = new Float32Array(vertices.length);

    for (let i = 0; i < indices.length; i += 3) {
      const i0 = indices[i] * 3;
      const i1 = indices[i + 1] * 3;
      const i2 = indices[i + 2] * 3;

      // First edge
      const ax = vertices[i1] - vertices[i0];

      const ay = vertices[i1 + 1] - vertices[i0 + 1];

      const az = vertices[i1 + 2] - vertices[i0 + 2];

      // Second edge
      const bx = vertices[i2] - vertices[i0];

      const by = vertices[i2 + 1] - vertices[i0 + 1];

      const bz = vertices[i2 + 2] - vertices[i0 + 2];

      // Unnormalized cross product.
      // Its magnitude equals twice the triangle area.
      const nx = ay * bz - az * by;
      const ny = az * bx - ax * bz;
      const nz = ax * by - ay * bx;

      // Accumulate area-weighted facet normals
      // for all adjacent vertices.
      for (const index of [i0, i1, i2]) {
        normals[index] += nx;
        normals[index + 1] += ny;
        normals[index + 2] += nz;
      }
    }

    // Normalize accumulated vertex normals
    for (let i = 0; i < normals.length; i += 3) {
      const nx = normals[i];
      const ny = normals[i + 1];
      const nz = normals[i + 2];

      const length = Math.sqrt(nx * nx + ny * ny + nz * nz);

      if (length > 0) {
        normals[i] /= length;
        normals[i + 1] /= length;
        normals[i + 2] /= length;
      }
    }

    return normals;
  }

  // Upload geometry data to GPU
  createBuffers(vertices, normals, indices) {
    const gl = this.gl;

    // Vertex buffer
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);

    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

    // Normal buffer
    gl.bindBuffer(gl.ARRAY_BUFFER, this.normalBuffer);

    gl.bufferData(gl.ARRAY_BUFFER, normals, gl.STATIC_DRAW);

    // Index buffer
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);

    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    this.indexCount = indices.length;
    this.vertexCount = vertices.length / 3;
  }

  // Rebuild surface after changing granularity
  updateSurface(uSegments, vSegments) {
    this.uSegments = Number(uSegments);
    this.vSegments = Number(vSegments);

    const vertices = this.generateVertices();
    const indices = this.generateIndices();

    const normals = this.calculateNormals(vertices, indices);

    this.createBuffers(vertices, normals, indices);
  }

  // Render indexed triangles
  Draw(shader) {
    const gl = this.gl;

    // Vertex coordinates
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);

    gl.vertexAttribPointer(shader.iAttribVertex, 3, gl.FLOAT, false, 0, 0);

    gl.enableVertexAttribArray(shader.iAttribVertex);

    // Vertex normals
    gl.bindBuffer(gl.ARRAY_BUFFER, this.normalBuffer);

    gl.vertexAttribPointer(shader.iAttribNormal, 3, gl.FLOAT, false, 0, 0);

    gl.enableVertexAttribArray(shader.iAttribNormal);

    // Triangle indices
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);

    gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0);
  }
}
