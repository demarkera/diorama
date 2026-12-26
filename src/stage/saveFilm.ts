/** The kind of video this browser can write: MP4 plays everywhere, WhatsApp included; WebM is what is left. */
export function videoKind(): { type: string; ext: 'mp4' | 'webm' } | null {
  if (typeof MediaRecorder === 'undefined') return null;
  const type = ['video/mp4;codecs=avc1.64001f', 'video/mp4;codecs=avc1.42E01F', 'video/webm;codecs=vp9', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t));
  return type ? { type, ext: type.startsWith('video/mp4') ? 'mp4' : 'webm' } : null;
}

/** Records a canvas until `stop`; the video comes with it. */
export function recordCanvas(canvas: HTMLCanvasElement, type: string): { stop(): Promise<Blob>; hold(on: boolean): void } {
  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 4_000_000 });
  const parts: Blob[] = [];
  recorder.ondataavailable = (e) => e.data.size && parts.push(e.data);
  recorder.start(1000);
  return {
    // While nothing is drawn (a tab out of sight) nothing is written either.
    hold: (on) => {
      if (on && recorder.state === 'recording') recorder.pause();
      if (!on && recorder.state === 'paused') recorder.resume();
    },
    stop: () =>
      new Promise((done, fail) => {
        recorder.onerror = () => fail(new Error('The browser could not write the video.'));
        recorder.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          if (parts.length) done(new Blob(parts, { type: type.split(';')[0]! }));
          else fail(new Error('The browser could not write the video.'));
        };
        recorder.stop();
      }),
  };
}
