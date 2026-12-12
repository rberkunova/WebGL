"use strict";

class Model {
  constructor(gl) {
    this.gl = gl;

    // Virich Cyclic Surface parameters
    this.a = 1.5;
    this.b = 3;
    this.c = 2;
    this.d = 4;

    this.uSegments = 60;
    this.vSegments = 60;

    // WebGL buffers
    this.vertexBuffer = gl.createBuffer();
    this.normalBuffer = gl.createBuffer();
    this.textureBuffer = gl.createBuffer();
    this.tangentBuffer = gl.createBuffer();
    this.indexBuffer = gl.createBuffer();

    this.indexCount = 0;
    this.vertexCount = 0;

    this.updateSurface(this.uSegments, this.vSegments);
  }

  // Virich Cyclic Surface
  getSurfacePoint(u, v) {
    const { a, b, c, d } = this;

    const sinV = Math.sin(v);
    const cosV = Math.cos(v);
    const sinU = Math.sin(u);
    const cosU = Math.cos(u);

    const f = (a * b) / Math.sqrt(a * a * sinV * sinV + b * b * cosV * cosV);

    const g = (d * d - c * c) / f;

    const radius = 0.5 * (f * (1 + cosU) + g * (1 - cosU));

    const x = radius * cosV;
    const y = radius * sinV;
    const z = 0.5 * (f - g) * sinU;

    return [x, y, z];
  }

  // Normalize a vector
  normalize(vector) {
    const length = Math.hypot(vector[0], vector[1], vector[2]);

    if (length < 0.000001) {
      return [0, 0, 0];
    }

    return [vector[0] / length, vector[1] / length, vector[2] / length];
  }

