"use strict";

class TextureHandler {
  constructor(gl) {
    this.gl = gl;

    this.diffuseTexture = null;
    this.specularTexture = null;
    this.normalTexture = null;
  }

  // Check whether texture dimensions
  // are powers of two
  isPowerOfTwo(value) {
    return value > 0 && (value & (value - 1)) === 0;
  }

  // Load a texture from an image
  loadTexture(url) {
    const gl = this.gl;

    return new Promise((resolve, reject) => {
      const texture = gl.createTexture();

      if (!texture) {
        reject(new Error("Could not create texture: " + url));

        return;
      }

      const image = new Image();

      image.onload = () => {
        try {
          gl.bindTexture(gl.TEXTURE_2D, texture);

          // Match image coordinates with UV
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

          gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);

          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            image,
          );

          const powerOfTwo =
            this.isPowerOfTwo(image.width) && this.isPowerOfTwo(image.height);

          if (powerOfTwo) {
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);

            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);

            gl.generateMipmap(gl.TEXTURE_2D);

            gl.texParameteri(
              gl.TEXTURE_2D,
              gl.TEXTURE_MIN_FILTER,
              gl.LINEAR_MIPMAP_LINEAR,
            );
          } else {
            gl.texParameteri(
              gl.TEXTURE_2D,
              gl.TEXTURE_WRAP_S,
              gl.CLAMP_TO_EDGE,
            );

            gl.texParameteri(
              gl.TEXTURE_2D,
              gl.TEXTURE_WRAP_T,
              gl.CLAMP_TO_EDGE,
            );

            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          }

          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

          gl.bindTexture(gl.TEXTURE_2D, null);

          resolve(texture);
        } catch (error) {
          gl.deleteTexture(texture);

          reject(error);
        }
      };

      image.onerror = () => {
        gl.deleteTexture(texture);

        reject(new Error("Failed to load texture: " + url));
      };

      image.src = url;
    });
  }

  // Load all three textures
  async loadAll() {
    const textures = await Promise.all([
      this.loadTexture("./Textures/diffuse.png"),

      this.loadTexture("./Textures/specular.png"),

      this.loadTexture("./Textures/normal.png"),
    ]);

    this.diffuseTexture = textures[0];
    this.specularTexture = textures[1];
    this.normalTexture = textures[2];
  }

  // Bind textures to texture units
  bindTextures(shader) {
    const gl = this.gl;

    // Diffuse texture
    gl.activeTexture(gl.TEXTURE0);

    gl.bindTexture(gl.TEXTURE_2D, this.diffuseTexture);

    gl.uniform1i(shader.iDiffuseTexture, 0);

    // Specular texture
    gl.activeTexture(gl.TEXTURE1);

    gl.bindTexture(gl.TEXTURE_2D, this.specularTexture);

    gl.uniform1i(shader.iSpecularTexture, 1);

    // Normal texture
    gl.activeTexture(gl.TEXTURE2);

    gl.bindTexture(gl.TEXTURE_2D, this.normalTexture);

    gl.uniform1i(shader.iNormalTexture, 2);
  }
}
