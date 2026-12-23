/**
 * The package's main entry file also loads its `scheme` files, which import without a file ending.
 * Node and Vitest cannot resolve those. The files below are written correctly, so we load them
 * directly. This is the only place that knows the package's inner layout.
 */
export { Hct } from '../../node_modules/@material/material-color-utilities/hct/hct.js';
export { TonalPalette } from '../../node_modules/@material/material-color-utilities/palettes/tonal_palette.js';
export {
  argbFromHex,
  hexFromArgb,
} from '../../node_modules/@material/material-color-utilities/utils/string_utils.js';
