/** Whether this browser draws 3D without a graphics card; true too where it draws none. Shadows are too slow there. */
export function softwareOnly(): boolean {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const told = gl.getExtension('WEBGL_debug_renderer_info');
  const name = String(gl.getParameter(told ? told.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return isSoftware(name);
}
/** By the name the browser gives: SwiftShader (Chrome), llvmpipe (Linux), Microsoft Basic Render Driver (Windows). */
export const isSoftware = (name: string) => /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
