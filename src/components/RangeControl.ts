export type RangeControlOptions = {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  precision: number;
};

export function createRangeControl(
  options: RangeControlOptions,
  onChange: (value: number) => void,
) {
  const element = document.createElement("div");
  element.className = "range-control";

  const label = document.createElement("label");
  label.htmlFor = options.id;

  const labelText = document.createElement("span");
  labelText.textContent = options.label;

  const output = document.createElement("output");
  output.setAttribute("for", options.id);

  const input = document.createElement("input");
  input.id = options.id;
  input.type = "range";
  input.min = String(options.min);
  input.max = String(options.max);
  input.step = String(options.step);
  input.value = String(options.value);

  const getValue = () => Number(input.value);

  function updateOutput() {
    output.value = Number(input.value).toFixed(options.precision);
  }

  input.addEventListener("input", () => {
    updateOutput();
    onChange(getValue());
  });

  updateOutput();

  label.append(labelText, output);
  element.append(label, input);

  return { element, input, getValue };
}
