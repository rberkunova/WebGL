# PA2 – Surface Rendering and Phong Shading

## Student

Ruslana Berkunova

## Variant

1 – Virich Cyclic Surface

## Description

This project extends PA1 by implementing a filled
triangle surface with dynamic lighting and adjustable
surface granularity using WebGL.

## Implementation

- Indexed Vertex Buffer Objects (VBO)
- Triangle-based surface rendering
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
2. Switch to the PA2 branch.
3. Open the project in Visual Studio Code.
4. Install the Live Server extension.
5. Open index.html with Live Server.

## Controls

- Drag the mouse to rotate the surface.
- Use the U and V sliders to adjust surface resolution.
- The point light automatically rotates around the surface.

## References

- Encyclopedia of Analytical Surfaces, pp. 558–559.
- Starter project: https://github.com/ademch/WebGL
