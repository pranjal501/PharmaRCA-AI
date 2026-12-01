export const FEATURED_SAMPLE_PDF = {
  filename: "DEV-2026-084_Residual_Methanol_OOS_VTD04.pdf",
  publicUrl: "/samples/DEV-2026-084_Residual_Methanol_OOS_VTD04.pdf",
  title: "DEV-2026-084_Residual_Methanol_OOS_VTD04.pdf",
  meta: "3 Pages • Sitagliptin API OOS",
};

export async function fetchSamplePdfFile() {
  const response = await fetch(FEATURED_SAMPLE_PDF.publicUrl);
  if (!response.ok) {
    throw new Error(`Failed to fetch sample PDF (${response.status})`);
  }
  const blob = await response.blob();
  return new File([blob], FEATURED_SAMPLE_PDF.filename, {
    type: "application/pdf",
  });
}
