# CGW – Texture Coordinate Transformation in WebGL

## Student

Ruslana Berkunova

## Variant

1 – Texture Scaling

## Surface

Virich Cyclic Surface

## Description

This project extends the ControlTask assignment by
implementing interactive texture scaling around
a user-defined point on a parametric surface.

The application allows the user to change the texture
scale and move the scaling center in UV space using
keyboard controls.

Texture transformations are performed without modifying
the geometry of the surface.

## Features

- Interactive texture scaling
- User-defined scaling center
- Keyboard-controlled movement in UV space
- Visual scaling point marker
- Real-time display of UV coordinates
- Adjustable texture scale
- Reset functionality
- Smooth blending across periodic texture boundaries
- Interactive 3D surface rotation
- Adjustable surface granularity

## Texture Mapping

Three texture maps are applied to the surface:

- Diffuse Map – controls the surface color.
- Specular Map – controls specular reflection intensity.
- Normal Map – provides per-pixel surface normals.

All three texture maps use the same transformed
texture coordinates.

## Texture Scaling

Texture coordinates are transformed around
a user-defined point using the following formula:

UV' = P + (UV - P) / S

Where:

- UV – original texture coordinates.
- P – scaling center in UV space.
- S – texture scaling factor.
- UV' – transformed texture coordinates.

The scaling center remains fixed during scaling.

## Implementation

- Indexed Vertex Buffer Objects (VBO)
- UV texture coordinates
- Texture coordinate transformation
- Periodic texture coordinate blending
- Tangent and bitangent calculation
- Gram-Schmidt orthogonalization with tangent priority
- Tangent space transformation using the TBN matrix
- Phong shading
- Facet Area Weighted Average vertex normals
- Ambient, diffuse and specular illumination
- Rotating point light source
- Perspective projection

## Surface Parameters

- a = 1.5
- b = 3
- c = 2
- d = 4
- u ∈ [0, 2π]
- v ∈ [0, 2π]

## Default Scaling Parameters

- Texture scale: 1.00
- Minimum scale: 0.25
- Maximum scale: 4.00
- Scale step: 0.05
- Scaling center U: 0.750
- Scaling center V: 0.125
- Movement step: 0.01

## Controls

| Control                | Action                             |
| ---------------------- | ---------------------------------- |
| A                      | Decrease U coordinate              |
| D                      | Increase U coordinate              |
| W                      | Increase V coordinate              |
| S                      | Decrease V coordinate              |
| Texture Scale          | Adjust texture size                |
| Show scaling point     | Show or hide the scaling center    |
| Reset texture settings | Restore default scaling parameters |
| U segments             | Adjust surface resolution along U  |
| V segments             | Adjust surface resolution along V  |
| Diffuse Map            | Enable or disable diffuse mapping  |
| Specular Map           | Enable or disable specular mapping |
| Normal Map             | Enable or disable normal mapping   |
| Mouse drag             | Rotate the surface                 |

## Project Structure

- index.html – application interface and controls.
- main.js – WebGL initialization, keyboard controls
  and texture scaling parameters.
- Model.js – surface geometry, normals and tangent space.
- TextureHandler.js – texture loading and binding.
- shader.gpu – vertex and fragment shaders.
- Textures/ – diffuse, specular and normal textures.
- Utils/ – matrix operations and mouse rotation.

## Technologies

- HTML5
- CSS3
- JavaScript
- WebGL
- GLSL

## How to Run

1. Clone the repository.
2. Switch to the CGW branch.
3. Open the project in Visual Studio Code.
4. Install the Live Server extension.
5. Open index.html with Live Server.

## Textures

The application uses three procedurally generated textures:

- Textures/diffuse.png
- Textures/specular.png
- Textures/normal.png

Texture resolution: 1024 × 1024 pixels.

## References

- Encyclopedia of Analytical Surfaces, pp. 558–559.
- Starter project: https://github.com/ademch/WebGL
- WebGL Fundamentals: https://webglfundamentals.org/
