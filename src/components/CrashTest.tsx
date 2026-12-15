export function CrashTest({ crash }: { crash: boolean }) {
  if (crash) throw new Error('Test error from the Error Boundary button');
  return null;
}