  // Vector cross product
  cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
  }

  // Vector dot product
  dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  // Calculate tangent along U
  calculateTangent(u, v) {
    const delta = 0.0001;

    const p1 = this.getSurfacePoint(u + delta, v);

    const p2 = this.getSurfacePoint(u - delta, v);

    return this.normalize([p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2]]);
  }

  // Calculate derivative along V
  calculateBitangent(u, v) {
    const delta = 0.0001;

    const p1 = this.getSurfacePoint(u, v + delta);

    const p2 = this.getSurfacePoint(u, v - delta);

    return this.normalize([p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2]]);
  }

  // Generate vertices and UV coordinates
  generateSurfaceData() {
    const vertices = [];
    const textureCoordinates = [];
    const tangents = [];
    const bitangents = [];

    const uStep = (2 * Math.PI) / this.uSegments;
    const vStep = (2 * Math.PI) / this.vSegments;

    for (let i = 0; i <= this.uSegments; i++) {
      const u = (i % this.uSegments) * uStep;

      for (let j = 0; j <= this.vSegments; j++) {
        const v = (j % this.vSegments) * vStep;

        const point = this.getSurfacePoint(u, v);

        vertices.push(point[0], point[1], point[2]);

        // UV coordinates
        textureCoordinates.push(i / this.uSegments, j / this.vSegments);

        const tangent = this.calculateTangent(u, v);

        tangents.push(tangent[0], tangent[1], tangent[2]);

        const bitangent = this.calculateBitangent(u, v);

        bitangents.push(bitangent[0], bitangent[1], bitangent[2]);
      }
    }

    return {
      vertices: new Float32Array(vertices),

      textureCoordinates: new Float32Array(textureCoordinates),

      tangents: new Float32Array(tangents),

      bitangents: new Float32Array(bitangents),
    };
  }

  // Generate triangle indices
  generateIndices() {
    const indices = [];

    const rowSize = this.vSegments + 1;

    for (let i = 0; i < this.uSegments; i++) {
      for (let j = 0; j < this.vSegments; j++) {
        const v0 = i * rowSize + j;
        const v1 = (i + 1) * rowSize + j;
        const v2 = (i + 1) * rowSize + j + 1;
        const v3 = i * rowSize + j + 1;

        indices.push(v0, v3, v2);
        indices.push(v0, v2, v1);
      }
    }

    return new Uint16Array(indices);
  }

  // Map duplicated UV seam vertices
  // to the same geometric vertex
  getSharedVertexIndex(index) {
    const rowSize = this.vSegments + 1;

    const i = Math.floor(index / rowSize);
    const j = index % rowSize;

    return (i % this.uSegments) * this.vSegments + (j % this.vSegments);
  }

  // Facet Area Weighted Average normals
  calculateNormals(vertices, indices) {
    const sharedNormals = new Float32Array(this.uSegments * this.vSegments * 3);

    const normals = new Float32Array(vertices.length);

    for (let i = 0; i < indices.length; i += 3) {
      const i0 = indices[i] * 3;
      const i1 = indices[i + 1] * 3;
      const i2 = indices[i + 2] * 3;

      const edge1 = [
        vertices[i1] - vertices[i0],

        vertices[i1 + 1] - vertices[i0 + 1],

        vertices[i1 + 2] - vertices[i0 + 2],
      ];

      const edge2 = [
        vertices[i2] - vertices[i0],

        vertices[i2 + 1] - vertices[i0 + 1],

        vertices[i2 + 2] - vertices[i0 + 2],
      ];

      const normal = this.cross(edge1, edge2);

      for (let k = 0; k < 3; k++) {
        const sharedIndex = this.getSharedVertexIndex(indices[i + k]) * 3;

        sharedNormals[sharedIndex] += normal[0];

        sharedNormals[sharedIndex + 1] += normal[1];

        sharedNormals[sharedIndex + 2] += normal[2];
      }
    }

    for (let i = 0; i < vertices.length / 3; i++) {
      const sharedIndex = this.getSharedVertexIndex(i) * 3;

      const normal = this.normalize([
        sharedNormals[sharedIndex],
        sharedNormals[sharedIndex + 1],
        sharedNormals[sharedIndex + 2],
      ]);

      normals[i * 3] = normal[0];
      normals[i * 3 + 1] = normal[1];
      normals[i * 3 + 2] = normal[2];
    }

    return normals;
  }

  // Gram-Schmidt orthogonalization
  // Variant 1: Prioritize Tangent
  orthogonalizeTangentSpace(normals, tangents, bitangents) {
    const finalTangents = new Float32Array((normals.length / 3) * 4);

    for (let i = 0; i < normals.length; i += 3) {
      // Preserve the tangent direction
      const T = this.normalize([tangents[i], tangents[i + 1], tangents[i + 2]]);

      const originalNormal = [normals[i], normals[i + 1], normals[i + 2]];

      const originalBitangent = [
        bitangents[i],
        bitangents[i + 1],
        bitangents[i + 2],
      ];

      const projection = this.dot(originalNormal, T);

      // Remove the tangent component
      // from the normal
      let N = this.normalize([
        originalNormal[0] - projection * T[0],
        originalNormal[1] - projection * T[1],
        originalNormal[2] - projection * T[2],
      ]);

      if (Math.hypot(...N) < 0.000001) {
        N = this.normalize(this.cross(originalBitangent, T));
      }

      const B = this.normalize(this.cross(N, T));

      // Preserve texture coordinate orientation
      const handedness = this.dot(B, originalBitangent) < 0 ? -1 : 1;

      normals[i] = N[0];
      normals[i + 1] = N[1];
      normals[i + 2] = N[2];

      const tangentIndex = (i / 3) * 4;

      finalTangents[tangentIndex] = T[0];
      finalTangents[tangentIndex + 1] = T[1];
      finalTangents[tangentIndex + 2] = T[2];

      finalTangents[tangentIndex + 3] = handedness;
    }

    return finalTangents;
  }

  // Upload data to a WebGL buffer
  uploadBuffer(buffer, data) {
    const gl = this.gl;

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  }

  // Create and update GPU buffers
  createBuffers(vertices, normals, textureCoordinates, tangents, indices) {
    const gl = this.gl;

    this.uploadBuffer(this.vertexBuffer, vertices);

    this.uploadBuffer(this.normalBuffer, normals);

    this.uploadBuffer(this.textureBuffer, textureCoordinates);

    this.uploadBuffer(this.tangentBuffer, tangents);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);

    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    this.indexCount = indices.length;
    this.vertexCount = vertices.length / 3;
  }

  // Rebuild surface geometry
  updateSurface(uSegments, vSegments) {
    this.uSegments = Number(uSegments);
    this.vSegments = Number(vSegments);

    const data = this.generateSurfaceData();

    const indices = this.generateIndices();

    const normals = this.calculateNormals(data.vertices, indices);

    const tangents = this.orthogonalizeTangentSpace(
      normals,
      data.tangents,
      data.bitangents,
    );

    this.createBuffers(
      data.vertices,
      normals,
      data.textureCoordinates,
      tangents,
      indices,
    );
  }

  // Configure vertex attributes
  bindAttribute(buffer, location, size) {
    const gl = this.gl;

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);

    gl.enableVertexAttribArray(location);
  }

  // Render indexed triangles
  Draw(shader) {
    const gl = this.gl;

    this.bindAttribute(this.vertexBuffer, shader.iAttribVertex, 3);

    this.bindAttribute(this.normalBuffer, shader.iAttribNormal, 3);

    this.bindAttribute(this.textureBuffer, shader.iAttribUV, 2);

    this.bindAttribute(this.tangentBuffer, shader.iAttribTangent, 4);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);

    gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0);
  }
}
