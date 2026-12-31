export const THEME_KEY = "pixelmart-theme";
export const LIGHT_THEME = "pixelmart";
export const DARK_THEME = "pixelmart-dark";

// Runs before the page is painted, so there is no flash of the wrong theme.
// A saved choice wins. Otherwise the device setting decides.
export const THEME_SCRIPT = `(function(){try{var saved=localStorage.getItem("${THEME_KEY}");var dark=saved==="dark"||(saved!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.setAttribute("data-theme",dark?"${DARK_THEME}":"${LIGHT_THEME}");}catch(e){}})();`;
