import "./style.css";

const app = document.querySelector("#app");

if (!app) {
  throw new Error("Element #app was not found.");
}

app.innerHTML = `
  <canvas id="scene" aria-label="Physics sandbox canvas"></canvas>
`;

const canvas = document.querySelector("#scene");

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("Canvas element was not found.");
}

const context = canvas.getContext("2d");

if (!context) {
  throw new Error("Canvas 2D is not supported by this browser.");
}

function drawScene(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
) {
  const { width, height } = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;

  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);

  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.clearRect(0, 0, width, height);

  context.beginPath();
  context.arc(width / 2, height / 2, 36, 0, Math.PI * 2);
  context.fillStyle = "#22d3ee";
  context.fill();
}

window.addEventListener("resize", () => drawScene(canvas, context));
drawScene(canvas, context);
