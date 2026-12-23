// Vite turns an import ending in `?raw` into the text of the file.
declare module '*?raw' {
  const text: string;
  export default text;
}
