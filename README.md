# Control Task – Texture Mapping in WebGL

## Student

Ruslana Berkunova

## Variant

1 – Prioritize Tangent

## Surface

Virich Cyclic Surface

## Description

This project extends PA2 by implementing three types
of texture mapping on a parametric surface using WebGL.

The application supports interactive surface rotation,
adjustable geometry resolution and dynamic lighting.

## Texture Mapping

- Diffuse Map – controls the surface color.
- Specular Map – controls the intensity of specular reflections.
- Normal Map – provides per-pixel surface normals.

## Implementation

- Indexed Vertex Buffer Objects (VBO)
- UV texture coordinates
- Tangent and bitangent calculation
- Gram-Schmidt orthogonalization with tangent priority
- Tangent space transformation using the TBN matrix
- Phong shading
- Facet Area Weighted Average vertex normals
- Ambient, diffuse and specular illumination
- Rotating point light source
- Perspective projection
- Interactive mouse rotation
- Adjustable U and V surface granularity

## Surface Parameters

- a = 1.5
- b = 3
- c = 2
- d = 4
- u ∈ [0, 2π]
- v ∈ [0, 2π]

## Technologies

- HTML5
- CSS3
- JavaScript
- WebGL
- GLSL

## How to Run

1. Clone the repository.
2. Switch to the ControlTask branch.
3. Open the project in Visual Studio Code.
4. Install the Live Server extension.
5. Open index.html with Live Server.

## Controls

- Drag the mouse to rotate the surface.
- Adjust U and V sliders to change surface resolution.
- Enable or disable Diffuse, Specular and Normal maps
  using the corresponding checkboxes.
- The point light automatically rotates around the surface.

## Textures

Three procedurally generated textures are used:

- Textures/diffuse.png
- Textures/specular.png
- Textures/normal.png

Texture resolution: 1024 x 1024 pixels.

## References

- Encyclopedia of Analytical Surfaces, pp. 558–559.
- Starter project: https://github.com/ademch/WebGL
